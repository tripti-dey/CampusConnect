import {
    getStudentProfile,
    updateStudentProfile,
    getEligibleJobs,
    getStudentDashboard
} from "../services/student.service.js";

export async function getProfile(req, res, next) {
    try {
        const user = await getStudentProfile(req.user.id);

        res.json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
}

export async function updateProfile(req, res, next) {
    try {

        if (!req.body || typeof req.body !== "object" ||
            Array.isArray(req.body)) {

            return res.status(400).json({
                success: false,
                message: "Invalid profile data"
            });
        }

        const user = await updateStudentProfile(
            req.user.id,
            req.body
        );

        res.json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        next(error);
    }
}

export async function eligibleJobs(req, res, next) {
    try {
        const jobs = await getEligibleJobs(req.user);

        res.json({
            success: true,
            count: jobs.length,
            data: jobs
        });

    } catch (error) {
        next(error);
    }
}

export async function dashboard(req, res, next) {
    try {
        const data = await getStudentDashboard(req.user);

        res.json({
            success: true,
            data
        });

    } catch (error) {
        next(error);
    }
}