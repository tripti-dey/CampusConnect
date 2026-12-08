import {
    createJob,
    getRecruiterJobs,
    updateJob,
    changeJobStatus,
    getJobApplicants,
    getRecruiterDashboard
} from "../services/recruiter.service.js";

function parseId(value) {

    const id = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        const error = new Error("Invalid job ID");
        error.statusCode = 400;
        throw error;
    }

    return id;
}

export async function publishJob(req, res, next) {
    try {

        const data = await createJob(
            req.user,
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Job published successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function listOwnJobs(req, res, next) {
    try {

        const data = await getRecruiterJobs(req.user);

        res.json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function editJob(req, res, next) {
    try {

        const data = await updateJob(
            req.user,
            parseId(req.params.id),
            req.body
        );

        res.json({
            success: true,
            message: "Job updated successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function updateJobStatus(req, res, next) {
    try {

        const data = await changeJobStatus(
            req.user,
            parseId(req.params.id),
            req.body.status
        );

        res.json({
            success: true,
            message: "Job status updated successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function listApplicants(req, res, next) {
    try {

        const data = await getJobApplicants(
            req.user,
            parseId(req.params.id)
        );

        res.json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function recruiterDashboard(
    req,
    res,
    next
) {
    try {

        const data = await getRecruiterDashboard(
            req.user
        );

        res.json({
            success: true,
            data
        });

    } catch (error) {
        next(error);
    }
}