import { useState } from "react";

import {
    Navigate,
    Link,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
    changePassword,
    validateNewPassword
} from "../services/passwordApi";

import { getApiError } from "../services/http";

import Loading from "../components/Loading";

import "../password.css";

export default function ChangePassword() {
    const { user, authLoading, logout } = useAuth();

    const navigate = useNavigate();

    const [currentPassword, setCurrentPassword] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const dashboardRoutes = {
        STUDENT: "/student-dashboard",
        RECRUITER: "/recruiter-dashboard",
        ADMIN: "/admin-dashboard"
    };

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting) return;

        setError("");

        const validation = validateNewPassword(
            password,
            confirmPassword
        );

        if (validation) {
            setError(validation);
            return;
        }

        if (currentPassword === password) {
            setError(
                "New password must differ from the current password."
            );
            return;
        }

        setSubmitting(true);

        try {
            const response = await changePassword({
                currentPassword,
                newPassword: password,
                confirmPassword
            });

            if (!response.success) {
                throw new Error("Password change failed.");
            }

            setCurrentPassword("");
            setPassword("");
            setConfirmPassword("");

            logout();

            navigate("/login", {
                replace: true,
                state: {
                    message: "Password changed successfully. Please log in again."
                }
            });

        } catch (error) {
            setError(getApiError(error));
        } finally {
            setSubmitting(false);
        }
    }

    if (authLoading) {
        return <Loading message="Verifying your session..." />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <section className="auth-page">
            <form
                className="card form-container password-form"
                onSubmit={handleSubmit}
            >
                <h1>Change Password</h1>

                {user.mustChangePassword ? (
                    <p className="password-warning" role="alert">
                        You must change your temporary password
                        before accessing CampusConnect.
                    </p>
                ) : (
                    <p>Update your account password securely.</p>
                )}

                <label htmlFor="current-password">
                    Current Password
                </label>

                <input
                    id="current-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={event =>
                        setCurrentPassword(event.target.value)
                    }
                    required
                    disabled={submitting}
                />

                <label htmlFor="change-new-password">
                    New Password
                </label>

                <input
                    id="change-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    required
                    minLength={8}
                    disabled={submitting}
                />

                <label htmlFor="change-confirm-password">
                    Confirm New Password
                </label>

                <input
                    id="change-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={event =>
                        setConfirmPassword(event.target.value)
                    }
                    required
                    disabled={submitting}
                />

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
                        ? "Changing..."
                        : "Change Password"}
                </button>

                <small className="password-hint">
                    You will need to log in again after changing
                    your password.
                </small>

                {!user.mustChangePassword && (
                    <Link to={dashboardRoutes[user.role] || "/"}>
                        Back to Dashboard
                    </Link>
                )}
            </form>
        </section>
    );
}