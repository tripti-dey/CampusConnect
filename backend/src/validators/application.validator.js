import { body } from "express-validator";

export const createApplicationRules = [
    body("jobId")
        .isInt({
            min: 1,
            max: 2147483647
        })
        .withMessage("Invalid job ID")
        .toInt()
];

export const applicationStatusRules = [
    body("status")
        .isIn([
            "SHORTLISTED",
            "INTERVIEW",
            "SELECTED",
            "REJECTED"
        ])
        .withMessage("Invalid application status")
];