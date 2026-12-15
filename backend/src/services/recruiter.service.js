import { safeTransaction } from "../utils/transaction.js";
import { calculateJobStatistics } from "../utils/jobStatistics.js";
import { getEffectiveJobStatus } from "../utils/eligibility.js";
import { getJobReopeningError } from "../utils/jobReopening.js";
import prisma from "../config/database.js";

import { isJobOpen, isJobDeadlineValid } from "../utils/eligibility.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

const allowedFields = [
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

function prepareJobData(data) {

    if (!data || typeof data !== "object" ||
        Array.isArray(data)) {
        fail("Invalid job data", 400);
    }

    const keys = Object.keys(data);

    if (!keys.length) {
        fail("No job data provided", 400);
    }

    const invalid = keys.filter(
        key => !allowedFields.includes(key)
    );

    if (invalid.length) {
        fail(
            `Fields cannot be modified: ${invalid.join(", ")}`,
            400
        );
    }

    const result = {};

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            result[field] = data[field];
        }
    }

    if (result.deadline !== undefined) {
        result.deadline = new Date(
            result.deadline + "T00:00:00.000Z"
        );
    }

    for (const field of [
        "skills", "branches", "graduationYears"
    ]) {
        if (Array.isArray(result[field])) {
            result[field] = [...new Set(result[field])];
        }
    }

    return result;
}

async function getOwnedJob(recruiter, jobId) {

    const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: {
            company: true,
            placementDrive: true
        }
    });

    if (!job) {
        fail("Job not found", 404);
    }

    if (job.recruiterId !== recruiter.recruiterId) {
        fail("You do not own this job", 403);
    }

    return job;
}

export async function createJob(recruiter, data) {
    return safeTransaction(async tx => {

    const jobData = prepareJobData(data);

        const currentRecruiter = await tx.recruiter.findUnique({
            where: { id: recruiter.recruiterId },
            include: { user: true }
        });

        if (!currentRecruiter ||
            currentRecruiter.user.accountStatus !== "APPROVED" ||
            currentRecruiter.companyId !== recruiter.companyId) {
            fail("Recruiter account is unavailable", 403);
        }

    const job = await tx.job.create({
        data: {
            ...jobData,
            recruiterId: recruiter.recruiterId,
            companyId: recruiter.companyId,
            status: "ACTIVE"
        },
        include: {
            company: true,
            placementDrive: true
        }
    });

    return formatJob(job);

    });
}

export async function getRecruiterJobs(recruiter) {

    const jobs = await prisma.job.findMany({
        where: {
            recruiterId: recruiter.recruiterId
        },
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

export async function updateJob(recruiter, jobId, data) {

    const jobData = prepareJobData(data);

    try {
        return await safeTransaction(async tx => {

            const existing = await tx.job.findUnique({
                where: { id: jobId }
            });

            if (!existing) {
                fail("Job not found", 404);
            }

            if (existing.recruiterId !== recruiter.recruiterId) {
                fail("You do not own this job", 403);
            }

            if (jobData.vacancies !== undefined) {

                const selected = await tx.application.count({
                    where: {
                        jobId,
                        status: "SELECTED"
                    }
                });

                if (Number(jobData.vacancies) < selected) {
                    fail(
                        "Vacancies cannot be below selected candidate count",
                        409
                    );
                }
            }

            if (getEffectiveJobStatus(existing) === "EXPIRED") {
                jobData.status = "EXPIRED";
            }

            const job = await tx.job.update({
                where: { id: jobId },
                data: jobData,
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

export async function changeJobStatus(
    recruiter,
    jobId,
    status
) {
    try {
        return await safeTransaction(async tx => {

            const existing = await tx.job.findUnique({
                where: { id: jobId },
                include: {
                    placementDrive: true,
                    recruiter: {
                        include: { user: true }
                    }
                }
            });

            if (!existing) {
                fail("Job not found", 404);
            }

            if (existing.recruiterId !== recruiter.recruiterId) {
                fail("You do not own this job", 403);
            }

            if (!["ACTIVE", "CLOSED"].includes(status)) {
                fail("Invalid manual job status", 400);
            }

            if (status === "ACTIVE") {
                const problem = getJobReopeningError(existing);

                if (problem) {
                    fail(problem.message, problem.statusCode);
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
export async function getJobApplicants(
    recruiter,
    jobId
) {

    await getOwnedJob(recruiter, jobId);

    const applications =
        await prisma.application.findMany({
            where: { jobId },
            include: {
                student: {
                    select: {
                        id: true,
                        rollNumber: true,
                        college: true,
                        branch: true,
                        cgpa: true,
                        graduationYear: true,
                        backlogs: true,
                        skills: true,
                        resumeUrl: true,
                        github: true,
                        linkedin: true,
                        user: {
                            select: {
                                fullName: true,
                                email: true,
                                phone: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                appliedDate: "desc"
            }
        });

    return applications.map(application => ({
        ...application,
        student: {
            ...application.student,
            cgpa: Number(application.student.cgpa)
        }
    }));
}

export async function getRecruiterDashboard(recruiter) {

    const jobs = await prisma.job.findMany({
        where: {
            recruiterId: recruiter.recruiterId
        },
        select: {
            id: true,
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
    });

    const applications =
        await prisma.application.findMany({
            where: {
                job: {
                    recruiterId: recruiter.recruiterId
                }
            },
            select: {
                status: true
            }
        });

    const countStatus = status =>
        applications.filter(
            item => item.status === status
        ).length;

    return {
        ...calculateJobStatistics(jobs),
        totalApplications: applications.length,
        pending: countStatus("PENDING"),
        shortlisted: countStatus("SHORTLISTED"),
        interviews: countStatus("INTERVIEW"),
        selected: countStatus("SELECTED"),
        rejected: countStatus("REJECTED"),
        withdrawn: countStatus("WITHDRAWN")
    };
}