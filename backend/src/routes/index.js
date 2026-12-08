import { Router } from "express";

import healthRoutes from "./health.routes.js";
import jobRoutes from "./job.routes.js";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import studentRoutes from "./student.routes.js";
import savedJobRoutes from "./savedJob.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/jobs", jobRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/students", studentRoutes);
router.use("/saved-jobs", savedJobRoutes);

export default router;