import { body } from "express-validator";

const newPasswordRules = () => [
    body("newPassword")
        .isString().bail()
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters")
        .bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password must not exceed 72 bytes"),

    body("confirmPassword")
        .custom((value, { req }) =>
            value === req.body.newPassword
        )
        .withMessage("Passwords do not match")
];

export const forgotPasswordRules = [
    body("email")
        .isString().bail()
        .trim()
        .isLength({ max: 191 })
        .isEmail()
        .customSanitizer(value => value.toLowerCase())
];

export const resetPasswordRules = [
    body("token")
        .isString().bail()
        .matches(/^[a-f0-9]{64}$/)
        .withMessage("Invalid reset token"),

    ...newPasswordRules()
];

export const changePasswordRules = [
    body("currentPassword")
        .isString().bail()
        .notEmpty()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72),

    ...newPasswordRules()
];