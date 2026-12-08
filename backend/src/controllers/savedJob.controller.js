import {
    saveJob,
    getSavedJobs,
    removeSavedJob
} from "../services/savedJob.service.js";

function parseJobId(value) {

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (!/^\d+$/.test(String(value))) {
        return null;
    }

    const id = Number(value);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return null;
    }

    return id;
}

export async function createSavedJob(req, res, next) {
    try {

        const jobId = parseJobId(req.body?.jobId);

        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const data = await saveJob(req.user, jobId);

        res.status(201).json({
            success: true,
            message: "Job saved successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function listSavedJobs(req, res, next) {
    try {

        const data = await getSavedJobs(req.user);

        res.json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function deleteSavedJob(req, res, next) {
    try {

        const jobId = parseJobId(req.params.jobId);

        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        await removeSavedJob(req.user, jobId);

        res.json({
            success: true,
            message: "Saved job removed successfully"
        });

    } catch (error) {
        next(error);
    }
}