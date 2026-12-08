import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";

import {
    announcementRules
} from "../validators/admin.validator.js";

import * as controller from "../controllers/announcement.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", controller.list);

router.post(
    "/",
    authorize("ADMIN"),
    announcementRules,
    validateRequest,
    controller.create
);

router.patch(
    "/:id",
    authorize("ADMIN"),
    announcementRules,
    validateRequest,
    controller.update
);

router.delete(
    "/:id",
    authorize("ADMIN"),
    controller.remove
);

export default router;