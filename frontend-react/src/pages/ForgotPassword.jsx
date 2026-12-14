import { useState } from "react";
import { Link } from "react-router-dom";

import { forgotPassword } from "../services/passwordApi";
import { getApiError } from "../services/http";

import "../password.css";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting) return;

        setError("");
        setMessage("");
        setSubmitting(true);

        try {
            const response = await forgotPassword(
                email.trim().toLowerCase()
            );

            if (!response.success) {
                throw new Error("Password reset request failed.");
            }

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
                <h1>Forgot Password?</h1>

                <p>
                    Enter your registered email address to
                    receive a password reset link.
                </p>

                <label htmlFor="reset-email">
                    Email Address
                </label>

                <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                    maxLength={191}
                    disabled={submitting}
                />

                {error && (
                    <p className="error" role="alert">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="password-success" role="status">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    className="primary-button"
                    disabled={submitting}
                >
                    {submitting ? "Sending..." : "Send Reset Link"}
                </button>

                <p className="password-footer">
                    <Link to="/login">Back to Login</Link>
                </p>
            </form>
        </section>
    );
}