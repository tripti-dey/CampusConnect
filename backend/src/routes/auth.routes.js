import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
    studentRegister,
    recruiterRegister,
    login,
    getMe
} from "../controllers/auth.controller.js";

import {
    requestPasswordReset,
    completePasswordReset,
    updatePassword
} from "../controllers/passwordRecovery.controller.js";

import {
    studentRegistrationRules,
    recruiterRegistrationRules,
    loginRules
} from "../validators/auth.validator.js";

import {
    forgotPasswordRules,
    resetPasswordRules,
    changePasswordRules
} from "../validators/passwordRecovery.validator.js";

import { validateRequest } from "../middleware/validation.middleware.js";

import {
    authenticatePasswordManagement
} from "../middleware/auth.middleware.js";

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

const recoveryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many recovery attempts. Try again later."
    }
});

const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password attempts. Try again later."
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

router.get(
    "/me",
    authenticatePasswordManagement,
    getMe
);

router.post(
    "/forgot-password",
    recoveryLimiter,
    forgotPasswordRules,
    validateRequest,
    requestPasswordReset
);

router.post(
    "/reset-password",
    recoveryLimiter,
    resetPasswordRules,
    validateRequest,
    completePasswordReset
);

router.patch(
    "/change-password",
    authenticatePasswordManagement,
    passwordLimiter,
    changePasswordRules,
    validateRequest,
    updatePassword
);

export default router;