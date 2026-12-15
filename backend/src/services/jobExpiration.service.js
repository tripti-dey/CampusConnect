import { safeTransaction } from "../utils/transaction.js";
import prisma from "../config/database.js";

const indiaDateFormatter = new Intl.DateTimeFormat(
    "en-CA",
    {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }
);

export function getIndiaDateString(now = new Date()) {

    if (
        !(now instanceof Date) ||
        Number.isNaN(now.getTime())
    ) {
        throw new Error("Invalid date");
    }

    const parts = indiaDateFormatter.formatToParts(now);

    const year = parts.find(
        part => part.type === "year"
    ).value;

    const month = parts.find(
        part => part.type === "month"
    ).value;

    const day = parts.find(
        part => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
}

export function getExpirationCutoff(now = new Date()) {

    const today = getIndiaDateString(now);

    return new Date(`${today}T00:00:00.000Z`);
}

export async function expireOverdueJobs(
    now = new Date()
) {

    const cutoff = getExpirationCutoff(now);

    const result = await safeTransaction(async tx => tx.job.updateMany({
        where: {
            status: "ACTIVE",
            deadline: {
                lt: cutoff
            }
        },
        data: {
            status: "EXPIRED"
        }
    }));

    return {
        expiredCount: result.count,
        date: getIndiaDateString(now),
        checkedAt: now.toISOString()
    };
}

export async function getExpirationSummary(
    now = new Date()
) {

    const cutoff = getExpirationCutoff(now);

    const [
        activeJobs,
        closedJobs,
        expiredJobs,
        overdueActiveJobs
    ] = await Promise.all([

        prisma.job.count({
            where: {
                status: "ACTIVE"
            }
        }),

        prisma.job.count({
            where: {
                status: "CLOSED"
            }
        }),

        prisma.job.count({
            where: {
                status: "EXPIRED"
            }
        }),

        prisma.job.count({
            where: {
                status: "ACTIVE",
                deadline: {
                    lt: cutoff
                }
            }
        })

    ]);

    return {
        date: getIndiaDateString(now),
        activeJobs,
        closedJobs,
        expiredJobs,
        overdueActiveJobs
    };
}