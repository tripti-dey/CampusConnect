import "dotenv/config";

import app from "./app.js";
import prisma from "./config/database.js";

import {
    startJobExpirationScheduler,
    stopJobExpirationScheduler
} from "./schedulers/jobExpiration.scheduler.js";

import {
    startPasswordResetCleanup,
    stopPasswordResetCleanup
} from "./utils/passwordResetCleanup.scheduler.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {

    console.log(
        `CampusConnect backend running on port ${PORT}`
    );

    startJobExpirationScheduler();

    startPasswordResetCleanup();
});

let shuttingDown = false;

async function shutdown(signal) {

    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    console.log(`\nReceived ${signal}. Shutting down...`);

    const forceExit = setTimeout(() => {
        process.exit(1);
    }, 10000);

    forceExit.unref();

    try {
        await Promise.all([
            stopJobExpirationScheduler(),

            stopPasswordResetCleanup(),

            new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            })
        ]);

        await prisma.$disconnect();

        clearTimeout(forceExit);

        process.exit(0);

    } catch (error) {

        console.error(
            "Shutdown failed:",
            error.message
        );

        process.exit(1);
    }
}

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});
