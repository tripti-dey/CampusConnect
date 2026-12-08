import { uploadStudentFile } from "../middleware/import.middleware.js";
import {
    importStudents,
    downloadTemplate
} from "../controllers/import.controller.js";

import * as adminController from "../controllers/admin.controller.js";

import {
    studentStatusRules,
    adminStudentUpdateRules
} from "../validators/admin.validator.js";

import * as authValidators from "../validators/auth.validator.js";
import * as validationMiddleware from "../middleware/validation.middleware.js";
import { jobStatusRules } from "../validators/job.validator.js";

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


router.get("/students", adminController.students);

router.get("/students/:id", adminController.studentDetails);

router.patch(
    "/students/:id",
    adminStudentUpdateRules,
    validationMiddleware.validateRequest,
    adminController.updateStudent
);

router.patch(
    "/students/:id/status",
    studentStatusRules,
    validationMiddleware.validateRequest,
    adminController.updateStudentStatus
);

router.get("/recruiters", adminController.recruiters);

router.get("/companies", adminController.companies);

router.get("/jobs", adminController.jobs);

router.patch(
    "/jobs/:id/status",
    jobStatusRules,
    validationMiddleware.validateRequest,
    adminController.updateJobStatus
);

router.get("/applications", adminController.applications);

router.get("/dashboard", adminController.dashboard);


router.post(
    "/students",
    authValidators.studentRegistrationRules,
    validationMiddleware.validateRequest,
    adminController.createStudent
);


router.get(
    "/student-import/template",
    downloadTemplate
);

router.post(
    "/student-import",
    uploadStudentFile,
    importStudents
);

export default router;