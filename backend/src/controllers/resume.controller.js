import {
    getResume,
    saveResume,
    deleteResume,
    getResumeFile
} from "../services/resume.service.js";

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

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            "inline"
        );

        res.setHeader(
            "Cache-Control",
            "private, no-store"
        );

        res.setHeader(
            "X-Content-Type-Options",
            "nosniff"
        );

        res.sendFile(resume.filePath, (error) => {
            if (error) next(error);
        });

    } catch (error) {
        next(error);
    }
}

export async function downloadMyResume(req, res, next) {
    try {
        const resume = await getResumeFile(
            req.user.studentId
        );

        res.setHeader(
            "Cache-Control",
            "private, no-store"
        );

        res.download(
            resume.filePath,
            resume.originalName || "resume.pdf",
            (error) => {
                if (error) next(error);
            }
        );

    } catch (error) {
        next(error);
    }
}
