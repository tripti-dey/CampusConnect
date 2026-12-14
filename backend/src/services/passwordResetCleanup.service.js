import prisma from "../config/database.js";

export async function cleanupPasswordResetTokens() {

    const now = new Date();

    const retentionDate = new Date(
        now.getTime() - 7 * 24 * 60 * 60 * 1000
    );

    const result = await prisma.passwordResetToken.deleteMany({
        where: {
            OR: [
                {
                    usedAt: null,
                    expiresAt: {
                        lte: now
                    }
                },
                {
                    usedAt: {
                        lte: retentionDate
                    }
                }
            ]
        }
    });

    return result.count;
}
