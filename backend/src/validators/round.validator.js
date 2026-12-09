import { body } from "express-validator";

export const ROUND_TYPES = [
    "SCREENING",
    "APTITUDE",
    "CODING",
    "GROUP_DISCUSSION",
    "TECHNICAL",
    "HR",
    "INTERVIEW",
    "ASSESSMENT",
    "OTHER"
];

export const ROUND_STATUSES = [
    "SCHEDULED",
    "ONGOING",
    "COMPLETED",
    "CANCELLED"
];

export const RESULT_STATUSES = [
    "PENDING",
    "PASSED",
    "FAILED",
    "ABSENT"
];

function textField(field, maxLength, required = false) {
    let rule = body(field);

    if (!required) {
        rule = rule.optional({ values: "null" });
    }

    return rule
        .isString()
        .withMessage(`${field} must be a string`)
        .bail()
        .trim()
        .notEmpty()
        .withMessage(`${field} cannot be empty`)
        .isLength({ max: maxLength })
        .withMessage(`${field} is too long`);
}

function dateField(field) {
    return body(field)
        .optional({ values: "null" })
        .isISO8601({
            strict: true,
            strictSeparator: true
        })
        .withMessage(`${field} must be a valid ISO date`)
        .bail()
        .matches(/T.*(?:Z|[+-]\d{2}:\d{2})$/i)
        .withMessage(`${field} must include a timezone`);
}

function optionalRoundFields() {
    return [
        textField("description", 10000),
        textField("venue", 191),
        textField("instructions", 5000),

        dateField("scheduledAt"),
        dateField("endsAt"),

        body("meetingLink")
            .optional({ values: "null" })
            .isString()
            .bail()
            .trim()
            .isLength({ max: 2048 })
            .bail()
            .isURL({
                protocols: ["http", "https"],
                require_protocol: true
            })
            .withMessage("Invalid meeting URL")
    ];
}

export const createRoundRules = [
    textField("name", 191, true),

    body("type")
        .isIn(ROUND_TYPES)
        .withMessage("Invalid recruitment round type"),

    body("roundNumber")
        .isInt({ min: 1, max: 100 })
        .withMessage("Round number must be between 1 and 100")
        .toInt(),

    ...optionalRoundFields()
];

export const updateRoundRules = [
    body("name")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max: 191 }),

    body("type")
        .optional()
        .isIn(ROUND_TYPES)
        .withMessage("Invalid recruitment round type"),

    body("roundNumber")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt(),

    ...optionalRoundFields()
];

export const roundStatusRules = [
    body("status")
        .isIn(ROUND_STATUSES)
        .withMessage("Invalid recruitment round status")
];

export const assignCandidateRules = [
    body("applicationId")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid application ID")
        .toInt()
];

export const roundResultRules = [
    body("status")
        .isIn(["PASSED", "FAILED", "ABSENT"])
        .withMessage("Invalid candidate result"),

    body("score")
        .optional({ values: "null" })
        .isFloat({ min: 0, max: 99999999.99 })
        .withMessage("Invalid candidate score")
        .toFloat(),

    body("maxScore")
        .optional({ values: "null" })
        .isFloat({ gt: 0, max: 99999999.99 })
        .withMessage("Maximum score must be positive")
        .toFloat(),

    textField("feedback", 5000),

    body().custom((value) => {
        if (
            value.score != null &&
            value.maxScore == null
        ) {
            throw new Error(
                "Maximum score is required when score is provided"
            );
        }

        if (
            value.score != null &&
            value.maxScore != null &&
            Number(value.score) > Number(value.maxScore)
        ) {
            throw new Error(
                "Score cannot exceed maximum score"
            );
        }

        return true;
    })
];
