import { Router } from "express";

import healthRoutes from "./health.routes.js";
import jobRoutes from "./job.routes.js";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/jobs", jobRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);

export default router;