import * as roundService from "../services/round.service.js";

function parseId(value, name) {
    const id = Number(value);

    if (
        !Number.isInteger(id) ||
        id < 1 ||
        id > 2147483647
    ) {
        const error = new Error(`Invalid ${name}`);
        error.statusCode = 400;
        throw error;
    }

    return id;
}

function handle(callback) {
    return async (req, res, next) => {
        try {
            await callback(req, res);
        } catch (error) {
            next(error);
        }
    };
}

export const createRound = handle(async (req, res) => {
    const jobId = parseId(req.params.jobId, "job ID");

    const data = await roundService.createRound(
        jobId,
        req.user,
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Recruitment round created successfully",
        data
    });
});

export const getJobRounds = handle(async (req, res) => {
    const jobId = parseId(req.params.jobId, "job ID");

    const data = await roundService.getJobRounds(
        jobId,
        req.user
    );

    res.json({
        success: true,
        count: data.length,
        data
    });
});

export const getRoundDetails = handle(async (req, res) => {
    const roundId = parseId(req.params.roundId, "round ID");

    const data = await roundService.getRoundDetails(
        roundId,
        req.user
    );

    res.json({
        success: true,
        data
    });
});

export const updateRound = handle(async (req, res) => {
    const roundId = parseId(req.params.roundId, "round ID");

    const data = await roundService.updateRound(
        roundId,
        req.user,
        req.body
    );

    res.json({
        success: true,
        message: "Recruitment round updated successfully",
        data
    });
});

export const changeRoundStatus = handle(async (req, res) => {
    const roundId = parseId(req.params.roundId, "round ID");

    const data = await roundService.changeRoundStatus(
        roundId,
        req.user,
        req.body.status
    );

    res.json({
        success: true,
        message: "Recruitment round status updated",
        data
    });
});

export const deleteRound = handle(async (req, res) => {
    const roundId = parseId(req.params.roundId, "round ID");

    const data = await roundService.deleteRound(
        roundId,
        req.user
    );

    res.json({
        success: true,
        message: "Recruitment round deleted successfully",
        data
    });
});

export const assignCandidate = handle(async (req, res) => {
    const roundId = parseId(
        req.params.roundId,
        "round ID"
    );

    const applicationId = parseId(
        req.body.applicationId,
        "application ID"
    );

    const data = await roundService.assignCandidate(
        roundId,
        applicationId,
        req.user
    );

    res.status(201).json({
        success: true,
        message: "Candidate assigned successfully",
        data
    });
});

export const getRoundCandidates = handle(async (req, res) => {
    const roundId = parseId(
        req.params.roundId,
        "round ID"
    );

    const data = await roundService.getRoundCandidates(
        roundId,
        req.user
    );

    res.json({
        success: true,
        count: data.length,
        data
    });
});

export const evaluateCandidate = handle(async (req, res) => {
    const roundId = parseId(
        req.params.roundId,
        "round ID"
    );

    const applicationId = parseId(
        req.params.applicationId,
        "application ID"
    );

    const data = await roundService.evaluateCandidate(
        roundId,
        applicationId,
        req.user,
        req.body
    );

    res.json({
        success: true,
        message: "Candidate result recorded successfully",
        data
    });
});

export const getStudentRoundProgress = handle(
    async (req, res) => {
        const applicationId = parseId(
            req.params.applicationId,
            "application ID"
        );

        const data =
            await roundService.getStudentRoundProgress(
                applicationId,
                req.user
            );

        res.json({
            success: true,
            data
        });
    }
);

export const getRoundOverview = handle(
    async (req, res) => {
        const data =
            await roundService.getRoundOverview();

        res.json({
            success: true,
            data
        });
    }
);
