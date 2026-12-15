import {
    getAuthorizedResumeFile
} from "../services/resume.service.js";

import {
    sendResumeResponse
} from "./resume.controller.js";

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

        return sendResumeResponse(
            res,
            resume,
            req.query.download === "true"
        );

    } catch (error) {
        next(error);
    }
}
