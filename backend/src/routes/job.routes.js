import { Router } from "express";

import {
    getJobs,
    getSingleJob
} from "../controllers/job.controller.js";

const router = Router();

router.get("/", getJobs);

router.get("/:id", getSingleJob);

export default router;
