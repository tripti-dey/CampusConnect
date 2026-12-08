import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";

import {
    createApplicationRules,
    applicationStatusRules
} from "../validators/application.validator.js";

import {
    createApplication,
    listMyApplications,
    withdraw,
    changeStatus
} from "../controllers/application.controller.js";

const router = Router();

router.use(authenticate);

router.post(
    "/",
    authorize("STUDENT"),
    createApplicationRules,
    validateRequest,
    createApplication
);

router.get(
    "/me",
    authorize("STUDENT"),
    listMyApplications
);

router.patch(
    "/:id/withdraw",
    authorize("STUDENT"),
    withdraw
);

router.patch(
    "/:id/status",
    authorize("RECRUITER"),
    applicationStatusRules,
    validateRequest,
    changeStatus
);

export default router;