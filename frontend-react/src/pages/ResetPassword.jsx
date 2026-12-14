import { useState } from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
    resetPassword,
    validateNewPassword
} from "../services/passwordApi";

import { getApiError } from "../services/http";

import "../password.css";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    const { logout } = useAuth();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const validToken = /^[a-f0-9]{64}$/.test(token);

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting || !validToken || message) return;

        setError("");

        const validation = validateNewPassword(
            password,
            confirmPassword
        );

        if (validation) {
            setError(validation);
            return;
        }

        setSubmitting(true);

        try {
            const response = await resetPassword({
                token,
                newPassword: password,
                confirmPassword
            });

            if (!response.success) {
                throw new Error("Password reset failed.");
            }

            logout();

            setPassword("");
            setConfirmPassword("");
            setMessage(response.message);

        } catch (error) {
            setError(getApiError(error));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="auth-page">
            <form
                className="card form-container password-form"
                onSubmit={handleSubmit}
            >
                <h1>Reset Password</h1>

                {!validToken ? (
                    <>
                        <p className="error" role="alert">
                            Invalid password reset link.
                        </p>

                        <Link to="/forgot-password">
                            Request a new reset link
                        </Link>
                    </>
                ) : message ? (
                    <>
                        <p className="password-success" role="status">
                            {message}
                        </p>

                        <Link to="/login" className="primary-button">
                            Login
                        </Link>
                    </>
                ) : (
                    <>
                        <p>
                            Create a new password for your account.
                        </p>

                        <label htmlFor="new-password">
                            New Password
                        </label>

                        <input
                            id="new-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            required
                            minLength={8}
                            disabled={submitting}
                        />

                        <label htmlFor="confirm-password">
                            Confirm Password
                        </label>

                        <input
                            id="confirm-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={event =>
                                setConfirmPassword(event.target.value)
                            }
                            required
                            disabled={submitting}
                        />

                        <small className="password-hint">
                            Minimum 8 characters.
                        </small>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={showPassword}
                                onChange={event =>
                                    setShowPassword(event.target.checked)
                                }
                            />

                            Show passwords
                        </label>

                        {error && (
                            <p className="error" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Resetting..."
                                : "Reset Password"}
                        </button>

                        <Link to="/forgot-password">
                            Request another reset link
                        </Link>
                    </>
                )}

                <p className="password-footer">
                    <Link to="/login">Back to Login</Link>
                </p>
            </form>
        </section>
    );
}