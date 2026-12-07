import {
    getAllJobs,
    getJobById
} from "../services/job.service.js";

export function getJobs(req, res) {

    const { branch, search } = req.query;

    if (
        (branch !== undefined && typeof branch !== "string") ||
        (search !== undefined && typeof search !== "string")
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid query parameters"
        });
    }

    const jobs = getAllJobs({ branch, search });

    res.status(200).json({
        success: true,
        count: jobs.length,
        data: jobs
    });
}

export function getSingleJob(req, res) {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }

    const job = getJobById(id);

    if (!job) {
        return res.status(404).json({
            success: false,
            message: "Job not found"
        });
    }

    res.status(200).json({
        success: true,
        data: job
    });
}
