import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
    listOwnJobs,
    recruiterDashboard
} from "../controllers/recruiter.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("RECRUITER"));

router.get("/jobs", listOwnJobs);
router.get("/dashboard", recruiterDashboard);

export default router;