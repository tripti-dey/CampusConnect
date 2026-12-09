import prisma from "../config/database.js";

const ROUND_FIELDS = [
    "name",
    "type",
    "roundNumber",
    "description",
    "scheduledAt",
    "endsAt",
    "venue",
    "meetingLink",
    "instructions"
];

const TRANSITIONS = {
    SCHEDULED: ["ONGOING", "CANCELLED"],
    ONGOING: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: []
};

const roundInclude = {
    _count: {
        select: {
            results: true
        }
    }
};

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

async function transaction(callback) {
    try {
        return await prisma.$transaction(callback, {
            isolationLevel: "Serializable"
        });
    } catch (error) {
        if (error.code === "P2002") {
            fail("Round number already exists for this job", 409);
        }

        if (error.code === "P2034") {
            fail("Concurrent update detected. Please try again.", 409);
        }

        throw error;
    }
}

async function getOwnedJob(db, jobId, user) {
    const job = await db.job.findUnique({
        where: { id: jobId }
    });

    if (!job) {
        fail("Job not found", 404);
    }

    if (
        user.role !== "ADMIN" &&
        job.recruiterId !== user.recruiterId
    ) {
        fail("You cannot manage this job", 403);
    }

    return job;
}

async function getOwnedRound(db, roundId, user) {
    const round = await db.recruitmentRound.findUnique({
        where: { id: roundId },
        include: {
            job: true,
            _count: {
                select: { results: true }
            }
        }
    });

    if (!round) {
        fail("Recruitment round not found", 404);
    }

    if (
        user.role !== "ADMIN" &&
        round.job.recruiterId !== user.recruiterId
    ) {
        fail("You cannot manage this recruitment round", 403);
    }

    return round;
}

function prepareRoundData(input) {
    const keys = Object.keys(input);

    if (keys.length === 0) {
        fail("No round data provided");
    }

    const unknown = keys.filter(
        key => !ROUND_FIELDS.includes(key)
    );

    if (unknown.length > 0) {
        fail(`Unsupported fields: ${unknown.join(", ")}`);
    }

    const data = {};

    for (const key of keys) {
        data[key] = input[key];
    }

    for (const field of ["scheduledAt", "endsAt"]) {
        if (data[field] != null) {
            data[field] = new Date(data[field]);
        }
    }

    return data;
}

function validateSchedule(data) {
    const start = data.scheduledAt;
    const end = data.endsAt;

    if (start && Number.isNaN(start.getTime())) {
        fail("Invalid scheduled date");
    }

    if (end && Number.isNaN(end.getTime())) {
        fail("Invalid ending date");
    }

    if (end && !start) {
        fail("Starting date is required when ending date is provided");
    }

    if (start && end && end <= start) {
        fail("Ending date must be after starting date");
    }
}

function formatRound(round) {
    return {
        ...round,
        totalCandidates: round._count?.results ?? 0
    };
}

export async function createRound(jobId, user, input) {
    const data = prepareRoundData(input);

    validateSchedule(data);

    return transaction(async tx => {
        await getOwnedJob(tx, jobId, user);
        await ensureDriveNotCancelled(tx, jobId);

        const rounds = await tx.recruitmentRound.findMany({
            where: { jobId },
            orderBy: { roundNumber: "desc" }
        });

        if (
            rounds.some(round => round.status !== "SCHEDULED")
        ) {
            fail(
                "Cannot add rounds after recruitment rounds have started",
                409
            );
        }

        const nextNumber = rounds.length
            ? rounds[0].roundNumber + 1
            : 1;

        if (data.roundNumber !== nextNumber) {
            fail(`Next round number must be ${nextNumber}`);
        }

        const selectedCount = await tx.application.count({
            where: {
                jobId,
                status: "SELECTED"
            }
        });

        if (selectedCount > 0) {
            fail(
                "Cannot configure rounds after candidate selection",
                409
            );
        }

        const assignmentCount = await tx.roundResult.count({
            where: {
                round: {
                    jobId
                }
            }
        });

        if (assignmentCount > 0) {
            fail(
                "Cannot add rounds after candidate assignment",
                409
            );
        }

        await validateRoundSequence(tx, jobId, data);

        const round = await tx.recruitmentRound.create({
            data: {
                ...data,
                jobId
            },
            include: roundInclude
        });

        return formatRound(round);
    });
}

export async function getJobRounds(jobId, user) {
    await getOwnedJob(prisma, jobId, user);

    const rounds = await prisma.recruitmentRound.findMany({
        where: { jobId },
        include: roundInclude,
        orderBy: { roundNumber: "asc" }
    });

    return rounds.map(formatRound);
}

export async function getRoundDetails(roundId, user) {
    const round = await getOwnedRound(
        prisma,
        roundId,
        user
    );

    return formatRound(round);
}

export async function updateRound(roundId, user, input) {
    const data = prepareRoundData(input);

    return transaction(async tx => {
        const round = await getOwnedRound(
            tx,
            roundId,
            user
        );

        if (round.status !== "SCHEDULED") {
            fail("Only scheduled rounds can be edited", 409);
        }

        if (
            data.roundNumber !== undefined &&
            data.roundNumber !== round.roundNumber
        ) {
            fail("Round order cannot be changed directly", 409);
        }

        validateSchedule({
            ...round,
            ...data
        });

        if (
            round._count.results > 0 &&
            (
                (data.name !== undefined && data.name !== round.name) ||
                (data.type !== undefined && data.type !== round.type)
            )
        ) {
            fail(
                "Cannot change round identity after candidate assignment",
                409
            );
        }

        await validateRoundSequence(
            tx,
            round.jobId,
            {...round, ...data},
            roundId
        );

        const updated = await tx.recruitmentRound.update({
            where: { id: roundId },
            data,
            include: roundInclude
        });

        return formatRound(updated);
    });
}

export async function changeRoundStatus(
    roundId,
    user,
    status
) {
    return transaction(async tx => {
        const round = await getOwnedRound(
            tx,
            roundId,
            user
        );

        if (round.status === status) {
            return formatRound(round);
        }

        if (!TRANSITIONS[round.status]?.includes(status)) {
            fail(
                `Cannot change round from ${round.status} to ${status}`,
                409
            );
        }

        if (status === "ONGOING") {
            await ensureDriveNotCancelled(tx, round.jobId);
            if (
                round.scheduledAt &&
                new Date() < round.scheduledAt
            ) {
                fail("Scheduled starting time has not arrived", 409);
            }

            const unfinished = await tx.recruitmentRound.count({
                where: {
                    jobId: round.jobId,
                    roundNumber: {
                        lt: round.roundNumber
                    },
                    status: {
                        in: ["SCHEDULED", "ONGOING"]
                    }
                }
            });

            if (unfinished > 0) {
                fail("Previous rounds must finish first", 409);
            }

            if (round._count.results === 0) {
                fail("Assign candidates before starting the round", 409);
            }
        }

        if (
            status === "CANCELLED" &&
            round._count.results > 0
        ) {
            fail(
                "Cannot cancel a round with assigned candidates",
                409
            );
        }

if (status === "COMPLETED") {
            const pending = await tx.roundResult.count({
                where: {
                    roundId,
                    status: "PENDING"
                }
            });

            if (pending > 0) {
                fail("Evaluate all candidates before completing the round", 409);
            }
        }

        const updated = await tx.recruitmentRound.update({
            where: { id: roundId },
            data: { status },
            include: roundInclude
        });

        return formatRound(updated);
    });
}

export async function deleteRound(roundId, user) {
    return transaction(async tx => {
        const round = await getOwnedRound(
            tx,
            roundId,
            user
        );

        if (round.status !== "SCHEDULED") {
            fail("Only scheduled rounds can be deleted", 409);
        }

        if (round._count.results > 0) {
            fail("Cannot delete a round with assigned candidates", 409);
        }

        const laterRounds = await tx.recruitmentRound.count({
            where: {
                jobId: round.jobId,
                roundNumber: {
                    gt: round.roundNumber
                }
            }
        });

        if (laterRounds > 0) {
            fail("Only the last round can be deleted", 409);
        }

        await tx.recruitmentRound.delete({
            where: { id: roundId }
        });

        return {
            id: roundId,
            deleted: true
        };
    });
}

async function candidateTransaction(callback) {
    try {
        return await prisma.$transaction(callback, {
            isolationLevel: "Serializable"
        });
    } catch (error) {
        if (error.code === "P2002") {
            fail("Candidate is already assigned to this round", 409);
        }

        if (error.code === "P2034") {
            fail("Concurrent update detected. Please try again.", 409);
        }

        throw error;
    }
}

const candidateInclude = {
    application: {
        include: {
            student: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            accountStatus: true
                        }
                    }
                }
            }
        }
    }
};

function formatResult(result) {
    return {
        ...result,
        score: result.score == null
            ? null
            : Number(result.score),

        maxScore: result.maxScore == null
            ? null
            : Number(result.maxScore)
    };
}

async function verifyCandidate(tx, round, applicationId, allowInactive = false) {
    const application = await tx.application.findUnique({
        where: {
            id: applicationId
        },
        include: {
            student: {
                include: {
                    user: true
                }
            }
        }
    });

    if (!application) {
        fail("Application not found", 404);
    }

    if (application.jobId !== round.jobId) {
        fail("Application belongs to another job", 409);
    }

    if (!allowInactive && application.student.user.accountStatus !== "ACTIVE") {
        fail("Student account is inactive", 403);
    }

    if (
        !["SHORTLISTED", "INTERVIEW"].includes(
            application.status
        )
    ) {
        fail("Candidate must be shortlisted first", 409);
    }

    return application;
}

async function verifyPreviousRounds(
    tx,
    round,
    applicationId
) {
    const previousRounds = await tx.recruitmentRound.findMany({
        where: {
            jobId: round.jobId,
            roundNumber: {
                lt: round.roundNumber
            },
            status: {
                not: "CANCELLED"
            }
        },
        include: {
            results: {
                where: {
                    applicationId
                }
            }
        }
    });

    for (const previous of previousRounds) {
        if (previous.status !== "COMPLETED") {
            fail("Previous recruitment rounds must finish first", 409);
        }

        if (previous.results[0]?.status !== "PASSED") {
            fail("Candidate has not passed all previous rounds", 409);
        }
    }
}

export async function assignCandidate(
    roundId,
    applicationId,
    user
) {
    return candidateTransaction(async tx => {
        const round = await getOwnedRound(
            tx,
            roundId,
            user
        );

        if (round.status !== "SCHEDULED") {
            fail("Candidates can only be assigned to scheduled rounds", 409);
        }

        await ensureDriveNotCancelled(tx, round.jobId);

        const application = await verifyCandidate(
            tx,
            round,
            applicationId
        );

        await verifyPreviousRounds(
            tx,
            round,
            applicationId
        );

        const existing = await tx.roundResult.findUnique({
            where: {
                roundId_applicationId: {
                    roundId,
                    applicationId
                }
            }
        });

        if (existing) {
            fail("Candidate is already assigned to this round", 409);
        }

        const result = await tx.roundResult.create({
            data: {
                roundId,
                applicationId,
                status: "PENDING"
            },
            include: candidateInclude
        });

        if (application.status === "SHORTLISTED") {
            await tx.application.update({
                where: {
                    id: applicationId
                },
                data: {
                    status: "INTERVIEW"
                }
            });
        }

        const refreshed = await tx.roundResult.findUnique({
            where: {
                id: result.id
            },
            include: candidateInclude
        });

        return formatResult(refreshed);
    });
}

export async function getRoundCandidates(roundId, user) {
    await getOwnedRound(prisma, roundId, user);

    const results = await prisma.roundResult.findMany({
        where: {
            roundId
        },
        include: candidateInclude,
        orderBy: {
            id: "asc"
        }
    });

    return results.map(formatResult);
}

export async function evaluateCandidate(
    roundId,
    applicationId,
    user,
    input
) {
    const allowedFields = [
        "status",
        "score",
        "maxScore",
        "feedback"
    ];

    const unknown = Object.keys(input).filter(
        key => !allowedFields.includes(key)
    );

    if (unknown.length > 0) {
        fail(`Unsupported fields: ${unknown.join(", ")}`);
    }

    if (!["PASSED", "FAILED", "ABSENT"].includes(input.status)) {
        fail("Invalid candidate result");
    }

    const score = input.score ?? null;
    const maxScore = input.maxScore ?? null;

    if (score !== null) {
        if (
            !Number.isFinite(score) ||
            score < 0 ||
            maxScore === null ||
            !Number.isFinite(maxScore) ||
            maxScore <= 0 ||
            score > maxScore
        ) {
            fail("Invalid score or maximum score");
        }
    }

    return candidateTransaction(async tx => {
        const round = await getOwnedRound(
            tx,
            roundId,
            user
        );

        await ensureDriveNotCancelled(tx, round.jobId);

        if (round.status !== "ONGOING") {
            fail("Only ongoing rounds can be evaluated", 409);
        }

        await verifyCandidate(tx, round, applicationId, input.status !== "PASSED");

        const existing = await tx.roundResult.findUnique({
            where: {
                roundId_applicationId: {
                    roundId,
                    applicationId
                }
            }
        });

        if (!existing) {
            fail("Candidate is not assigned to this round", 404);
        }

        if (existing.status !== "PENDING") {
            fail("Candidate result has already been recorded", 409);
        }

        const result = await tx.roundResult.update({
            where: {
                id: existing.id
            },
            data: {
                status: input.status,
                score,
                maxScore,
                feedback: input.feedback ?? null,
                evaluatedAt: new Date()
            }
        });

        let nextRound = null;

        if (
            input.status === "FAILED" ||
            input.status === "ABSENT"
        ) {
            await tx.application.update({
                where: {
                    id: applicationId
                },
                data: {
                    status: "REJECTED"
                }
            });
        }

        if (input.status === "PASSED") {
            nextRound = await tx.recruitmentRound.findFirst({
                where: {
                    jobId: round.jobId,
                    roundNumber: {
                        gt: round.roundNumber
                    },
                    status: {
                        not: "CANCELLED"
                    }
                },
                orderBy: {
                    roundNumber: "asc"
                }
            });

            if (nextRound) {
                if (nextRound.status !== "SCHEDULED") {
                    fail("Next recruitment round is not scheduled", 409);
                }

                await tx.roundResult.create({
                    data: {
                        roundId: nextRound.id,
                        applicationId,
                        status: "PENDING"
                    }
                });
            }
        }

        return {
            ...formatResult(result),
            nextRound: nextRound
                ? {
                    id: nextRound.id,
                    name: nextRound.name,
                    roundNumber: nextRound.roundNumber
                }
                : null,

            allRoundsPassed:
                input.status === "PASSED" &&
                nextRound === null
        };
    });
}

export async function getStudentRoundProgress(
    applicationId,
    user
) {
    const application = await prisma.application.findFirst({
        where: {
            id: applicationId,
            studentId: user.studentId
        },
        include: {
            job: {
                include: {
                    company: true,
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
            }
        }
    });

    if (!application) {
        fail("Application not found", 404);
    }

    const rounds = application.job.recruitmentRounds.map(
        round => {
            const result = round.results[0] ?? null;
            const assigned = result !== null;

            return {
                id: round.id,
                roundNumber: round.roundNumber,
                name: round.name,
                type: round.type,
                description: round.description,
                scheduledAt: round.scheduledAt,
                endsAt: round.endsAt,
                venue: assigned ? round.venue : null,
                meetingLink: assigned &&
                    round.status !== "CANCELLED" &&
                    application.status === "INTERVIEW"
                    ? round.meetingLink
                    : null,
                instructions: assigned
                    ? round.instructions
                    : null,
                roundStatus: round.status,
                isAssigned: assigned,
                resultStatus: result?.status ?? "NOT_ASSIGNED",
                score: result?.score == null
                    ? null
                    : Number(result.score),
                maxScore: result?.maxScore == null
                    ? null
                    : Number(result.maxScore),
                feedback: result?.feedback ?? null,
                evaluatedAt: result?.evaluatedAt ?? null
            };
        }
    );

    const activeRounds = rounds.filter(
        round => round.roundStatus !== "CANCELLED"
    );

    const passedRounds = activeRounds.filter(
        round => round.resultStatus === "PASSED"
    ).length;

    const nextRound = activeRounds.find(
        round =>
            round.isAssigned &&
            round.resultStatus === "PENDING"
    ) ?? null;

    return {
        applicationId: application.id,
        applicationStatus: application.status,
        jobId: application.jobId,
        jobTitle: application.job.title,
        company: application.job.company.name,
        totalRounds: rounds.length,
        activeRounds: activeRounds.length,
        passedRounds,
        progressPercentage: activeRounds.length
            ? Math.round(
                passedRounds / activeRounds.length * 100
            )
            : 0,
        allRoundsPassed:
            activeRounds.length > 0 &&
            passedRounds === activeRounds.length,
        nextRound: application.status === "INTERVIEW"
            ? nextRound
            : null,
        rounds
    };
}

export async function getRoundOverview() {
    const [
        totalRounds,
        scheduledRounds,
        ongoingRounds,
        completedRounds,
        cancelledRounds,
        pendingResults,
        passedResults,
        failedResults,
        absentResults
    ] = await Promise.all([
        prisma.recruitmentRound.count(),

        prisma.recruitmentRound.count({
            where: { status: "SCHEDULED" }
        }),

        prisma.recruitmentRound.count({
            where: { status: "ONGOING" }
        }),

        prisma.recruitmentRound.count({
            where: { status: "COMPLETED" }
        }),

        prisma.recruitmentRound.count({
            where: { status: "CANCELLED" }
        }),

        prisma.roundResult.count({
            where: { status: "PENDING" }
        }),

        prisma.roundResult.count({
            where: { status: "PASSED" }
        }),

        prisma.roundResult.count({
            where: { status: "FAILED" }
        }),

        prisma.roundResult.count({
            where: { status: "ABSENT" }
        })
    ]);

    return {
        totalRounds,
        scheduledRounds,
        ongoingRounds,
        completedRounds,
        cancelledRounds,
        totalAssignments:
            pendingResults +
            passedResults +
            failedResults +
            absentResults,
        pendingResults,
        passedResults,
        failedResults,
        absentResults
    };
}


async function ensureDriveNotCancelled(tx, jobId) {
    const job = await tx.job.findUnique({
        where: { id: jobId },
        include: {
            placementDrive: true
        }
    });

    if (!job) {
        fail("Job not found", 404);
    }

    if (job.placementDrive?.status === "CANCELLED") {
        fail(
            "Recruitment drive has been cancelled",
            409
        );
    }
}


async function validateRoundSequence(
    tx,
    jobId,
    candidate,
    excludeId = null
) {
    const rounds = await tx.recruitmentRound.findMany({
        where: {
            jobId,
            status: {
                not: "CANCELLED"
            }
        }
    });

    const sequence = [
        ...rounds.filter(
            round => round.id !== excludeId
        ),
        candidate
    ].sort(
        (a, b) => a.roundNumber - b.roundNumber
    );

    for (let i = 0; i < sequence.length; i++) {
        for (let j = i + 1; j < sequence.length; j++) {
            const earlier = sequence[i];
            const later = sequence[j];

            if (
                earlier.scheduledAt &&
                later.scheduledAt &&
                later.scheduledAt < earlier.scheduledAt
            ) {
                fail(
                    "Round schedules must follow recruitment order",
                    409
                );
            }

            if (
                earlier.endsAt &&
                later.scheduledAt &&
                later.scheduledAt < earlier.endsAt
            ) {
                fail(
                    "Recruitment round schedules overlap",
                    409
                );
            }
        }
    }
}
