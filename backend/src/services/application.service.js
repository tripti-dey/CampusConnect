import { createNotification } from "./notification.service.js";
import { getEffectiveJobStatus } from "../utils/eligibility.js";
import { getDriveRegistrationError } from "../utils/driveEligibility.js";
import prisma from "../config/database.js";

import {
    checkEligibility,
    isJobOpen
} from "../utils/eligibility.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

const allowedTransitions = {
    PENDING: ["SHORTLISTED", "REJECTED"],
    SHORTLISTED: ["INTERVIEW", "REJECTED"],
    INTERVIEW: ["SELECTED", "REJECTED"],
    SELECTED: [],
    REJECTED: [],
    WITHDRAWN: []
};

function formatApplication(application) {

    const { job, ...record } = application;

    return {
        ...record,
        applicationId: record.id,
        jobTitle: job.title,
        company: job.company.name,
        job: {
            ...job,
            status: getEffectiveJobStatus(job),
            company: job.company.name,
            minCgpa: Number(job.minCgpa),
            deadline: job.deadline
                .toISOString()
                .slice(0, 10)
        }
    };
}

const applicationInclude = {
    job: {
        include: {
            company: true
        }
    }
};

export async function applyForJob(student, jobId) {

    try {

        const application = await prisma.$transaction(
            async tx => {

                const job = await tx.job.findUnique({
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

                if (!job) {
                    fail("Job not found", 404);
                }

                const driveError = getDriveRegistrationError(job.placementDrive);

                if (driveError) {
                    fail(driveError, 400);
                }

                if (
                    !isJobOpen(job) ||
                    job.recruiter.user.accountStatus !== "APPROVED"
                ) {
                    fail("Job is no longer available", 400);
                }

                const currentStudent =
                    await tx.student.findUnique({
                        where: {
                            id: student.studentId
                        },
                        include: {
                            user: {
                                select: {
                                    accountStatus: true
                                }
                            }
                        }
                    });

                if (
                    !currentStudent ||
                    currentStudent.user.accountStatus !== "ACTIVE"
                ) {
                    fail("Student account is unavailable", 403);
                }

                const eligibility = checkEligibility(
                    currentStudent,
                    job
                );

                if (!eligibility.isEligible) {
                    fail(
                        "Not eligible: " +
                        eligibility.reasons.join("; "),
                        403
                    );
                }

                const existing =
                    await tx.application.findUnique({
                        where: {
                            studentId_jobId: {
                                studentId: student.studentId,
                                jobId
                            }
                        }
                    });

                if (existing) {
                    fail("You have already applied for this job", 409);
                }

                return tx.application.create({
                    data: {
                        studentId: student.studentId,
                        jobId,
                        status: "PENDING"
                    },
                    include: applicationInclude
                });
            },
            {
                isolationLevel: "Serializable"
            }
        );

        return formatApplication(application);

    } catch (error) {

        if (error.code === "P2002") {
            fail("You have already applied for this job", 409);
        }

        if (error.code === "P2034") {
            fail("Concurrent update detected. Please retry.", 409);
        }

        throw error;
    }
}

export async function getStudentApplications(student) {

    const applications =
        await prisma.application.findMany({
            where: {
                studentId: student.studentId
            },
            include: applicationInclude,
            orderBy: {
                appliedDate: "desc"
            }
        });

    return applications.map(formatApplication);
}

export async function withdrawApplication(
    student,
    applicationId
) {

    const application =
        await prisma.application.findUnique({
            where: {
                id: applicationId
            }
        });

    if (!application) {
        fail("Application not found", 404);
    }

    if (application.studentId !== student.studentId) {
        fail("You do not own this application", 403);
    }

    if (application.status !== "PENDING") {
        fail(
            "Only pending applications can be withdrawn",
            400
        );
    }

    const result = await prisma.application.updateMany({
        where: {
            id: applicationId,
            studentId: student.studentId,
            status: "PENDING"
        },
        data: {
            status: "WITHDRAWN"
        }
    });

    if (!result.count) {
        fail("Application status has changed. Please refresh.", 409);
    }

    const updated =
        await prisma.application.findUnique({
            where: {
                id: applicationId
            },
            include: applicationInclude
        });

    return formatApplication(updated);
}

export async function updateApplicationStatus(
    recruiter,
    applicationId,
    newStatus
) {
    try {
        const updated = await prisma.$transaction(
            async tx => {
                const application =
                    await tx.application.findUnique({
                        where: {
                            id: applicationId
                        },
                        include: {
                            job: {
                                include: {
                                    placementDrive: true,
                                    recruitmentRounds: {
                                        orderBy: {
                                            roundNumber: "asc"
                                        },
                                        include: {
                                            results: {
                                                where: {
                                                    applicationId
                                                }
                                            }
                                        }
                                    }
                                }
                            },
                            student: {
                                include: {
                                    user: {
                                        select: {
                                            accountStatus: true
                                        }
                                    }
                                }
                            }
                        }
                    });

                if (!application) {
                    fail("Application not found", 404);
                }

                if (
                    application.job.recruiterId !==
                    recruiter.recruiterId
                ) {
                    fail("You do not own this job", 403);
                }

                const transitions =
                    allowedTransitions[application.status] || [];

                if (!transitions.includes(newStatus)) {
                    fail(
                        `Cannot change status from ${application.status} to ${newStatus}`,
                        400
                    );
                }

                if (
                    newStatus !== "REJECTED" &&
                    application.job.placementDrive?.status === "CANCELLED"
                ) {
                    fail(
                        "Recruitment drive has been cancelled",
                        409
                    );
                }

                if (
                    newStatus !== "REJECTED" &&
                    application.student.user.accountStatus !== "ACTIVE"
                ) {
                    fail("Student account is inactive", 403);
                }

                const rounds =
                    application.job.recruitmentRounds;

                const mandatoryRounds = rounds.filter(
                    round => round.status !== "CANCELLED"
                );

                if (
                    newStatus === "INTERVIEW" &&
                    mandatoryRounds.length > 0
                ) {
                    fail(
                        "Assign the candidate through the recruitment round API",
                        409
                    );
                }

                if (newStatus === "REJECTED") {
                    const pendingResults = rounds.some(
                        round =>
                            round.status !== "CANCELLED" &&
                            round.results.some(
                                result => result.status === "PENDING"
                            )
                    );

                    if (pendingResults) {
                        fail(
                            "Evaluate the candidate through the recruitment round API",
                            409
                        );
                    }
                }

                if (newStatus === "SELECTED") {
                    for (const round of mandatoryRounds) {
                        if (round.status !== "COMPLETED") {
                            fail(
                                `Recruitment round is incomplete: ${round.name}`,
                                409
                            );
                        }

                        if (round.results[0]?.status !== "PASSED") {
                            fail(
                                `Candidate has not passed: ${round.name}`,
                                409
                            );
                        }
                    }

                    const selectedCount =
                        await tx.application.count({
                            where: {
                                jobId: application.jobId,
                                status: "SELECTED"
                            }
                        });

                    if (
                        selectedCount >=
                        application.job.vacancies
                    ) {
                        fail(
                            "All available job vacancies have been filled",
                            409
                        );
                    }
                }

                const result =
                    await tx.application.updateMany({
                        where: {
                            id: applicationId,
                            status: application.status,
                            job: {
                                recruiterId: recruiter.recruiterId
                            }
                        },
                        data: {
                            status: newStatus
                        }
                    });

                if (!result.count) {
                    fail(
                        "Application status has changed. Please refresh.",
                        409
                    );
                }

                await createNotification(
                    application.student.userId,
                    "Application Status Updated",
                    `Your application for ${application.job.title} is now ${newStatus.toLowerCase()}.`,
                    tx
                );

                return tx.application.findUnique({
                    where: {
                        id: applicationId
                    },
                    include: applicationInclude
                });
            },
            {
                isolationLevel: "Serializable"
            }
        );

        return formatApplication(updated);

    } catch (error) {
        if (error.code === "P2034") {
            fail(
                "Concurrent update detected. Please retry.",
                409
            );
        }

        throw error;
    }
}