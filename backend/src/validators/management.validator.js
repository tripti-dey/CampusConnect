import { body } from "express-validator";

const text = (field, max = 191) =>
    body(field)
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max });

const optionalText = (field, max = 191) =>
    text(field, max).optional();

const website = body("website")
    .optional()
    .isString()
    .bail()
    .isLength({ max: 191 })
    .isURL({
        protocols: ["http", "https"],
        require_protocol: true
    });

export const createCompanyRules = [
    text("name"),
    text("industry"),
    text("location"),
    optionalText("size"),
    optionalText("description", 5000),
    website
];

export const updateCompanyRules = [
    optionalText("name"),
    optionalText("industry"),
    optionalText("location"),
    optionalText("size"),
    optionalText("description", 5000),
    website
];

const phone = body("phone")
    .optional()
    .isString()
    .bail()
    .matches(/^[6-9][0-9]{9}$/);

export const createRecruiterRules = [
    text("fullName"),

    body("email")
        .isString()
        .bail()
        .trim()
        .toLowerCase()
        .isEmail()
        .isLength({ max: 191 }),

    body("password")
        .isString()
        .bail()
        .isLength({ min: 8 })
        .custom(value => {
            if (Buffer.byteLength(value, "utf8") > 72) {
                throw new Error("Password exceeds 72 bytes");
            }
            return true;
        }),

    body("companyId")
        .isInt({ min: 1, max: 2147483647 })
        .toInt(),

    text("designation"),
    phone
];

export const updateRecruiterRules = [
    optionalText("fullName"),
    optionalText("designation"),
    phone
];