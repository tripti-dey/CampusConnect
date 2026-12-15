import { safeTransaction } from "../utils/transaction.js";
import prisma from "../config/database.js";

import {
    hashPassword,
    comparePassword
} from "../utils/password.js";

import { generateToken } from "../utils/token.js";

const userInclude = {
    student: true,
    recruiter: {
        include: {
            company: true
        }
    }
};

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

export function formatUser(user) {
    const result = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountStatus: user.accountStatus,
        mustChangePassword: user.mustChangePassword,
        createdAt: user.createdAt
    };

    if (user.student) {
        Object.assign(result, {
            studentId: user.student.id,
            rollNumber: user.student.rollNumber,
            college: user.student.college,
            degree: user.student.degree,
            branch: user.student.branch,
            cgpa: Number(user.student.cgpa),
            graduationYear: user.student.graduationYear,
            backlogs: user.student.backlogs,
            skills: user.student.skills,
            github: user.student.github,
            linkedin: user.student.linkedin,
            resumeUrl: user.student.resumeUrl
        });
    }

    if (user.recruiter) {
        const company = user.recruiter.company;

        Object.assign(result, {
            recruiterId: user.recruiter.id,
            designation: user.recruiter.designation,
            companyId: company.id,
            companyName: company.name,
            industry: company.industry,
            companyLocation: company.location,
            companyWebsite: company.website,
            companySize: company.size,
            companyDescription: company.description
        });
    }

    return result;
}

export function isAccountAllowed(user) {
    if (user.role === "RECRUITER") {
        return user.accountStatus === "APPROVED";
    }

    return user.accountStatus === "ACTIVE";
}

export async function findUserById(id) {
    return prisma.user.findUnique({
        where: { id },
        include: userInclude
    });
}

export async function registerStudent(data, options = {}) {
    const passwordHash = await hashPassword(data.password);

    try {
        const user = await prisma.user.create({
            data: {
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                passwordHash,
                role: "STUDENT",
                accountStatus: "ACTIVE",
                mustChangePassword: options.mustChangePassword === true,

                student: {
                    create: {
                        rollNumber: data.rollNumber.toUpperCase(),
                        college: data.college,
                        degree: "B.Tech",
                        branch: data.branch,
                        cgpa: data.cgpa,
                        graduationYear: data.graduationYear,
                        backlogs: data.backlogs,
                        skills: data.skills,
                        github: data.github || null,
                        linkedin: data.linkedin || null
                    }
                }
            },
            include: userInclude
        });

        return formatUser(user);

    } catch (error) {
        if (error.code === "P2002") {
            fail("Email or roll number already registered", 409);
        }

        throw error;
    }
}

export async function registerRecruiter(data) {
    const passwordHash = await hashPassword(data.password);

    try {
        const user = await safeTransaction(async tx => {
            const company = await tx.company.upsert({
                where: {
                    name: data.companyName
                },
                update: {},
                create: {
                    name: data.companyName,
                    industry: data.industry,
                    location: data.companyLocation,
                    website: data.companyWebsite || null,
                    size: data.companySize || null,
                    description: data.companyDescription
                }
            });

            return tx.user.create({
                data: {
                    fullName: data.fullName,
                    email: data.email,
                    phone: data.phone,
                    passwordHash,
                    role: "RECRUITER",
                    accountStatus: "PENDING",

                    recruiter: {
                        create: {
                            designation: data.designation,
                            companyId: company.id
                        }
                    }
                },
                include: userInclude
            });
        });

        return formatUser(user);

    } catch (error) {
        if (error.code === "P2002") {
            console.error("Recruiter registration conflict:", {
                code: error.code,
                target: error.meta?.target,
                modelName: error.meta?.modelName
            });

            fail("Registration conflicts with an existing account or company", 409);
        }

        throw error;
    }
}

export async function loginUser(email, password) {
    const user = await prisma.user.findUnique({
        where: { email },
        include: userInclude
    });

    if (!user) {
        fail("Invalid email or password", 401);
    }

    const valid = await comparePassword(
        password,
        user.passwordHash
    );

    if (!valid) {
        fail("Invalid email or password", 401);
    }

    if (!isAccountAllowed(user)) {
        if (user.accountStatus === "PENDING") {
            fail("Your account is awaiting administrator approval", 403);
        }

        fail("Your account is not authorized to log in", 403);
    }

    return {
        token: generateToken(user),
        user: formatUser(user)
    };
}

export async function updateRecruiterStatus(id, status) {
    return safeTransaction(async tx => {
    const allowedStatuses = [
        "APPROVED",
        "REJECTED",
        "SUSPENDED"
    ];

    if (!allowedStatuses.includes(status)) {
        fail("Invalid recruiter status", 400);
    }

    const user = await tx.user.findUnique({
        where: { id }
    });

    if (!user || user.role !== "RECRUITER") {
        fail("Recruiter not found", 404);
    }

    const transitions = {
        PENDING: ["APPROVED", "REJECTED"],
        APPROVED: ["SUSPENDED"],
        SUSPENDED: ["APPROVED"],
        REJECTED: ["APPROVED"]
    };

    if (!transitions[user.accountStatus]?.includes(status)) {
        fail("Invalid account status transition", 409);
    }

    const result = await tx.user.updateMany({
        where: {
            id,
            role: "RECRUITER",
            accountStatus: user.accountStatus
        },
        data: {
            accountStatus: status
        }
    });

    if (result.count !== 1) {
        fail("Account status changed. Please retry.", 409);
    }

    return formatUser(await tx.user.findUnique({ where: { id }, include: userInclude }));

    });
}