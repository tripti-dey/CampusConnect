import { body } from "express-validator";

const requiredText = (field, max = 191) =>
    body(field)
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max });

const optionalText = (field, max = 191) =>
    body(field)
        .optional({ values: "falsy" })
        .isString().bail()
        .trim()
        .isLength({ max });

const optionalUrl = field =>
    body(field)
        .optional({ values: "falsy" })
        .isString().bail()
        .trim()
        .isLength({ max: 191 })
        .isURL({
            protocols: ["http", "https"],
            require_protocol: true
        });

const emailRule = () =>
    body("email")
        .isString().bail()
        .trim()
        .isLength({ max: 191 })
        .isEmail()
        .customSanitizer(value => value.toLowerCase());

const passwordRule = () =>
    body("password")
        .isString().bail()
        .isLength({ min: 8 })
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password must not exceed 72 bytes");

const commonRegistration = () => [
    requiredText("fullName"),
    emailRule(),

    body("phone")
        .isString().bail()
        .matches(/^[6-9]\d{9}$/)
        .withMessage("Enter a valid Indian mobile number"),

    passwordRule(),

    body("confirmPassword")
        .custom((value, { req }) =>
            value === req.body.password
        )
        .withMessage("Passwords do not match"),

    body("terms")
        .custom(value => value === true)
        .withMessage("Accept the terms and conditions")
];

export const studentRegistrationRules = [
    ...commonRegistration(),

    requiredText("rollNumber"),
    requiredText("college"),

    body("branch")
        .isIn(["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]),

    body("cgpa")
        .isFloat({ min: 0, max: 10 })
        .toFloat(),

    body("graduationYear")
        .isInt({
            min: new Date().getFullYear(),
            max: new Date().getFullYear() + 6
        })
        .toInt(),

    body("backlogs")
        .isInt({ min: 0, max: 100 })
        .toInt(),

    body("skills")
        .isArray({ max: 50 }),

    body("skills.*")
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 100 }),

    optionalUrl("github"),
    optionalUrl("linkedin")
];

export const recruiterRegistrationRules = [
    ...commonRegistration(),

    requiredText("designation"),
    requiredText("companyName"),
    requiredText("industry"),
    requiredText("companyLocation"),
    optionalText("companySize"),
    optionalUrl("companyWebsite"),
    requiredText("companyDescription", 5000)
];

export const loginRules = [
    emailRule(),
    passwordRule()
];