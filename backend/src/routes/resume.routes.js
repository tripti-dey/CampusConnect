import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
    uploadResume
} from "../middleware/resumeUpload.middleware.js";

import {
    getMyResume,
    uploadMyResume,
    deleteMyResume,
    previewMyResume,
    downloadMyResume
} from "../controllers/resume.controller.js";

import {
    accessStudentResume
} from "../controllers/recruiterResume.controller.js";

const router = Router();

router.use(authenticate);

router.get(
    "/me",
    authorize("STUDENT"),
    getMyResume
);

router.post(
    "/me",
    authorize("STUDENT"),
    uploadResume,
    uploadMyResume
);

router.delete(
    "/me",
    authorize("STUDENT"),
    deleteMyResume
);

router.get(
    "/me/file",
    authorize("STUDENT"),
    previewMyResume
);

router.get(
    "/me/download",
    authorize("STUDENT"),
    downloadMyResume
);

router.get(
    "/students/:studentId/file",
    authorize("STUDENT", "RECRUITER"),
    accessStudentResume
);

export default router;
