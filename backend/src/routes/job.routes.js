import { Router } from "express";

import {
    getJobs,
    getSingleJob
} from "../controllers/job.controller.js";

import {
    publishJob,
    editJob,
    updateJobStatus,
    listApplicants
} from "../controllers/recruiter.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";

import {
    createJobRules,
    updateJobRules,
    jobStatusRules
} from "../validators/job.validator.js";

const router = Router();

router.get("/", getJobs);

router.get("/:id", getSingleJob);

router.post(
    "/",
    authenticate,
    authorize("RECRUITER"),
    createJobRules,
    validateRequest,
    publishJob
);

router.patch(
    "/:id",
    authenticate,
    authorize("RECRUITER"),
    updateJobRules,
    validateRequest,
    editJob
);

router.patch(
    "/:id/status",
    authenticate,
    authorize("RECRUITER"),
    jobStatusRules,
    validateRequest,
    updateJobStatus
);

router.get(
    "/:id/applications",
    authenticate,
    authorize("RECRUITER"),
    listApplicants
);

export default router;