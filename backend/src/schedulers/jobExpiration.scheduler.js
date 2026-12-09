import {
    expireOverdueJobs
} from "../services/jobExpiration.service.js";

const CHECK_INTERVAL = 60 * 1000;

let timer = null;
let isRunning = false;
let currentTask = null;

export async function runJobExpirationCheck() {

    if (isRunning) {
        return null;
    }

    isRunning = true;

    try {
        const result = await expireOverdueJobs();

        if (result.expiredCount > 0) {
            console.log(
                `[Job Expiration] ${result.expiredCount} job(s) expired`
            );
        }

        return result;

    } catch (error) {

        console.error(
            "[Job Expiration] Check failed:",
            error.message
        );

        return null;

    } finally {
        isRunning = false;
    }
}

function executeCheck() {
    if (!currentTask) {
        currentTask = runJobExpirationCheck()
            .finally(() => {
                currentTask = null;
            });
    }

    return currentTask;
}

export function startJobExpirationScheduler() {

    if (timer !== null) {
        return;
    }

    console.log(
        "[Job Expiration] Scheduler started (60 seconds)"
    );

    void executeCheck();

    timer = setInterval(() => {
        void executeCheck();
    }, CHECK_INTERVAL);
}

export async function stopJobExpirationScheduler() {

    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }

    if (currentTask) {
        await currentTask;
    }

    console.log(
        "[Job Expiration] Scheduler stopped"
    );
}