import helmet from "helmet";
import express from "express";
import cors from "cors";

import apiRoutes from "./routes/index.js";

import { requestLogger } from "./middleware/logger.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
app.use(helmet());

app.disable("x-powered-by");

app.use(requestLogger);

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]
}));

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to CampusConnect API"
    });
});

app.use("/api", apiRoutes);

app.use(notFound);

app.use(errorHandler);

export default app;
