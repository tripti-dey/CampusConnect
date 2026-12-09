import { isJobOpen } from "../utils/eligibility.js";
import prisma from "../config/database.js";

function formatJob(job) {
    return {
        ...job,
        company: job.company.name,
        minCgpa: Number(job.minCgpa),
        deadline: job.deadline.toISOString().split("T")[0],
        isOpen: isJobOpen(job) &&
            job.recruiter.user.accountStatus === "APPROVED"
    };
}

export async function getAllJobs(filters = {}) {

    const where = {};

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

    if (filters.branch) {
        where.branches = {
            array_contains: filters.branch.toUpperCase()
        };
    }

    if (filters.type) {
        where.type = filters.type;
    }

    if (filters.location) {
        where.location = {
            contains: filters.location
        };
    }

    const jobs = await prisma.job.findMany({
        where,
        include: {
            company: true,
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
        },
        orderBy: {
            id: "asc"
        }
    });

    return jobs.map(formatJob);
}

export async function getJobById(id) {

    const job = await prisma.job.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            company: true,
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

    return job ? formatJob(job) : null;
}
