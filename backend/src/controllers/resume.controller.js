import {
    getResume,
    saveResume,
    deleteResume,
    getResumeFile
} from "../services/resume.service.js";

export function sendResumeResponse(
    res,
    resume,
    download = false
) {
    res.setHeader(
        "Cache-Control",
        "private, no-store"
    );

    res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
    );

    if (download) {
        res.attachment(
            resume.originalName || "resume.pdf"
        );
    } else {
        res.setHeader(
            "Content-Disposition",
            "inline"
        );
    }

    res.setHeader(
        "Content-Type",
        "application/pdf"
    );

    return res.send(resume.buffer);
}

export async function getMyResume(req, res, next) {
    try {
        const resume = await getResume(
            req.user.studentId
        );

        res.json({
            success: true,
            data: resume
        });
    } catch (error) {
        next(error);
    }
}

export async function uploadMyResume(req, res, next) {
    try {
        const resume = await saveResume(
            req.user.studentId,
            req.file
        );

        res.json({
            success: true,
            message: "Resume uploaded successfully",
            data: resume
        });
    } catch (error) {
        next(error);
    }
}

export async function deleteMyResume(req, res, next) {
    try {
        const resume = await deleteResume(
            req.user.studentId
        );

        res.json({
            success: true,
            message: "Resume deleted successfully",
            data: resume
        });
    } catch (error) {
        next(error);
    }
}

export async function previewMyResume(req, res, next) {
    try {
        const resume = await getResumeFile(
            req.user.studentId
        );

        return sendResumeResponse(
            res,
            resume
        );
    } catch (error) {
        next(error);
    }
}

export async function downloadMyResume(req, res, next) {
    try {
        const resume = await getResumeFile(
            req.user.studentId
        );

        return sendResumeResponse(
            res,
            resume,
            true
        );
    } catch (error) {
        next(error);
    }
}
