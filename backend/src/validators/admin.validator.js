import { body } from "express-validator";

export const studentStatusRules = [
    body("status").isIn(["ACTIVE", "INACTIVE"])
];

export const adminStudentUpdateRules = [
    body("fullName")
        .optional()
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 191 }),

    body("phone")
        .optional()
        .isString().bail()
        .matches(/^[6-9]\d{9}$/),

    body("rollNumber")
        .optional()
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 191 }),

    body("college")
        .optional()
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 191 }),

    body("branch")
        .optional()
        .isIn(["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]),

    body("cgpa")
        .optional()
        .isFloat({ min: 0, max: 10 })
        .toFloat(),

    body("graduationYear")
        .optional()
        .isInt({
            min: 2000,
            max: new Date().getFullYear() + 10
        })
        .toInt(),

    body("backlogs")
        .optional()
        .isInt({ min: 0, max: 100 })
        .toInt()
];

export const announcementRules = [
    body("title")
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 191 }),

    body("message")
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 5000 })
];