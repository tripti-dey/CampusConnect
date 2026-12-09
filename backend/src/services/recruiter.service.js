import { canReopenDriveJob } from "../utils/driveEligibility.js";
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

    const jobData = prepareJobData(data);

    const job = await prisma.job.create({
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

    await getOwnedJob(recruiter, jobId);

    const jobData = prepareJobData(data);

    const job = await prisma.job.update({
        where: { id: jobId },
        data: jobData,
        include: {
            company: true,
            placementDrive: true
        }
    });

    return formatJob(job);
}

export async function changeJobStatus(
    recruiter,
    jobId,
    status
) {
    try {
        return await prisma.$transaction(async tx => {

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

            if (status === "ACTIVE") {

                if (!isJobDeadlineValid(existing)) {
                    fail("Expired jobs cannot be reopened", 400);
                }

                if (!canReopenDriveJob(existing.placementDrive)) {
                    fail("Recruitment drive is no longer accepting jobs", 409);
                }

                if (existing.recruiter.user.accountStatus !== "APPROVED") {
                    fail("Recruiter is not approved", 403);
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

        }, {
            isolationLevel: "Serializable"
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
            placementDrive: true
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
        totalJobs: jobs.length,
        activeJobs: jobs.filter(isJobOpen).length,
        closedJobs: jobs.filter(
            job => job.status === "CLOSED"
        ).length,
        expiredJobs: jobs.filter(
            job => job.status === "ACTIVE" &&
                !isJobDeadlineValid(job)
        ).length,
        totalApplications: applications.length,
        pending: countStatus("PENDING"),
        shortlisted: countStatus("SHORTLISTED"),
        interviews: countStatus("INTERVIEW"),
        selected: countStatus("SELECTED"),
        rejected: countStatus("REJECTED"),
        withdrawn: countStatus("WITHDRAWN")
    };
}