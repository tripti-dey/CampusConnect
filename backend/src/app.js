import "dotenv/config";
import helmet from "helmet";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";

import apiRoutes from "./routes/index.js";

import { requestLogger } from "./middleware/logger.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
    app.set("trust proxy", 1);
}

const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS || "")
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean)
);

if (!isProduction) {
    allowedOrigins.add("http://localhost:5173");
    allowedOrigins.add("http://127.0.0.1:5173");
}

if (isProduction && allowedOrigins.size === 0) {
    throw new Error("CORS_ORIGINS must be configured in production");
}

app.disable("x-powered-by");

app.use(helmet());

app.use(requestLogger);

app.use(cors({
    origin(origin, callback) {

        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }

        const error = new Error("Origin not allowed by CORS");
        error.statusCode = 403;

        callback(error);
    },

    methods: [
        "GET",
        "POST",
        "PATCH",
        "PUT",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Accept"
    ],

    exposedHeaders: [
        "RateLimit",
        "RateLimit-Policy",
        "Retry-After",
        "Content-Disposition"
    ],

    credentials: false,

    maxAge: 600
}));

const apiLimiter = rateLimit({

    windowMs: 60 * 1000,

    limit: 300,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }

});

app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

app.use("/api", apiLimiter);

app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "100kb",
    parameterLimit: 100
}));

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to CampusConnect API"
    });

});

app.get("/health", (req, res) => {

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
        success: true,
        status: "healthy"
    });

});

app.use("/api", apiRoutes);

app.use(notFound);

app.use(errorHandler);

export default app;
