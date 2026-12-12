import { useState } from "react";

import {
    createJob,
    updateJob
} from "../services/recruiterApi";

import { getApiError } from "../services/http";

const branches = [
    "CSE", "ECE", "IT", "EE",
    "ME", "CE", "OTHER"
];

function getToday() {

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

function initialData(job) {

    return {
        title: job?.title ?? "",
        type: job?.type ?? "FULL_TIME",
        location: job?.location ?? "",
        salary: job?.salary ?? "",
        vacancies: job?.vacancies ?? 1,
        description: job?.description ?? "",
        skills: job?.skills?.join(", ") ?? "",
        branches: job?.branches ?? [],
        minCgpa: job?.minCgpa ?? 0,
        graduationYears:
            job?.graduationYears?.join(", ") ??
            String(new Date().getFullYear() + 1),
        maxBacklogs: job?.maxBacklogs ?? 0,
        deadline: job?.deadline?.slice(0, 10) ?? ""
    };
}

export default function RecruiterJobForm({
    job,
    onSuccess,
    onCancel
}) {

    const [data, setData] = useState(
        () => initialData(job)
    );

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(job);

    function updateField(event) {

        const { name, value } = event.target;

        setData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function toggleBranch(branch) {

        setData(previous => ({
            ...previous,
            branches: previous.branches.includes(branch)
                ? previous.branches.filter(
                    item => item !== branch
                )
                : [...previous.branches, branch]
        }));
    }

    async function handleSubmit(event) {

        event.preventDefault();

        if (submitting) return;

        setError("");

        const skills = [...new Set(
            data.skills.split(",")
                .map(item => item.trim())
                .filter(Boolean)
        )];

        const graduationYears = [...new Set(
            data.graduationYears.split(",")
                .map(item => item.trim())
                .filter(Boolean)
                .map(Number)
        )];

        if (
            !data.title.trim() ||
            !data.location.trim() ||
            !data.salary.trim() ||
            !data.description.trim()
        ) {
            setError("Complete all required job details.");
            return;
        }

        if (!data.branches.length) {
            setError("Select at least one eligible branch.");
            return;
        }

        if (!skills.length || skills.length > 50) {
            setError("Enter between 1 and 50 skills.");
            return;
        }

        const currentYear = new Date().getFullYear();

        if (
            !graduationYears.length ||
            graduationYears.length > 10 ||
            graduationYears.some(year =>
                !Number.isInteger(year) ||
                year < 2000 ||
                year > currentYear + 10
            )
        ) {
            setError("Enter valid graduation years.");
            return;
        }

        const vacancies = Number(data.vacancies);
        const minCgpa = Number(data.minCgpa);
        const maxBacklogs = Number(data.maxBacklogs);

        if (
            !Number.isInteger(vacancies) ||
            vacancies < 1 ||
            vacancies > 100000
        ) {
            setError("Enter a valid vacancy count.");
            return;
        }

        if (
            data.minCgpa === "" ||
            !Number.isFinite(minCgpa) ||
            minCgpa < 0 ||
            minCgpa > 10
        ) {
            setError("CGPA must be between 0 and 10.");
            return;
        }

        if (
            data.maxBacklogs === "" ||
            !Number.isInteger(maxBacklogs) ||
            maxBacklogs < 0 ||
            maxBacklogs > 100
        ) {
            setError("Enter a valid backlog limit.");
            return;
        }

        if (!data.deadline || data.deadline < getToday()) {
            setError("Choose today or a future deadline.");
            return;
        }

        const payload = {
            title: data.title.trim(),
            type: data.type,
            location: data.location.trim(),
            salary: data.salary.trim(),
            vacancies,
            description: data.description.trim(),
            skills,
            branches: data.branches,
            minCgpa,
            graduationYears,
            maxBacklogs,
            deadline: data.deadline
        };

        setSubmitting(true);

        try {

            const response = isEditing
                ? await updateJob(job.id, payload)
                : await createJob(payload);

            if (response.success !== true) {
                throw new Error(
                    response.message || "Unable to save job."
                );
            }

            await onSuccess(
                isEditing
                    ? "Job updated successfully."
                    : "Job published successfully."
            );

        } catch (err) {

            const details = err.response?.data?.errors;

            if (Array.isArray(details) && details.length) {

                setError(
                    details.map(item =>
                        item.msg || item.message || "Invalid field"
                    ).join("; ")
                );

            } else {

                setError(
                    err.response || err.request
                        ? getApiError(err)
                        : err.message
                );
            }

        } finally {

            setSubmitting(false);
        }
    }

    return (

        <article className="card">

            <h2>
                {isEditing ? "Edit Job" : "Post New Job"}
            </h2>

            <form onSubmit={handleSubmit}>

                <fieldset
                    disabled={submitting}
                    style={{ border: 0, padding: 0 }}
                >

                    <h3>Job Information</h3>

                    <div className="form-grid">

                        <label>
                            Job Title

                            <input
                                name="title"
                                value={data.title}
                                onChange={updateField}
                                maxLength={191}
                                required
                            />
                        </label>

                        <label>
                            Job Type

                            <select
                                name="type"
                                value={data.type}
                                onChange={updateField}
                            >
                                <option value="FULL_TIME">
                                    Full Time
                                </option>

                                <option value="INTERNSHIP">
                                    Internship
                                </option>

                                <option value="PART_TIME">
                                    Part Time
                                </option>
                            </select>
                        </label>

                        <label>
                            Location

                            <input
                                name="location"
                                value={data.location}
                                onChange={updateField}
                                maxLength={191}
                                required
                            />
                        </label>

                        <label>
                            Salary

                            <input
                                name="salary"
                                placeholder="Example: 6-8 LPA"
                                value={data.salary}
                                onChange={updateField}
                                maxLength={191}
                                required
                            />
                        </label>

                        <label>
                            Vacancies

                            <input
                                type="number"
                                name="vacancies"
                                min="1"
                                max="100000"
                                value={data.vacancies}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label>
                            Required Skills

                            <input
                                name="skills"
                                placeholder="Java, SQL, JavaScript"
                                value={data.skills}
                                onChange={updateField}
                                required
                            />
                        </label>

                    </div>

                    <label>
                        Job Description

                        <textarea
                            name="description"
                            rows={5}
                            maxLength={10000}
                            value={data.description}
                            onChange={updateField}
                            required
                        />
                    </label>

                    <h3>Eligibility Criteria</h3>

                    <p>Select eligible branches</p>

                    <div style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "15px",
                        marginBottom: "20px"
                    }}>

                        {branches.map(branch => (

                            <label
                                key={branch}
                                className="checkbox-label"
                            >

                                <input
                                    type="checkbox"
                                    checked={
                                        data.branches.includes(branch)
                                    }
                                    onChange={() =>
                                        toggleBranch(branch)
                                    }
                                />

                                {branch}

                            </label>

                        ))}

                    </div>

                    <div className="form-grid">

                        <label>
                            Minimum CGPA

                            <input
                                type="number"
                                name="minCgpa"
                                min="0"
                                max="10"
                                step="0.01"
                                value={data.minCgpa}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label>
                            Maximum Backlogs

                            <input
                                type="number"
                                name="maxBacklogs"
                                min="0"
                                max="100"
                                value={data.maxBacklogs}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label>
                            Graduation Years

                            <input
                                name="graduationYears"
                                placeholder="2027, 2028"
                                value={data.graduationYears}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label>
                            Application Deadline

                            <input
                                type="date"
                                name="deadline"
                                min={getToday()}
                                value={data.deadline}
                                onChange={updateField}
                                required
                            />
                        </label>

                    </div>

                    {error && (
                        <p className="error" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="primary-button"
                        >
                            {submitting
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Publish Job"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>

                    </div>

                </fieldset>

            </form>

        </article>
    );
}
