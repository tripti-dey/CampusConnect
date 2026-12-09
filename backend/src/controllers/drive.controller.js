import * as driveService from "../services/drive.service.js";

function parseId(value) {
    const id = Number(value);

    if (
        !/^[1-9]\d*$/.test(String(value)) ||
        !Number.isSafeInteger(id) ||
        id > 2147483647
    ) {
        const error = new Error("Invalid ID");
        error.statusCode = 400;
        throw error;
    }

    return id;
}

const handler = fn => async (req, res, next) => {
    try {
        await fn(req, res);
    } catch (error) {
        if (error.code === "P2034") {
            error.statusCode = 409;
            error.message = "Concurrent update. Please retry.";
        }

        if (error.code === "P2003") {
            error.statusCode = 409;
            error.message = "Related record conflict";
        }

        next(error);
    }
};

export const create = handler(async (req, res) => {
    const data = await driveService.createDrive(req.body);

    res.status(201).json({
        success: true,
        message: "Recruitment drive created successfully",
        data
    });
});

export const list = handler(async (req, res) => {
    const result = await driveService.listDrives(
        req.user,
        req.query
    );

    res.json({
        success: true,
        ...result
    });
});

export const details = handler(async (req, res) => {
    const data = await driveService.getDrive(
        parseId(req.params.id),
        req.user
    );

    res.json({
        success: true,
        data
    });
});

export const update = handler(async (req, res) => {
    const data = await driveService.updateDrive(
        parseId(req.params.id),
        req.body
    );

    res.json({
        success: true,
        message: "Recruitment drive updated",
        data
    });
});

export const changeStatus = handler(async (req, res) => {
    const data = await driveService.changeDriveStatus(
        parseId(req.params.id),
        req.body.status
    );

    res.json({
        success: true,
        message: "Recruitment drive status updated",
        data
    });
});

export const addJob = handler(async (req, res) => {
    const data = await driveService.attachJob(
        parseId(req.params.id),
        req.body.jobId
    );

    res.json({
        success: true,
        message: "Job attached to recruitment drive",
        data
    });
});

export const removeJob = handler(async (req, res) => {
    const data = await driveService.detachJob(
        parseId(req.params.id),
        parseId(req.params.jobId)
    );

    res.json({
        success: true,
        message: "Job detached from recruitment drive",
        data
    });
});

export const cancel = handler(async (req, res) => {
    const data = await driveService.changeDriveStatus(
        parseId(req.params.id),
        "CANCELLED"
    );

    res.json({
        success: true,
        message: "Recruitment drive cancelled",
        data
    });
});