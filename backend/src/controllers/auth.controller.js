import {
    registerStudent,
    registerRecruiter,
    loginUser,
    updateRecruiterStatus
} from "../services/auth.service.js";

export async function studentRegister(req, res, next) {
    try {
        const user = await registerStudent(req.body);

        res.status(201).json({
            success: true,
            message: "Student registered successfully",
            user
        });

    } catch (error) {
        next(error);
    }
}

export async function recruiterRegister(req, res, next) {
    try {
        const user = await registerRecruiter(req.body);

        res.status(201).json({
            success: true,
            message: "Registration successful. Awaiting administrator approval.",
            user
        });

    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const result = await loginUser(
            req.body.email,
            req.body.password
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            ...result
        });

    } catch (error) {
        next(error);
    }
}

export function getMe(req, res) {
    res.status(200).json({
        success: true,
        user: req.user
    });
}

export async function changeRecruiterStatus(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                success: false,
                message: "Invalid recruiter user ID"
            });
        }

        const user = await updateRecruiterStatus(
            id,
            req.body?.status
        );

        res.status(200).json({
            success: true,
            message: "Recruiter status updated",
            user
        });

    } catch (error) {
        next(error);
    }
}