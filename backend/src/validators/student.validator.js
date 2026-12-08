import { body } from "express-validator";

const optionalUrl = field =>
    body(field)
        .optional()
        .isString().bail()
        .trim()
        .isLength({ max: 191 })
        .custom(value => {
            if (value === "") return true;

            try {
                const url = new URL(value);

                return ["http:", "https:"]
                    .includes(url.protocol);
            } catch {
                return false;
            }
        })
        .withMessage("Invalid URL");

export const updateStudentRules = [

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

    body("skills")
        .optional()
        .isArray({ max: 50 }),

    body("skills.*")
        .isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max: 100 }),

    optionalUrl("github"),
    optionalUrl("linkedin")
];