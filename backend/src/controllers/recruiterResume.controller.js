import {
    getAuthorizedResumeFile
} from "../services/resume.service.js";

export async function accessStudentResume(req, res, next) {

    try {
        const studentId = Number(req.params.studentId);

        if (
            !/^[1-9][0-9]*$/.test(req.params.studentId) ||
            !Number.isInteger(studentId) ||
            studentId > 2147483647
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const resume = await getAuthorizedResumeFile(
            req.user,
            studentId
        );

        res.setHeader(
            "Cache-Control",
            "private, no-store"
        );

        res.setHeader(
            "X-Content-Type-Options",
            "nosniff"
        );

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        if (req.query.download === "true") {

            return res.download(
                resume.filePath,
                resume.originalName || "resume.pdf",
                (error) => {
                    if (error) next(error);
                }
            );
        }

        res.setHeader(
            "Content-Disposition",
            "inline"
        );

        res.sendFile(resume.filePath, (error) => {
            if (error) next(error);
        });

    } catch (error) {
        next(error);
    }
}
