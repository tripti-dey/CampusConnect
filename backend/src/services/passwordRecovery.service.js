import { randomBytes, createHash } from "node:crypto";

import prisma from "../config/database.js";

import {
    hashPassword,
    comparePassword
} from "../utils/password.js";

import { isAccountAllowed } from "./auth.service.js";
import { sendPasswordResetEmail } from "./email.service.js";

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function hashToken(token) {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}

const genericMessage =
    "If an eligible account exists, a password reset link will be sent.";

export async function forgotPassword(email) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);

    const recipient = await prisma.$transaction(async tx => {
        const user = await tx.user.findUnique({
            where: { email }
        });

        if (!user || !isAccountAllowed(user)) {
            return null;
        }

        const now = new Date();

        await tx.passwordResetToken.updateMany({
            where: {
                userId: user.id,
                usedAt: null
            },
            data: {
                usedAt: now
            }
        });

        await tx.passwordResetToken.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt: new Date(
                    now.getTime() + 15 * 60 * 1000
                )
            }
        });

        return user.email;
    }, {
        isolationLevel: "Serializable"
    });

    if (recipient) {
        try {
            await sendPasswordResetEmail(recipient, token);
        } catch {
            console.error("Password reset email delivery failed");
        }
    }

    return genericMessage;
}

export async function resetPassword(token, newPassword) {
    const tokenHash = hashToken(token);

    const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: true }
    });

    if (
        !record ||
        record.usedAt ||
        record.expiresAt <= new Date() ||
        !isAccountAllowed(record.user)
    ) {
        fail("Invalid or expired password reset link");
    }

    if (
        await comparePassword(
            newPassword,
            record.user.passwordHash
        )
    ) {
        fail("New password must differ from the existing password");
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction(async tx => {
        const now = new Date();

        const consumed = await tx.passwordResetToken.updateMany({
            where: {
                id: record.id,
                usedAt: null,
                expiresAt: { gt: now }
            },
            data: {
                usedAt: now
            }
        });

        if (consumed.count !== 1) {
            fail("Invalid or expired password reset link");
        }

        const updated = await tx.user.updateMany({
            where: {
                id: record.userId,
                tokenVersion: record.user.tokenVersion,
                accountStatus: record.user.accountStatus
            },
            data: {
                passwordHash,
                mustChangePassword: false,
                tokenVersion: { increment: 1 }
            }
        });

        if (updated.count !== 1) {
            fail("Account changed. Request a new reset link.", 409);
        }

        await tx.passwordResetToken.updateMany({
            where: {
                userId: record.userId,
                usedAt: null
            },
            data: {
                usedAt: now
            }
        });
    });

    return "Password reset successfully. Please log in again.";
}

export async function changePassword(
    userId,
    sessionVersion,
    currentPassword,
    newPassword
) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });

    if (
        !user ||
        !isAccountAllowed(user) ||
        user.tokenVersion !== sessionVersion
    ) {
        fail("Please log in again", 401);
    }

    const valid = await comparePassword(
        currentPassword,
        user.passwordHash
    );

    if (!valid) {
        fail("Current password is incorrect");
    }

    if (
        await comparePassword(
            newPassword,
            user.passwordHash
        )
    ) {
        fail("New password must differ from the current password");
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction(async tx => {
        const updated = await tx.user.updateMany({
            where: {
                id: userId,
                tokenVersion: sessionVersion,
                accountStatus: user.accountStatus
            },
            data: {
                passwordHash,
                mustChangePassword: false,
                tokenVersion: { increment: 1 }
            }
        });

        if (updated.count !== 1) {
            fail("Account changed. Please log in again.", 409);
        }

        await tx.passwordResetToken.updateMany({
            where: {
                userId,
                usedAt: null
            },
            data: {
                usedAt: new Date()
            }
        });
    });

    return "Password changed successfully. Please log in again.";
}