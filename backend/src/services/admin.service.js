import { safeTransaction } from "../utils/transaction.js";
import { calculateJobStatistics } from "../utils/jobStatistics.js";
import { getEffectiveJobStatus } from "../utils/eligibility.js";
import { getJobReopeningError } from "../utils/jobReopening.js";
import prisma from "../config/database.js";

import {
    formatUser,
    findUserById,
    registerStudent
} from "./auth.service.js";

import { isJobOpen, isJobDeadlineValid } from "../utils/eligibility.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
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

export async function listStudents(filters = {}) {

    const where = {
        role: "STUDENT"
    };

    if (filters.status) {
        where.accountStatus = filters.status;
    }

    if (filters.branch) {
        where.student = {
            branch: filters.branch
        };
    }

    if (filters.search) {
        where.OR = [
            {
                fullName: {
                    contains: filters.search
                }
            },
            {
                email: {
                    contains: filters.search
                }
            },
            {
                student: {
                    rollNumber: {
                        contains: filters.search
                    }
                }
            }
        ];
    }

    const users = await prisma.user.findMany({
        where,
        include: {
            student: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    return users.map(formatUser);
}

export async function addStudent(data) {
    return registerStudent(data);
}

export async function getStudent(userId) {

    const user = await findUserById(userId);

    if (!user || user.role !== "STUDENT" || !user.student) {
        fail("Student not found", 404);
    }

    return formatUser(user);
}

export async function editStudent(userId, data) {

    await getStudent(userId);

    const userFields = [
        "fullName",
        "phone"
    ];

    const academicFields = [
        "rollNumber",
        "college",
        "branch",
        "cgpa",
        "graduationYear",
        "backlogs"
    ];

    const allowed = [
        ...userFields,
        ...academicFields
    ];

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        !Object.keys(data).length
    ) {
        fail("No valid student data provided", 400);
    }

    const invalid = Object.keys(data).filter(
        key => !allowed.includes(key)
    );

    if (invalid.length) {
        fail("Fields cannot be modified: " + invalid.join(", "), 400);
    }

    const userData = {};
    const studentData = {};

    for (const key of userFields) {
        if (data[key] !== undefined) {
            userData[key] = data[key];
        }
    }

    for (const key of academicFields) {
        if (data[key] !== undefined) {
            studentData[key] = data[key];
        }
    }

    if (studentData.rollNumber) {
        studentData.rollNumber =
            studentData.rollNumber.toUpperCase();
    }

    try {

        await safeTransaction(async tx => {

            if (Object.keys(userData).length) {
                await tx.user.update({
                    where: { id: userId },
                    data: userData
                });
            }

            if (Object.keys(studentData).length) {
                await tx.student.update({
                    where: { userId },
                    data: studentData
                });
            }
        });

    } catch (error) {

        if (error.code === "P2002") {
            fail("Roll number already exists", 409);
        }

        throw error;
    }

    return getStudent(userId);
}

export async function changeStudentStatus(userId, status) {
    return safeTransaction(async tx => {

    const existing = await tx.user.findUnique({ where: { id: userId }, include: { student: true } });
        if (!existing || existing.role !== "STUDENT" || !existing.student) {
            fail("Student not found", 404);
        }

    await tx.user.update({
        where: { id: userId },
        data: {
            accountStatus: status
        }
    });

    return formatUser(await tx.user.findUnique({ where: { id: userId }, include: { student: true } }));

    });
}

export async function listRecruiters(filters = {}) {

    const where = {
        role: "RECRUITER"
    };

    if (filters.status) {
        where.accountStatus = filters.status;
    }

    if (filters.search) {
        where.OR = [
            {
                fullName: {
                    contains: filters.search
                }
            },
            {
                email: {
                    contains: filters.search
                }
            },
            {
                recruiter: {
                    company: {
                        name: {
                            contains: filters.search
                        }
                    }
                }
            }
        ];
    }

    const users = await prisma.user.findMany({
        where,
        include: {
            recruiter: {
                include: {
                    company: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    return users.map(formatUser);
}

export async function listCompanies() {

    return prisma.company.findMany({
        include: {
            _count: {
                select: {
                    recruiters: true,
                    jobs: true
                }
            }
        },
        orderBy: {
            name: "asc"
        }
    });
}

export async function listJobs(filters = {}) {

    const where = {};

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.search) {
        where.OR = [
            {
                title: {
                    contains: filters.search
                }
            },
            {
                company: {
                    name: {
                        contains: filters.search
                    }
                }
            }
        ];
    }

    const jobs = await prisma.job.findMany({
        where,
        include: {
            company: true,
            placementDrive: true,
            _count: {
                select: {
                    applications: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    return jobs.map(formatJob);
}

export async function adminChangeJobStatus(jobId, status) {

    try {
        return await safeTransaction(async tx => {

            const existing = await tx.job.findUnique({
                where: { id: jobId },
                include: {
                    placementDrive: true,
                    recruiter: {
                        select: {
                            user: {
                                select: {
                                    accountStatus: true
                                }
                            }
                        }
                    }
                }
            });

            if (!existing) {
                fail("Job not found", 404);
            }

            if (!["ACTIVE", "CLOSED"].includes(status)) {
                fail("Invalid manual job status", 400);
            }

            if (status === "ACTIVE") {
                const problem = getJobReopeningError(existing);

                if (problem) {
                    fail(problem.message, problem.statusCode === 403 ? 400 : problem.statusCode);
                }
            }

            const job = await tx.job.update({
                where: { id: jobId },
                data: { status },
                include: {
                    company: true,
                    placementDrive: true
                }
            });

            return formatJob(job);

        });

    } catch (error) {

        if (error.code === "P2034") {
            fail("Concurrent update detected. Please retry.", 409);
        }

        throw error;
    }
}
export async function listApplications(filters = {}) {

    const where = {};

    if (filters.status) {
        where.status = filters.status;
    }

    const applications = await prisma.application.findMany({
        where,
        include: {
            student: {
                select: {
                    id: true,
                    rollNumber: true,
                    branch: true,
                    cgpa: true,
                    graduationYear: true,
                    user: {
                        select: {
                            fullName: true,
                            email: true
                        }
                    }
                }
            },
            job: {
                include: {
                    company: true,
                    placementDrive: true
                }
            }
        },
        orderBy: {
            appliedDate: "desc"
        }
    });

    return applications.map(application => ({
        ...application,
        applicationId: application.id,
        studentName: application.student.user.fullName,
        jobTitle: application.job.title,
        company: application.job.company.name,
        student: {
            ...application.student,
            cgpa: Number(application.student.cgpa)
        },
        job: formatJob(application.job)
    }));
}

export async function getAdminDashboard() {

    const [
        students,
        recruiters,
        companies,
        jobs,
        applications,
        announcements
    ] = await Promise.all([

        prisma.user.findMany({
            where: { role: "STUDENT" },
            select: { accountStatus: true }
        }),

        prisma.user.findMany({
            where: { role: "RECRUITER" },
            select: { accountStatus: true }
        }),

        prisma.company.count(),

        prisma.job.findMany({
            select: {
                status: true,
                deadline: true,
                placementDriveId: true,
                placementDrive: true,
                recruiter: {
                    select: {
                        user: {
                            select: {
                                accountStatus: true
                            }
                        }
                    }
                }
            }
        }),

        prisma.application.findMany({
            select: {
                status: true,
                studentId: true
            }
        }),

        prisma.announcement.count()
    ]);

    const accountCount = (items, status) =>
        items.filter(
            item => item.accountStatus === status
        ).length;

    const applicationCount = status =>
        applications.filter(
            item => item.status === status
        ).length;

    const placedStudents = new Set(
        applications
            .filter(item => item.status === "SELECTED")
            .map(item => item.studentId)
    ).size;

    return {
        totalStudents: students.length,
        activeStudents: accountCount(students, "ACTIVE"),
        inactiveStudents: accountCount(students, "INACTIVE"),

        totalRecruiters: recruiters.length,
        approvedRecruiters: accountCount(recruiters, "APPROVED"),
        pendingRecruiters: accountCount(recruiters, "PENDING"),
        rejectedRecruiters: accountCount(recruiters, "REJECTED"),
        suspendedRecruiters: accountCount(recruiters, "SUSPENDED"),

        totalCompanies: companies,
        ...calculateJobStatistics(jobs),

        totalApplications: applications.length,
        pendingApplications: applicationCount("PENDING"),
        shortlistedApplications: applicationCount("SHORTLISTED"),
        interviews: applicationCount("INTERVIEW"),
        selectedApplications: applicationCount("SELECTED"),
        rejectedApplications: applicationCount("REJECTED"),
        withdrawnApplications: applicationCount("WITHDRAWN"),

        placedStudents,

        placementRate: students.length
            ? Number(
                ((placedStudents / students.length) * 100)
                    .toFixed(2)
            )
            : 0,

        totalAnnouncements: announcements
    };
}