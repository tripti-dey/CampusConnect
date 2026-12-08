import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";

import * as adminController from "../controllers/admin.controller.js";
import * as management from "../controllers/management.controller.js";

import {
    studentStatusRules,
    adminStudentUpdateRules
} from "../validators/admin.validator.js";

import {
    studentRegistrationRules
} from "../validators/auth.validator.js";

import {
    jobStatusRules,
    updateJobRules
} from "../validators/job.validator.js";

import {
    createCompanyRules,
    updateCompanyRules,
    createRecruiterRules,
    updateRecruiterRules
} from "../validators/management.validator.js";

import {
    changeRecruiterStatus
} from "../controllers/auth.controller.js";

import {
    uploadStudentFile
} from "../middleware/import.middleware.js";

import {
    importStudents,
    downloadTemplate
} from "../controllers/import.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

// STUDENTS

router.get("/students", management.students);

router.post(
    "/students",
    studentRegistrationRules,
    validateRequest,
    adminController.createStudent
);

router.get(
    "/students/:id",
    adminController.studentDetails
);

router.patch(
    "/students/:id",
    adminStudentUpdateRules,
    validateRequest,
    adminController.updateStudent
);

router.patch(
    "/students/:id/status",
    studentStatusRules,
    validateRequest,
    adminController.updateStudentStatus
);

router.delete(
    "/students/:id",
    management.deleteStudent
);

// RECRUITERS

router.get("/recruiters", management.recruiters);

router.post(
    "/recruiters",
    createRecruiterRules,
    validateRequest,
    management.createRecruiter
);

router.get(
    "/recruiters/:id",
    management.recruiterDetails
);

router.patch(
    "/recruiters/:id",
    updateRecruiterRules,
    validateRequest,
    management.updateRecruiter
);

router.patch(
    "/recruiters/:id/status",
    changeRecruiterStatus
);

router.delete(
    "/recruiters/:id",
    management.deleteRecruiter
);

// COMPANIES

router.get("/companies", management.companies);

router.post(
    "/companies",
    createCompanyRules,
    validateRequest,
    management.createCompany
);

router.get(
    "/companies/:id",
    management.companyDetails
);

router.patch(
    "/companies/:id",
    updateCompanyRules,
    validateRequest,
    management.updateCompany
);

router.delete(
    "/companies/:id",
    management.deleteCompany
);

// JOBS

router.get("/jobs", management.jobs);

router.get(
    "/jobs/:id",
    management.jobDetails
);

router.patch(
    "/jobs/:id",
    updateJobRules,
    validateRequest,
    management.updateJob
);

router.patch(
    "/jobs/:id/status",
    jobStatusRules,
    validateRequest,
    adminController.updateJobStatus
);

router.delete(
    "/jobs/:id",
    management.deleteJob
);

// APPLICATIONS AND DASHBOARD

router.get(
    "/applications",
    adminController.applications
);

router.get(
    "/dashboard",
    adminController.dashboard
);

// BULK STUDENT IMPORT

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