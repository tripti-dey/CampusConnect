import { useState } from "react";
import { Link } from "react-router-dom";

import {
    validateStudent,
    validateRecruiter
} from "../utils/validation";

import { registerAccount } from "../services/registrationApi";
import { getApiError } from "../services/http";

const commonFields = [
    ["fullName", "Full Name", "text"],
    ["email", "Email Address", "email"],
    ["phone", "Phone Number", "tel"]
];

const studentFields = [
    ["rollNumber", "Roll Number", "text"],
    ["college", "College Name", "text"],
    ["branch", "Branch", "select",
        ["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]],
    ["cgpa", "CGPA", "number"],
    ["graduationYear", "Graduation Year", "select",
        Array.from({ length: 7 }, (_, index) =>
            String(new Date().getFullYear() + index)
        )],
    ["backlogs", "Active Backlogs", "number"],
    ["skills", "Skills (comma separated)", "text"],
    ["github", "GitHub URL", "url"],
    ["linkedin", "LinkedIn URL", "url"]
];

const recruiterFields = [
    ["designation", "Designation", "text"],
    ["companyName", "Company Name", "text"],
    ["industry", "Industry", "text"],
    ["companyLocation", "Company Location", "text"],
    ["companySize", "Company Size", "text"],
    ["companyWebsite", "Company Website", "url"],
    ["companyDescription", "Company Description", "textarea"]
];

const optionalFields = [
    "skills",
    "github",
    "linkedin",
    "companySize",
    "companyWebsite",
    "companyDescription"
];

export default function RegistrationForm({ role }) {

    const isStudent = role === "STUDENT";

    const fields = [
        ...commonFields,
        ...(isStudent ? studentFields : recruiterFields)
    ];

    const [data, setData] = useState(() => ({
        ...Object.fromEntries(
            fields.map(field => [field[0], ""])
        ),
        ...(isStudent ? { backlogs: "0" } : {}),
        password: "",
        confirmPassword: "",
        terms: false
    }));

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    function update(event) {

        const { name, value, checked, type } = event.target;

        setData(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));

        setErrors(previous => ({
            ...previous,
            [name]: ""
        }));

        setMessage("");
    }

    async function handleSubmit(event) {

        event.preventDefault();

        if (submitting || success) return;

        setMessage("");

        const validationErrors = isStudent
            ? validateStudent(data)
            : validateRecruiter(data);

        if (
            data.password.length < 8 ||
            new TextEncoder().encode(data.password).length > 72
        ) {
            validationErrors.password =
                "Password must be at least 8 characters and at most 72 bytes.";
        }

        if (data.password !== data.confirmPassword) {
            validationErrors.confirmPassword =
                "Passwords do not match.";
        }

        if (!data.terms) {
            validationErrors.terms =
                "Please accept the terms and conditions.";
        }

        if (isStudent && data.cgpa.trim() === "") {
            validationErrors.cgpa = "CGPA is required.";
        }

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length) return;

        const payload = {
            fullName: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            phone: data.phone.trim(),
            password: data.password,
            confirmPassword: data.confirmPassword,
            terms: data.terms
        };

        if (isStudent) {

            Object.assign(payload, {
                rollNumber: data.rollNumber.trim().toUpperCase(),
                college: data.college.trim(),
                branch: data.branch,
                cgpa: Number(data.cgpa),
                graduationYear: Number(data.graduationYear),
                backlogs: Number(data.backlogs),
                skills: data.skills
                    .split(",")
                    .map(skill => skill.trim())
                    .filter(Boolean)
            });

            if (data.github.trim()) {
                payload.github = data.github.trim();
            }

            if (data.linkedin.trim()) {
                payload.linkedin = data.linkedin.trim();
            }

        } else {

            Object.assign(payload, {
                designation: data.designation.trim(),
                companyName: data.companyName.trim(),
                industry: data.industry.trim(),
                companyLocation: data.companyLocation.trim()
            });

            for (const key of [
                "companySize",
                "companyWebsite",
                "companyDescription"
            ]) {
                if (data[key].trim()) {
                    payload[key] = data[key].trim();
                }
            }
        }

        setSubmitting(true);

        try {

            const result = await registerAccount(role, payload);

            if (result.success !== true) {
                setMessage(
                    result.message || "Registration failed."
                );
                return;
            }

            setSuccess(true);

            setData(previous => ({
                ...previous,
                password: "",
                confirmPassword: ""
            }));

        } catch (error) {

            setMessage(getApiError(error));

            const details = error.response?.data?.errors;

            if (Array.isArray(details)) {

                const fieldErrors = {};

                for (const item of details) {

                    const field = item.path || item.param || item.field;

                    if (field) {
                        fieldErrors[field] =
                            item.msg || item.message || "Invalid value.";
                    }
                }

                setErrors(fieldErrors);
            }

        } finally {
            setSubmitting(false);
        }
    }

    if (success) {

        return (
            <section className="auth-page">

                <article className="card form-container">

                    <h1>Registration Successful</h1>

                    <p role="status">
                        {isStudent
                            ? "Your student account has been created successfully. You can now log in."
                            : "Your recruiter account has been created. Please wait for administrator approval before logging in."
                        }
                    </p>

                    <Link
                        to="/login"
                        className="primary-button"
                    >
                        Go to Login
                    </Link>

                </article>

            </section>
        );
    }

    return (
        <section className="auth-page">

            <form
                className="card form-container"
                onSubmit={handleSubmit}
                noValidate
            >

                <h1>
                    {isStudent
                        ? "Student Registration"
                        : "Recruiter Registration"}
                </h1>

                <p>
                    {isStudent
                        ? "Create your CampusConnect student account."
                        : "Register your company recruiter account."}
                </p>

                {!isStudent && (
                    <p>
                        Recruiter accounts require administrator approval.
                    </p>
                )}

                {fields.map(([name, label, type, options]) => (

                    <div key={name}>

                        <label htmlFor={name}>
                            {label}
                            {optionalFields.includes(name)
                                ? " (Optional)"
                                : " *"}
                        </label>

                        {type === "select" ? (

                            <select
                                id={name}
                                name={name}
                                value={data[name]}
                                onChange={update}
                                disabled={submitting}
                            >

                                <option value="">
                                    Select {label}
                                </option>

                                {options.map(option => (
                                    <option
                                        key={option}
                                        value={option}
                                    >
                                        {option}
                                    </option>
                                ))}

                            </select>

                        ) : type === "textarea" ? (

                            <textarea
                                id={name}
                                name={name}
                                value={data[name]}
                                onChange={update}
                                disabled={submitting}
                                rows={4}
                            />

                        ) : (

                            <input
                                id={name}
                                name={name}
                                type={type}
                                value={data[name]}
                                onChange={update}
                                disabled={submitting}
                                min={type === "number" ? 0 : undefined}
                                max={
                                    name === "cgpa" ? 10 :
                                    name === "backlogs" ? 100 :
                                    undefined
                                }
                                step={
                                    name === "cgpa" ? "0.01" :
                                    name === "backlogs" ? "1" :
                                    undefined
                                }
                            />

                        )}

                        {errors[name] && (
                            <small className="error">
                                {errors[name]}
                            </small>
                        )}

                    </div>
                ))}

                <h2>Account Security</h2>

                <label htmlFor="password">
                    Password *
                </label>

                <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={data.password}
                    onChange={update}
                    autoComplete="new-password"
                    disabled={submitting}
                    placeholder="Create a strong password"
                />

                <small className="error">
                    {errors.password}
                </small>

                <label htmlFor="confirmPassword">
                    Confirm Password *
                </label>

                <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={data.confirmPassword}
                    onChange={update}
                    autoComplete="new-password"
                    disabled={submitting}
                    placeholder="Re-enter your password"
                />

                <small className="error">
                    {errors.confirmPassword}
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

                <label className="checkbox-label">

                    <input
                        type="checkbox"
                        name="terms"
                        checked={data.terms}
                        onChange={update}
                        disabled={submitting}
                    />

                    I accept the terms and conditions.

                </label>

                <small className="error">
                    {errors.terms}
                </small>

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
                    {submitting
                        ? "Creating account..."
                        : "Register"}
                </button>

                <p>
                    Already registered?{" "}
                    <Link to="/login">Login</Link>
                </p>

                <p>
                    {isStudent ? (
                        <Link to="/recruiter-register">
                            Register as a recruiter
                        </Link>
                    ) : (
                        <Link to="/register">
                            Register as a student
                        </Link>
                    )}
                </p>

            </form>

        </section>
    );
}