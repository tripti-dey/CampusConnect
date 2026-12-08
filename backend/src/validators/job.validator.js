import { body } from "express-validator";

const branches = [
    "CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"
];

const textField = (field, partial, max = 191) => {
    let rule = body(field);

    if (partial) rule = rule.optional();

    return rule.isString().bail()
        .trim()
        .notEmpty()
        .isLength({ max });
};

function jobRules(partial = false) {

    const field = name => {
        const rule = body(name);
        return partial ? rule.optional() : rule;
    };

    return [

        textField("title", partial),
        textField("location", partial),
        textField("salary", partial),
        textField("description", partial, 10000),

        field("type")
            .isIn(["FULL_TIME", "INTERNSHIP", "PART_TIME"]),

        field("vacancies")
            .isInt({ min: 1, max: 100000 })
            .toInt(),

        field("skills")
            .isArray({ min: 1, max: 50 }),

        body("skills.*")
            .isString().bail()
            .trim()
            .notEmpty()
            .isLength({ max: 100 }),

        field("branches")
            .isArray({ min: 1, max: 7 }),

        body("branches.*")
            .isIn(branches),

        field("minCgpa")
            .isFloat({ min: 0, max: 10 })
            .toFloat(),

        field("graduationYears")
            .isArray({ min: 1, max: 10 }),

        body("graduationYears.*")
            .isInt({
                min: 2000,
                max: new Date().getFullYear() + 10
            })
            .toInt(),

        field("maxBacklogs")
            .isInt({ min: 0, max: 100 })
            .toInt(),

        field("deadline")
            .isString().bail()
            .matches(/^\d{4}-\d{2}-\d{2}$/)
            .bail()
            .custom(value => {

                const date = new Date(
                    value + "T00:00:00.000Z"
                );

                if (
                    Number.isNaN(date.getTime()) ||
                    date.toISOString().slice(0, 10) !== value
                ) {
                    throw new Error("Invalid deadline");
                }

                const today = new Intl.DateTimeFormat(
                    "en-CA",
                    {
                        timeZone: "Asia/Kolkata",
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit"
                    }
                ).format(new Date());

                if (value < today) {
                    throw new Error(
                        "Deadline cannot be in the past"
                    );
                }

                return true;
            })
    ];
}

export const createJobRules = jobRules();

export const updateJobRules = jobRules(true);

export const jobStatusRules = [
    body("status").isIn(["ACTIVE", "CLOSED"])
];