import "dotenv/config";
import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(email, token) {
    const frontendUrl = new URL(process.env.FRONTEND_URL);
    const databaseUrl = new URL(process.env.DATABASE_URL);

    const isCloud =
        databaseUrl.hostname.endsWith(".tidbcloud.com") ||
        process.env.NODE_ENV === "production";

    if (isCloud && frontendUrl.protocol !== "https:") {
        throw new Error("HTTPS frontend URL is required");
    }

    frontendUrl.hash =
        "/reset-password?token=" + encodeURIComponent(token);

    const resetLink = frontendUrl.toString();

    const subject = "CampusConnect Password Reset";

    const text = [
        "Hello,",
        "",
        "You requested a CampusConnect password reset.",
        "",
        "Open the following link to reset your password:",
        resetLink,
        "",
        "This link expires in 15 minutes.",
        "",
        "If you did not request this, ignore this email.",
        "",
        "Regards,",
        "CampusConnect Placement Team"
    ].join("\n");

    const mode = process.env.MAIL_MODE ||
        (isCloud ? "brevo" : "smtp");

    // Local testing only
    if (mode === "test") {
        if (
            isCloud ||
            databaseUrl.pathname !== "/campusconnect_test" ||
            !["localhost", "127.0.0.1"].includes(
                databaseUrl.hostname
            )
        ) {
            throw new Error("Test email mode is not allowed");
        }

        console.log("[TEST EMAIL] Recipient:", email);
        console.log("[TEST EMAIL] Reset link:", resetLink);

        return;
    }

    // Cloud transactional email
    if (mode === "brevo") {
        const apiKey = process.env.BREVO_API_KEY;
        const senderEmail = process.env.BREVO_SENDER_EMAIL;
        const senderName =
            process.env.BREVO_SENDER_NAME || "CampusConnect";

        if (!apiKey || !senderEmail) {
            throw new Error("Brevo configuration is incomplete");
        }

        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",

                headers: {
                    "api-key": apiKey,
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify({
                    sender: {
                        email: senderEmail,
                        name: senderName
                    },
                    to: [{ email }],
                    subject,
                    textContent: text
                }),

                signal: AbortSignal.timeout(15000)
            }
        );

        if (!response.ok) {
            throw new Error(
                "Brevo email delivery request failed: HTTP " +
                response.status
            );
        }

        return;
    }

    // Existing SMTP support
    if (mode !== "smtp") {
        throw new Error("Unsupported email mode");
    }

    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASS ||
        !process.env.SMTP_FROM
    ) {
        throw new Error("SMTP configuration is incomplete");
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
        subject,
        text
    });
}
