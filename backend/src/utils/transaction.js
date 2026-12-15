import prisma from "../config/database.js";

const databaseUrl = new URL(process.env.DATABASE_URL);

const isCloudDatabase =
    databaseUrl.hostname.endsWith(".tidbcloud.com");

export async function safeTransaction(callback) {

    return prisma.$transaction(
        async tx => {

            if (isCloudDatabase) {

                const rows = await tx.$queryRaw`
                    SELECT id
                    FROM TransactionLock
                    WHERE id = 1
                    FOR UPDATE
                `;

                if (rows.length !== 1) {
                    throw new Error(
                        "Transaction lock is unavailable"
                    );
                }
            }

            return callback(tx);
        },
        {
            isolationLevel: isCloudDatabase
                ? "ReadCommitted"
                : "Serializable",

            maxWait: 10000,
            timeout: 20000
        }
    );
}
