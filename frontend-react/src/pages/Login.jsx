import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../utils/validation";

export default function Login() {

    const { login } = useAuth();
    const navigate = useNavigate();

    const [data, setData] = useState({
        email: "",
        password: ""
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    function handleSubmit(event) {

        event.preventDefault();

        const validationErrors = validateLogin(data);

        setErrors(validationErrors);
        setMessage("");

        if (Object.keys(validationErrors).length) return;

        const result = login(data.email, data.password);

        if (!result.success) {
            setMessage(result.message);
            return;
        }

        const routes = {
            STUDENT: "/student-dashboard",
            RECRUITER: "/recruiter-dashboard",
            ADMIN: "/admin-dashboard"
        };

        navigate(routes[result.user.role], {
            replace: true
        });
    }

    return (
        <section className="auth-page">

            <form
                className="card form-container"
                onSubmit={handleSubmit}
                noValidate
            >

                <h1>Welcome Back</h1>

                <label>Email Address</label>

                <input
                    type="email"
                    value={data.email}
                    onChange={event => setData({
                        ...data,
                        email: event.target.value
                    })}
                />

                <small className="error">{errors.email}</small>

                <label>Password</label>

                <input
                    type={showPassword ? "text" : "password"}
                    value={data.password}
                    onChange={event => setData({
                        ...data,
                        password: event.target.value
                    })}
                />

                <small className="error">{errors.password}</small>

                <label className="checkbox-label">

                    <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={event =>
                            setShowPassword(event.target.checked)
                        }
                    />

                    Show Password

                </label>

                <p className="error" role="alert">{message}</p>

                <button className="primary-button" type="submit">
                    Login
                </button>

                <p>
                    New student? <Link to="/register">Register</Link>
                </p>

                <p>
                    New recruiter?
                    {" "}
                    <Link to="/recruiter-register">Register</Link>
                </p>

                <div className="card">

                    <h3>Demo Accounts</h3>

                    {["student", "recruiter", "admin"].map(role => (
                        <button
                            key={role}
                            type="button"
                            className="secondary-button"
                            onClick={() => setData({
                                email: `${role}@campusconnect.com`,
                                password: "Demo@123"
                            })}
                        >
                            {role.toUpperCase()}
                        </button>
                    ))}

                    <p>Demo password: Demo@123</p>

                    <small>
                        Use fictional information only.
                        Real authentication is not implemented.
                    </small>

                </div>

            </form>

        </section>
    );
}
