import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;

if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("A secure JWT_SECRET is required");
}

export function generateToken(user) {
    return jwt.sign(
        {
            tokenVersion: user.tokenVersion
        },
        secret,
        {
            subject: String(user.id),
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            algorithm: "HS256",
            issuer: "campusconnect",
            audience: "campusconnect-web"
        }
    );
}

export function verifyToken(token) {
    return jwt.verify(token, secret, {
        algorithms: ["HS256"],
        issuer: "campusconnect",
        audience: "campusconnect-web"
    });
}