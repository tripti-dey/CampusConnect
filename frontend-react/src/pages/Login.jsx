import "../password.css";
import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate, useLocation
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Loading from "../components/Loading";

const dashboardRoutes = {
    STUDENT: "/student-dashboard",
    RECRUITER: "/recruiter-dashboard",
    ADMIN: "/admin-dashboard"
};

export default function Login() {

    const { login, user, authLoading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {

        event.preventDefault();

        if (submitting) return;

        setMessage("");

        if (!email.trim() || !password) {
            setMessage("Email and password are required.");
            return;
        }

        setSubmitting(true);

        try {

            const formData = new FormData(event.currentTarget);

            const submittedEmail = String(
                formData.get("email") || ""
            ).trim().toLowerCase();

            const submittedPassword = String(
                formData.get("password") || ""
            );

            const result = await login(
                submittedEmail,
                submittedPassword
            );

            if (!result.success) {
                setMessage(result.message);
                return;
            }

            navigate(
                result.user.mustChangePassword ? "/change-password" : (dashboardRoutes[result.user.role] || "/"),
                { replace: true }
            );

        } finally {
            setSubmitting(false);
        }
    }

    if (authLoading) {
        return <Loading message="Checking your session..." />;
    }

    if (user) {
        return (
            <Navigate
                to={user.mustChangePassword ? "/change-password" : (dashboardRoutes[user.role] || "/")}
                replace
            />
        );
    }

    return (
        <section className="auth-page">

            <form
                className="card form-container"
                onSubmit={handleSubmit}
            >

                <h1>Welcome Back</h1>

                <p>Sign in to your CampusConnect account.</p>

                <label htmlFor="email">
                    Email Address
                </label>

                <input
                    id="email" name="email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                    disabled={submitting}
                />

                <label htmlFor="password">
                    Password
                </label>

                <input
                    id="password" name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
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

                    Show password

                </label>

                <Link
                    to="/forgot-password"
                    className="forgot-password-link"
                >
                    Forgot Password?
                </Link>

                {location.state?.message && !message && (
                    <p className="password-success" role="status">
                        {location.state.message}
                    </p>
                )}

                {message && (
                    <p className="error" role="alert">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    className="primary-button"
                    disabled={submitting}
                >
                    {submitting ? "Signing in..." : "Login"}
                </button>

                <p>
                    New student?{" "}
                    <Link to="/register">
                        Create an account
                    </Link>
                </p>

                <p>
                    Are you a recruiter?{" "}
                    <Link to="/recruiter-register">
                        Register here
                    </Link>
                </p>

            </form>

        </section>
    );
}