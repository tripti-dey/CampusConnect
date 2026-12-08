import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";

import { updateStudentRules } from "../validators/student.validator.js";

import {
    getProfile,
    updateProfile,
    eligibleJobs,
    dashboard
} from "../controllers/student.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("STUDENT"));

router.get("/profile", getProfile);

router.patch(
    "/profile",
    updateStudentRules,
    validateRequest,
    updateProfile
);

router.get("/eligible-jobs", eligibleJobs);
router.get("/dashboard", dashboard);

export default router;