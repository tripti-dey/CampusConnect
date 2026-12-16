import { useState } from "react";

import {
    updateStudentProfile
} from "../services/studentApi";

import { getApiError } from "../services/http";

import "../student-profile.css";

export default function StudentProfileEditor({
    profile,
    onUpdated
}) {

    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        skills: "",
        github: "",
        linkedin: ""
    });

    function startEditing() {

        setForm({
            fullName: profile.fullName || "",
            phone: profile.phone || "",
            skills: (profile.skills || []).join(", "),
            github: profile.github || "",
            linkedin: profile.linkedin || ""
        });

        setError("");
        setMessage("");
        setEditing(true);
    }

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function validUrl(value) {

        if (!value) return true;

        try {
            const url = new URL(value);

            return ["http:", "https:"]
                .includes(url.protocol);

        } catch {
            return false;
        }
    }

    async function handleSubmit(event) {

        event.preventDefault();

        if (busy) return;

        setError("");
        setMessage("");

        const data = {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            skills: [...new Set(
                form.skills
                    .split(",")
                    .map(skill => skill.trim())
                    .filter(Boolean)
            )],
            github: form.github.trim(),
            linkedin: form.linkedin.trim()
        };

        if (
            !data.fullName ||
            data.fullName.length > 191
        ) {
            setError("Enter a valid full name.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(data.phone)) {

            setError(
                "Enter a valid 10-digit Indian mobile number."
            );

            return;
        }

        if (
            data.skills.length > 50 ||
            data.skills.some(skill => skill.length > 100)
        ) {
            setError(
                "Maximum 50 skills, with 100 characters per skill."
            );

            return;
        }

        if (
            !validUrl(data.github) ||
            !validUrl(data.linkedin) ||
            data.github.length > 191 ||
            data.linkedin.length > 191
        ) {
            setError("Enter valid professional URLs.");
            return;
        }

        setBusy(true);

        try {

            const response =
                await updateStudentProfile(data);

            if (!response?.success || !response?.user) {

                throw new Error(
                    "Invalid profile update response."
                );
            }

            onUpdated(response.user);

            setEditing(false);

            setMessage(
                "Profile updated successfully."
            );

        } catch (err) {

            setError(
                err.response || err.request
                    ? getApiError(err)
                    : err.message
            );

        } finally {

            setBusy(false);
        }
    }

    function cancelEditing() {

        setEditing(false);
        setError("");
    }

    return (

        <div className="student-profile-editor">

            {message && (
                <p
                    className="profile-success"
                    role="status"
                >
                    {message}
                </p>
            )}

            {!editing ? (

                <button
                    type="button"
                    className="primary-button"
                    onClick={startEditing}
                >
                    Edit Profile
                </button>

            ) : (

                <form onSubmit={handleSubmit}>

                    <h3>Edit Student Profile</h3>

                    <p className="profile-note">
                        Academic details and email cannot
                        be changed here.
                    </p>

                    {error && (
                        <p
                            className="profile-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <div className="profile-edit-grid">

                        <label>
                            Full Name

                            <input
                                type="text"
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                maxLength={191}
                                required
                                disabled={busy}
                            />
                        </label>

                        <label>
                            Phone Number

                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                maxLength={10}
                                required
                                disabled={busy}
                            />
                        </label>

                        <label className="profile-full-width">
                            Technical Skills

                            <textarea
                                name="skills"
                                value={form.skills}
                                onChange={handleChange}
                                placeholder="Java, SQL, React, Node.js"
                                rows={3}
                                disabled={busy}
                            />

                            <small>
                                Separate skills using commas.
                            </small>
                        </label>

                        <label>
                            GitHub URL

                            <input
                                type="url"
                                name="github"
                                value={form.github}
                                onChange={handleChange}
                                placeholder="https://github.com/username"
                                maxLength={191}
                                disabled={busy}
                            />
                        </label>

                        <label>
                            LinkedIn URL

                            <input
                                type="url"
                                name="linkedin"
                                value={form.linkedin}
                                onChange={handleChange}
                                placeholder="https://linkedin.com/in/username"
                                maxLength={191}
                                disabled={busy}
                            />
                        </label>

                    </div>

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={busy}
                        >
                            {busy
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={cancelEditing}
                            disabled={busy}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            )}

        </div>
    );
}