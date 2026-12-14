import {
    forgotPassword,
    resetPassword,
    changePassword
} from "../services/passwordRecovery.service.js";

export async function requestPasswordReset(req, res, next) {
    try {
        const message = await forgotPassword(req.body.email);

        res.setHeader("Cache-Control", "no-store");

        res.json({
            success: true,
            message
        });
    } catch (error) {
        next(error);
    }
}

export async function completePasswordReset(req, res, next) {
    try {
        const message = await resetPassword(
            req.body.token,
            req.body.newPassword
        );

        res.setHeader("Cache-Control", "no-store");

        res.json({
            success: true,
            message
        });
    } catch (error) {
        next(error);
    }
}

export async function updatePassword(req, res, next) {
    try {
        const message = await changePassword(
            req.user.id,
            req.authVersion,
            req.body.currentPassword,
            req.body.newPassword
        );

        res.setHeader("Cache-Control", "no-store");

        res.json({
            success: true,
            message
        });
    } catch (error) {
        next(error);
    }
}