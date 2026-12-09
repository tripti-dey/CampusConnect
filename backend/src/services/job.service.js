import { getEffectiveJobStatus } from "../utils/eligibility.js";
import prisma from "../config/database.js";

import {
    isJobOpen
} from "../utils/eligibility.js";

import {
    getExpirationCutoff
} from "./jobExpiration.service.js";

const jobInclude = {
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
};

function formatJob(job, now = new Date()) {

    const { recruiter, ...record } = job;

    return {
        ...record,
        status: getEffectiveJobStatus(job, now),

        company: job.company.name,

        minCgpa: Number(job.minCgpa),

        deadline: job.deadline
            .toISOString()
            .slice(0, 10),

        isOpen:
            isJobOpen(job, now) &&
            recruiter.user.accountStatus === "APPROVED"
    };
}

export async function getAllJobs(filters = {}) {

    const now = new Date();

    const where = {
        status: "ACTIVE",

        deadline: {
            gte: getExpirationCutoff(now)
        },

        recruiter: {
            user: {
                accountStatus: "APPROVED"
            }
        }
    };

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
        include: jobInclude,
        orderBy: {
            id: "asc"
        }
    });

    return jobs
        .filter(job => isJobOpen(job, now))
        .map(job => formatJob(job, now));
}

export async function getJobById(id) {

    const job = await prisma.job.findUnique({
        where: {
            id: Number(id)
        },
        include: jobInclude
    });

    if (!job) {
        return null;
    }

    return formatJob(job);
}