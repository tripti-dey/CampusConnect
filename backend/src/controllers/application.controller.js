import {
    applyForJob,
    getStudentApplications,
    withdrawApplication,
    updateApplicationStatus
} from "../services/application.service.js";

function parseId(value) {

    const id = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        const error = new Error("Invalid application ID");
        error.statusCode = 400;
        throw error;
    }

    return id;
}

export async function createApplication(req, res, next) {

    try {

        const data = await applyForJob(
            req.user,
            req.body.jobId
        );

        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function listMyApplications(req, res, next) {

    try {

        const data = await getStudentApplications(
            req.user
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

export async function withdraw(req, res, next) {

    try {

        const data = await withdrawApplication(
            req.user,
            parseId(req.params.id)
        );

        res.json({
            success: true,
            message: "Application withdrawn successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}

export async function changeStatus(req, res, next) {

    try {

        const data = await updateApplicationStatus(
            req.user,
            parseId(req.params.id),
            req.body.status
        );

        res.json({
            success: true,
            message: "Application status updated successfully",
            data
        });

    } catch (error) {
        next(error);
    }
}