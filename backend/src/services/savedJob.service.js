import { safeTransaction } from "../utils/transaction.js";
import prisma from "../config/database.js";

import {
    formatStudentJob
} from "./student.service.js";

import {
    isJobOpen
} from "../utils/eligibility.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

export async function saveJob(student, jobId) {
    return safeTransaction(async tx => {

    const job = await tx.job.findUnique({
        where: { id: jobId },
        include: {
            placementDrive: true,
            recruiter: {
                include: {
                    user: true
                }
            }
        }
    });

    if (!job) {
        fail("Job not found", 404);
    }

    if (
        !isJobOpen(job) ||
        job.recruiter.user.accountStatus !== "APPROVED"
    ) {
        fail("Job is no longer available", 400);
    }

    try {
        return await tx.savedJob.create({
            data: {
                studentId: student.studentId,
                jobId
            }
        });

    } catch (error) {
        if (error.code === "P2002") {
            fail("Job already saved", 409);
        }

        throw error;
    }

    });
}

export async function getSavedJobs(student) {

    const records = await prisma.savedJob.findMany({
        where: {
            studentId: student.studentId
        },
        include: {
            job: {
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
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    return records.map(record => ({
        id: record.id,
        studentId: record.studentId,
        jobId: record.jobId,
        createdAt: record.createdAt,
        job: formatStudentJob(record.job, student)
    }));
}

export async function removeSavedJob(student, jobId) {

    const result = await prisma.savedJob.deleteMany({
        where: {
            studentId: student.studentId,
            jobId
        }
    });

    if (!result.count) {
        fail("Saved job not found", 404);
    }
}