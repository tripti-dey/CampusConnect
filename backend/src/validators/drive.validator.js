import { body } from "express-validator";

const requiredText = (field, max = 191) =>
    body(field)
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max });

const dateField = (field) =>
    body(field)
        .isString()
        .bail()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage(`${field} must be a valid ISO date`)
        .bail()
        .custom(value => {
            if (!/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:\d{2})$/.test(value)) {
                throw new Error("Include time and timezone");
            }

            if (!Number.isFinite(Date.parse(value))) {
                throw new Error("Invalid date");
            }

            return true;
        });

const driveFields = () => [
    requiredText("title"),
    requiredText("description", 10000),
    requiredText("venue"),
    dateField("registrationStart"),
    dateField("registrationEnd"),
    dateField("driveDate"),
    body("instructions")
        .optional({ nullable: true })
        .isString()
        .trim()
        .isLength({ max: 5000 })
];

export const createDriveRules = [
    body("companyId")
        .isInt({ min: 1, max: 2147483647 })
        .toInt(),

    ...driveFields()
];

export const updateDriveRules = driveFields().map(
    rule => rule.optional()
);

export const driveStatusRules = [
    body("status").isIn([
        "UPCOMING",
        "ONGOING",
        "COMPLETED",
        "CANCELLED"
    ])
];

export const attachJobRules = [
    body("jobId")
        .isInt({ min: 1, max: 2147483647 })
        .toInt()
];