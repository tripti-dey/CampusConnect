import "dotenv/config";
import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(email, token) {
    const frontendUrl = new URL(process.env.FRONTEND_URL);

    frontendUrl.hash =
        "/reset-password?token=" + encodeURIComponent(token);

    const resetLink = frontendUrl.toString();

    if (process.env.MAIL_MODE === "test") {
        const database = new URL(process.env.DATABASE_URL);

        if (
            process.env.NODE_ENV === "production" ||
            database.pathname !== "/campusconnect_test" ||
            !["localhost", "127.0.0.1"].includes(database.hostname)
        ) {
            throw new Error("Test email mode is not allowed");
        }

        console.log("[TEST EMAIL] Recipient:", email);
        console.log("[TEST EMAIL] Reset link:", resetLink);
        return;
    }

    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASS ||
        !process.env.SMTP_FROM
    ) {
        throw new Error("SMTP configuration is incomplete");
    }

    if (
        process.env.NODE_ENV === "production" &&
        frontendUrl.protocol !== "https:"
    ) {
        throw new Error("HTTPS frontend URL is required");
    }

    const port = Number(process.env.SMTP_PORT || 587);

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        requireTLS: port !== 465,

        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },

        connectionTimeout: 10000,
        socketTimeout: 15000
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "CampusConnect Password Reset",

        text: [
            "You requested a CampusConnect password reset.",
            "",
            "Open this link to reset your password:",
            resetLink,
            "",
            "This link expires in 15 minutes.",
            "If you did not request this, ignore this email."
        ].join("\n")
    });
}