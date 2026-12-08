import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
    createSavedJob,
    listSavedJobs,
    deleteSavedJob
} from "../controllers/savedJob.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("STUDENT"));

router.post("/", createSavedJob);
router.get("/", listSavedJobs);
router.delete("/:jobId", deleteSavedJob);

export default router;