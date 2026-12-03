import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    validateStudent,
    validateRecruiter
} from "../utils/validation";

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

export default function RegistrationForm({ role }) {

    const { register } = useAuth();

    const isStudent = role === "STUDENT";

    const fields = [
        ...commonFields,
        ...(isStudent ? studentFields : recruiterFields)
    ];

    const [data, setData] = useState(() => ({
        ...Object.fromEntries(fields.map(field => [field[0], ""])),
        terms: false,
        password: "Demo@123",
        confirmPassword: "Demo@123"
    }));

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    function update(event) {

        const { name, value, checked, type } = event.target;

        setData(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    }

    function handleSubmit(event) {

        event.preventDefault();

        const validationErrors = isStudent
            ? validateStudent(data)
            : validateRecruiter(data);

        setErrors(validationErrors);
        setMessage("");

        if (Object.keys(validationErrors).length) return;

        const profile = { ...data };

        if (isStudent) {
            profile.cgpa = Number(data.cgpa);
            profile.graduationYear = Number(data.graduationYear);
            profile.backlogs = Number(data.backlogs);
            profile.skills = data.skills
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean);
        }

        const result = register(profile, role);

        setSuccess(result.success);
        setMessage(result.message);
    }

    return (
        <section className="auth-page">

            <form
                className="card registration-container"
                onSubmit={handleSubmit}
                noValidate
            >

                <h1>
                    {isStudent ? "Student" : "Recruiter"} Registration
                </h1>

                <div className="form-grid">

                    {fields.map(([name, label, type, options]) => (

                        <div className="form-group" key={name}>

                            <label htmlFor={name}>{label}</label>

                            {type === "select" ? (

                                <select
                                    id={name}
                                    name={name}
                                    value={data[name]}
                                    onChange={update}
                                >
                                    <option value="">Select</option>

                                    {options.map(option => (
                                        <option key={option}>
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
                                />

                            ) : (

                                <input
                                    id={name}
                                    name={name}
                                    type={type}
                                    step={name === "cgpa" ? "0.01" : undefined}
                                    value={data[name]}
                                    onChange={update}
                                />

                            )}

                            <small className="error">
                                {errors[name]}
                            </small>

                        </div>

                    ))}

                </div>

                <div className="card">

                    <h3>Demo Registration</h3>

                    <p>
                        All accounts use the temporary password
                        Demo@123. Do not enter real personal data.
                    </p>

                </div>

                <label className="checkbox-label">

                    <input
                        type="checkbox"
                        name="terms"
                        checked={data.terms}
                        onChange={update}
                    />

                    I understand this is a demonstration system.

                </label>

                <small className="error">{errors.terms}</small>

                <p
                    role="status"
                    className={success ? "success" : "error"}
                >
                    {message}
                </p>

                <button
                    type="submit"
                    className="primary-button"
                    disabled={success}
                >
                    Create Account
                </button>

                <p>
                    Already registered?
                    {" "}
                    <Link to="/login">Login</Link>
                </p>

            </form>

        </section>
    );
}
