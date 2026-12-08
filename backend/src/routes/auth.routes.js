import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
    studentRegister,
    recruiterRegister,
    login,
    getMe
} from "../controllers/auth.controller.js";

import {
    studentRegistrationRules,
    recruiterRegistrationRules,
    loginRules
} from "../validators/auth.validator.js";

import { validateRequest } from "../middleware/validation.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many attempts. Try again later."
    }
});

router.post(
    "/register/student",
    authLimiter,
    studentRegistrationRules,
    validateRequest,
    studentRegister
);

router.post(
    "/register/recruiter",
    authLimiter,
    recruiterRegistrationRules,
    validateRequest,
    recruiterRegister
);

router.post(
    "/login",
    authLimiter,
    loginRules,
    validateRequest,
    login
);

router.get("/me", authenticate, getMe);

export default router;