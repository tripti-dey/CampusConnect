import { Router } from "express";

import {
    authenticate
} from "../middleware/auth.middleware.js";

import {
    authorize
} from "../middleware/role.middleware.js";

import {
    validateRequest
} from "../middleware/validation.middleware.js";

import {
    createDriveRules,
    updateDriveRules,
    driveStatusRules,
    attachJobRules
} from "../validators/drive.validator.js";

import * as controller from "../controllers/drive.controller.js";

const router = Router();

router.use(authenticate);

router.get(
    "/",
    controller.list
);

router.get(
    "/:id",
    controller.details
);

router.post(
    "/",
    authorize("ADMIN"),
    createDriveRules,
    validateRequest,
    controller.create
);

router.patch(
    "/:id",
    authorize("ADMIN"),
    updateDriveRules,
    validateRequest,
    controller.update
);

router.patch(
    "/:id/status",
    authorize("ADMIN"),
    driveStatusRules,
    validateRequest,
    controller.changeStatus
);

router.post(
    "/:id/jobs",
    authorize("ADMIN"),
    attachJobRules,
    validateRequest,
    controller.addJob
);

router.delete(
    "/:id/jobs/:jobId",
    authorize("ADMIN"),
    controller.removeJob
);

router.delete(
    "/:id",
    authorize("ADMIN"),
    controller.cancel
);

export default router;