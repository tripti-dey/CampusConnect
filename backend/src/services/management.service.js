import { safeTransaction } from "../utils/transaction.js";
import { getExpirationCutoff } from "./jobExpiration.service.js";
import { getEffectiveJobStatus } from "../utils/eligibility.js";
import prisma from "../config/database.js";

import {
    formatUser,
    findUserById
} from "./auth.service.js";

import { hashPassword } from "../utils/password.js";

import {
    changeStudentStatus,
    adminChangeJobStatus
} from "./admin.service.js";

import {
    paginate,
    getSorting
} from "../utils/pagination.js";

import { isJobOpen } from "../utils/eligibility.js";

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function allowedData(data, fields) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        !Object.keys(data).length
    ) {
        fail("No valid data provided");
    }

    const invalid = Object.keys(data).filter(
        key => !fields.includes(key)
    );

    if (invalid.length) {
        fail("Unsupported fields: " + invalid.join(", "));
    }

    return Object.fromEntries(
        Object.entries(data).filter(
            ([key]) => fields.includes(key)
        )
    );
}

function queryText(query, key) {

    if (query[key] === undefined) {
        return undefined;
    }

    if (
        typeof query[key] !== "string" ||
        query[key].length > 191
    ) {
        fail(`Invalid ${key} filter`);
    }

    return query[key].trim();
}

function enumFilter(query, key, allowed) {

    const value = queryText(query, key);

    if (value === undefined) {
        return undefined;
    }

    if (!allowed.includes(value)) {
        fail(`Invalid ${key} filter`);
    }

    return value;
}

function positiveId(value) {

    if (!/^[1-9][0-9]*$/.test(String(value))) {
        fail("Invalid ID");
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id) || id > 2147483647) {
        fail("Invalid ID");
    }

    return id;
}

function formatJob(job) {
    return {
        ...job,
        status: getEffectiveJobStatus(job),
        company: job.company.name,
        minCgpa: Number(job.minCgpa),
        deadline: job.deadline.toISOString().slice(0, 10),
        isOpen: isJobOpen(job)
    };
}

const companyInclude = {
    _count: {
        select: {
            recruiters: true,
            jobs: true,
            placementDrives: true
        }
    }
};

const companyFields = [
    "name",
    "industry",
    "location",
    "website",
    "size",
    "description"
];

const jobFields = [
    "title",
    "type",
    "location",
    "salary",
    "vacancies",
    "description",
    "skills",
    "branches",
    "minCgpa",
    "graduationYears",
    "maxBacklogs",
    "deadline"
];

// ==========================================
// STUDENT MANAGEMENT
// ==========================================

export async function listStudents(query) {

    const where = { role: "STUDENT" };

    const status = enumFilter(
        query,
        "status",
        ["ACTIVE", "INACTIVE"]
    );

    const branch = enumFilter(
        query,
        "branch",
        ["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]
    );

    const search = queryText(query, "search");

    const graduationYear = queryText(
        query,
        "graduationYear"
    );

    if (status) {
        where.accountStatus = status;
    }

    const academic = {};

    if (branch) {
        academic.branch = branch;
    }

    if (graduationYear !== undefined) {

        if (!/^[0-9]{4}$/.test(graduationYear)) {
            fail("Invalid graduation year");
        }

        academic.graduationYear = Number(graduationYear);
    }

    if (Object.keys(academic).length) {
        where.student = academic;
    }

    if (search) {
        where.OR = [
            { fullName: { contains: search } },
            { email: { contains: search } },
            {
                student: {
                    rollNumber: { contains: search }
                }
            }
        ];
    }

    return paginate(
        prisma.user,
        {
            where,
            include: { student: true },
            orderBy: getSorting(
                query,
                ["id", "fullName", "email", "createdAt"],
                "createdAt"
            )
        },
        query,
        formatUser
    );
}

export async function archiveStudent(id) {
    return changeStudentStatus(id, "INACTIVE");
}

// ==========================================
// RECRUITER MANAGEMENT
// ==========================================

export async function listRecruiters(query) {

    const where = { role: "RECRUITER" };

    const status = enumFilter(
        query,
        "status",
        ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]
    );

    const search = queryText(query, "search");

    if (status) {
        where.accountStatus = status;
    }

    if (query.companyId !== undefined) {
        where.recruiter = {
            companyId: positiveId(query.companyId)
        };
    }

    if (search) {
        where.OR = [
            { fullName: { contains: search } },
            { email: { contains: search } },
            {
                recruiter: {
                    company: {
                        name: { contains: search }
                    }
                }
            }
        ];
    }

    return paginate(
        prisma.user,
        {
            where,
            include: {
                recruiter: {
                    include: { company: true }
                }
            },
            orderBy: getSorting(
                query,
                ["id", "fullName", "email", "createdAt"],
                "createdAt"
            )
        },
        query,
        formatUser
    );
}

export async function getRecruiter(id) {

    const user = await findUserById(id);

    if (!user || user.role !== "RECRUITER" || !user.recruiter) {
        fail("Recruiter not found", 404);
    }

    return formatUser(user);
}

export async function createRecruiter(data) {

    const input = allowedData(data, [
        "fullName",
        "email",
        "password",
        "phone",
        "companyId",
        "designation"
    ]);

    const company = await prisma.company.findUnique({
        where: { id: input.companyId }
    });

    if (!company) {
        fail("Company not found", 404);
    }

    const passwordHash = await hashPassword(input.password);

    try {
        const user = await prisma.user.create({
            data: {
                fullName: input.fullName,
                email: input.email,
                phone: input.phone,
                passwordHash,
                role: "RECRUITER",
                accountStatus: "PENDING",
                recruiter: {
                    create: {
                        companyId: input.companyId,
                        designation: input.designation
                    }
                }
            },
            include: {
                recruiter: {
                    include: { company: true }
                }
            }
        });

        return formatUser(user);

    } catch (error) {

        if (error.code === "P2002") {
            fail("Email already exists", 409);
        }

        if (error.code === "P2003") {
            fail("Company no longer exists", 409);
        }

        throw error;
    }
}

export async function editRecruiter(id, data) {

    await getRecruiter(id);

    const input = allowedData(data, [
        "fullName",
        "phone",
        "designation"
    ]);

    const { designation, ...userData } = input;

    await safeTransaction(async tx => {

        if (Object.keys(userData).length) {
            await tx.user.update({
                where: { id },
                data: userData
            });
        }

        if (designation !== undefined) {
            await tx.recruiter.update({
                where: { userId: id },
                data: { designation }
            });
        }
    });

    return getRecruiter(id);
}

export async function archiveRecruiter(id) {

    await getRecruiter(id);

    await safeTransaction(async tx => {

        await tx.user.update({
            where: { id },
            data: { accountStatus: "SUSPENDED" }
        });

        await tx.job.updateMany({
            where: {
                recruiter: { userId: id },
                status: "ACTIVE"
            },
            data: { status: "CLOSED" }
        });

    });

    return getRecruiter(id);
}

// ==========================================
// COMPANY MANAGEMENT
// ==========================================

export async function listCompanies(query) {

    const where = {};

    const search = queryText(query, "search");
    const industry = queryText(query, "industry");
    const location = queryText(query, "location");

    if (industry) {
        where.industry = { contains: industry };
    }

    if (location) {
        where.location = { contains: location };
    }

    if (search) {
        where.OR = [
            { name: { contains: search } },
            { industry: { contains: search } },
            { location: { contains: search } }
        ];
    }

    return paginate(
        prisma.company,
        {
            where,
            include: companyInclude,
            orderBy: getSorting(
                query,
                ["id", "name", "industry", "location", "createdAt"],
                "name",
                "asc"
            )
        },
        query
    );
}

export async function getCompany(id) {

    const company = await prisma.company.findUnique({
        where: { id },
        include: companyInclude
    });

    if (!company) {
        fail("Company not found", 404);
    }

    return company;
}

export async function createCompany(data) {

    const input = allowedData(data, companyFields);

    try {
        return await prisma.company.create({
            data: input,
            include: companyInclude
        });
    } catch (error) {

        if (error.code === "P2002") {
            fail("Company name already exists", 409);
        }

        throw error;
    }
}

export async function editCompany(id, data) {

    await getCompany(id);

    const input = allowedData(data, companyFields);

    try {
        return await prisma.company.update({
            where: { id },
            data: input,
            include: companyInclude
        });
    } catch (error) {

        if (error.code === "P2002") {
            fail("Company name already exists", 409);
        }

        if (error.code === "P2025") {
            fail("Company not found", 404);
        }

        throw error;
    }
}

export async function deleteCompany(id) {
    return safeTransaction(async tx => {

    const company = await tx.company.findUnique({ where: { id }, include: companyInclude });
        if (!company) {
            fail("Company not found", 404);
        }

    if (company._count.recruiters ||
        company._count.jobs ||
        company._count.placementDrives) {
        fail(
            "Company has linked recruiters, jobs or recruitment drives and cannot be deleted",
            409
        );
    }

    try {
        await tx.company.delete({
            where: { id }
        });
    } catch (error) {

        if (error.code === "P2003") {
            fail("Company has linked records", 409);
        }

        if (error.code === "P2025") {
            fail("Company not found", 404);
        }

        throw error;
    }

    return { id };

    });
}

// ==========================================
// JOB MANAGEMENT
// ==========================================

export async function listJobs(query) {

    const where = {};

    const status = enumFilter(
        query,
        "status",
        ["ACTIVE", "CLOSED", "EXPIRED"]
    );

    const type = enumFilter(
        query,
        "type",
        ["FULL_TIME", "INTERNSHIP", "PART_TIME"]
    );

    const branch = enumFilter(
        query,
        "branch",
        ["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]
    );

    const search = queryText(query, "search");
    const location = queryText(query, "location");

    const cutoff = getExpirationCutoff();

    if (status === "ACTIVE") {
        where.status = "ACTIVE";
        where.deadline = { gte: cutoff };
    }

    if (status === "CLOSED") {
        where.status = "CLOSED";
    }

    if (status === "EXPIRED") {
        where.AND = [
            {
                OR: [
                    { status: "EXPIRED" },
                    {
                        status: "ACTIVE",
                        deadline: { lt: cutoff }
                    }
                ]
            }
        ];
    }
    if (type) where.type = type;

    if (branch) {
        where.branches = {
            array_contains: branch
        };
    }

    if (location) {
        where.location = { contains: location };
    }

    if (query.companyId !== undefined) {
        where.companyId = positiveId(query.companyId);
    }

    if (search) {
        where.OR = [
            { title: { contains: search } },
            { company: { name: { contains: search } } }
        ];
    }

    return paginate(
        prisma.job,
        {
            where,
            include: {
                company: true,
                placementDrive: true,
                _count: {
                    select: { applications: true }
                }
            },
            orderBy: getSorting(
                query,
                [
                    "id",
                    "title",
                    "createdAt",
                    "deadline",
                    "minCgpa",
                    "vacancies"
                ],
                "createdAt"
            )
        },
        query,
        formatJob
    );
}

export async function getJob(id) {

    const job = await prisma.job.findUnique({
        where: { id },
        include: {
            company: true,
            placementDrive: true,
                _count: {
                select: {
                    applications: true,
                    savedJobs: true
                }
            }
        }
    });

    if (!job) {
        fail("Job not found", 404);
    }

    return formatJob(job);
}

export async function editJob(id, data) {

    await getJob(id);

    const input = allowedData(data, jobFields);

    if (input.deadline !== undefined) {
        input.deadline = new Date(
            `${input.deadline}T00:00:00.000Z`
        );
    }

    for (const key of ["skills", "branches", "graduationYears"]) {
        if (input[key] !== undefined) {
            input[key] = [...new Set(input[key])];
        }
    }

    if (input.minCgpa !== undefined) {
        input.minCgpa = Number(input.minCgpa);
    }

    if (input.maxBacklogs !== undefined) {
        input.maxBacklogs = Number(input.maxBacklogs);
    }

    if (input.vacancies !== undefined) {
        input.vacancies = Number(input.vacancies);
    }

    await safeTransaction(async tx => {

        const existing = await tx.job.findUnique({
            where: { id }
        });

        if (!existing) {
            fail("Job not found", 404);
        }

        if (getEffectiveJobStatus(existing) === "EXPIRED") {
            input.status = "EXPIRED";
        }

        if (input.vacancies !== undefined) {

            const selected = await tx.application.count({
                where: {
                    jobId: id,
                    status: "SELECTED"
                }
            });

            if (input.vacancies < selected) {
                fail(
                    "Vacancies cannot be below selected candidate count",
                    409
                );
            }
        }

        await tx.job.update({
            where: { id },
            data: input
        });

    });

    return getJob(id);
}

export async function archiveJob(id) {
    return adminChangeJobStatus(id, "CLOSED");
}