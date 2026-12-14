import { verifyToken } from "../utils/token.js";

import {
    findUserById,
    isAccountAllowed,
    formatUser
} from "../services/auth.service.js";

async function authenticateInternal(
    req,
    res,
    next,
    allowPasswordChange
) {
    const authorization = req.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    let payload;

    try {
        payload = verifyToken(match[1]);
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    try {
        const id = Number(payload.sub);

        if (
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token identity"
            });
        }

        const user = await findUserById(id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        if (
            !Number.isInteger(payload.tokenVersion) ||
            payload.tokenVersion !== user.tokenVersion
        ) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }

        if (!isAccountAllowed(user)) {
            return res.status(403).json({
                success: false,
                message: "Account access denied"
            });
        }

        if (user.mustChangePassword && !allowPasswordChange) {
            return res.status(403).json({
                success: false,
                code: "PASSWORD_CHANGE_REQUIRED",
                message: "Change your temporary password first"
            });
        }

        req.user = formatUser(user);
        req.authVersion = payload.tokenVersion;

        next();
    } catch (error) {
        next(error);
    }
}

export function authenticate(req, res, next) {
    return authenticateInternal(req, res, next, false);
}

export function authenticatePasswordManagement(req, res, next) {
    return authenticateInternal(req, res, next, true);
}