import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
    changeRecruiterStatus
} from "../controllers/auth.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

router.patch(
    "/recruiters/:id/status",
    changeRecruiterStatus
);

export default router;