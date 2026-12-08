import * as service from "../services/announcement.service.js";

function parseId(value) {

    const id = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        const error = new Error("Invalid announcement ID");
        error.statusCode = 400;
        throw error;
    }

    return id;
}

const handler = fn => async (req, res, next) => {
    try {
        await fn(req, res);
    } catch (error) {
        next(error);
    }
};

export const list = handler(async (req, res) => {

    const data = await service.getAnnouncements();

    res.json({
        success: true,
        count: data.length,
        data
    });
});

export const create = handler(async (req, res) => {

    const data = await service.createAnnouncement(
        req.user.id,
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Announcement published",
        data
    });
});

export const update = handler(async (req, res) => {

    const data = await service.updateAnnouncement(
        parseId(req.params.id),
        req.body
    );

    res.json({
        success: true,
        message: "Announcement updated",
        data
    });
});

export const remove = handler(async (req, res) => {

    await service.deleteAnnouncement(
        parseId(req.params.id)
    );

    res.json({
        success: true,
        message: "Announcement deleted"
    });
});