import {
    cleanupPasswordResetTokens
} from "../services/passwordResetCleanup.service.js";

let timer = null;
let running = null;

async function runCleanup() {

    if (running) return running;

    running = (async () => {
        try {

            const count = await cleanupPasswordResetTokens();

            if (count > 0) {
                console.log(
                    `[Password Cleanup] Removed ${count} tokens`
                );
            }

        } catch {
            console.error("[Password Cleanup] Cleanup failed");
        }
    })();

    try {
        await running;
    } finally {
        running = null;
    }
}

export function startPasswordResetCleanup() {

    if (timer) return;

    void runCleanup();

    timer = setInterval(runCleanup, 60 * 60 * 1000);

    timer.unref();

    console.log(
        "[Password Cleanup] Scheduler started (60 minutes)"
    );
}

export async function stopPasswordResetCleanup() {

    if (timer) {
        clearInterval(timer);
        timer = null;
    }

    if (running) {
        await running;
    }

    console.log("[Password Cleanup] Scheduler stopped");
}
