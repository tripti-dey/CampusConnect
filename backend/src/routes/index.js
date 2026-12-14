import statisticsRoutes from "./statistics.routes.js";

import resumeRoutes from "./resume.routes.js";
import notificationRoutes from "./notification.routes.js";
import roundRoutes from "./round.routes.js";
import driveRoutes from "./drive.routes.js";
import { Router } from "express";

import healthRoutes from "./health.routes.js";
import jobRoutes from "./job.routes.js";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import studentRoutes from "./student.routes.js";
import savedJobRoutes from "./savedJob.routes.js";
import recruiterRoutes from "./recruiter.routes.js";
import applicationRoutes from "./application.routes.js";
import announcementRoutes from "./announcement.routes.js";

const router = Router();

router.use("/statistics", statisticsRoutes);



router.use("/health", healthRoutes);
router.use("/jobs", jobRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/students", studentRoutes);
router.use("/saved-jobs", savedJobRoutes);
router.use("/recruiters", recruiterRoutes);
router.use("/applications", applicationRoutes);
router.use("/announcements", announcementRoutes);
router.use("/drives", driveRoutes);

router.use("/rounds", roundRoutes);

router.use("/notifications", notificationRoutes);

router.use("/resumes", resumeRoutes);

export default router;


