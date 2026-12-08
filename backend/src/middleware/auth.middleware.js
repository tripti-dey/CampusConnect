import { verifyToken } from "../utils/token.js";

import {
    findUserById,
    isAccountAllowed,
    formatUser
} from "../services/auth.service.js";

export async function authenticate(req, res, next) {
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

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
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

        if (!isAccountAllowed(user)) {
            return res.status(403).json({
                success: false,
                message: "Account access denied"
            });
        }

        req.user = formatUser(user);

        next();

    } catch (error) {
        next(error);
    }
}