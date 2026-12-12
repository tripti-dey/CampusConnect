import { useState } from "react";
import { Link } from "react-router-dom";

import {
    useStudentActivity
} from "../context/StudentActivityContext";

export default function LiveJobCard({
    job,
    user,
    isEligible
}) {

    const [expanded, setExpanded] = useState(false);
    const [message, setMessage] = useState(null);

    const {
        applications,
        savedJobs,
        loading,
        error,
        busy,
        refresh,
        apply,
        toggleSaved
    } = useStudentActivity();

    const companyName =
        typeof job.company === "string"
            ? job.company
            : job.company?.name || "Company";

    const isStudent = user?.role === "STUDENT";

    const application = applications.find(
        item => item.jobId === job.id
    );

    const isSaved = savedJobs.some(
        item => item.jobId === job.id
    );

    const isOpen = job.isOpen === true;

    async function handleApply() {

        if (!isEligible || application || !isOpen) {
            return;
        }

        setMessage(null);

        const result = await apply(job.id);

        setMessage(result);
    }

    async function handleSave() {

        setMessage(null);

        const result = await toggleSaved(job.id);

        setMessage(result);
    }

    return (

        <article className="card job-card">

            <h2>{job.title}</h2>

            <h3>{companyName}</h3>

            <p>{job.location}</p>

            <p>
                {job.type.replaceAll("_", " ")}
            </p>

            <p>
                <strong>Salary:</strong> {job.salary}
            </p>

            <p>
                <strong>Vacancies:</strong> {job.vacancies}
            </p>

            <p>
                <strong>Minimum CGPA:</strong> {job.minCgpa}
            </p>

            <p>
                <strong>Branches:</strong>{" "}
                {job.branches.join(", ")}
            </p>

            <p>
                <strong>Deadline:</strong> {job.deadline}
            </p>

            {!isOpen && (
                <p className="error">
                    Applications Closed
                </p>
            )}

            {isStudent && isOpen && (
                <p style={{
                    color: isEligible ? "#22c55e" : "#ef4444",
                    fontWeight: 600
                }}>
                    {isEligible
                        ? "Eligible"
                        : "Not Eligible"}
                </p>
            )}

            {application && (
                <p>
                    <strong>Application Status:</strong>{" "}
                    {application.status}
                </p>
            )}

            <button
                type="button"
                className="secondary-button"
                onClick={() =>
                    setExpanded(previous => !previous)
                }
            >
                {expanded
                    ? "Hide Details"
                    : "View Details"}
            </button>

            {expanded && (

                <div style={{ marginTop: "15px" }}>

                    <h3>Job Description</h3>

                    <p>{job.description}</p>

                    <h3>Required Skills</h3>

                    <p>{job.skills.join(", ")}</p>

                    <p>
                        <strong>Graduation Years:</strong>{" "}
                        {job.graduationYears.join(", ")}
                    </p>

                    <p>
                        <strong>Maximum Backlogs:</strong>{" "}
                        {job.maxBacklogs}
                    </p>

                </div>

            )}

            {!user && (

                <Link
                    to="/login"
                    className="primary-button"
                >
                    Login to Apply
                </Link>

            )}

            {isStudent && (

                <>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="primary-button"
                            disabled={
                                loading ||
                                busy ||
                                Boolean(error) ||
                                Boolean(application) ||
                                !isEligible ||
                                !isOpen
                            }
                            onClick={handleApply}
                        >
                            {application
                                ? application.status === "WITHDRAWN"
                                    ? "Withdrawn"
                                    : "Already Applied"
                                : !isOpen
                                    ? "Closed"
                                    : !isEligible
                                        ? "Not Eligible"
                                        : "Apply Now"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            disabled={
                                loading ||
                                busy ||
                                Boolean(error) ||
                                (!isOpen && !isSaved)
                            }
                            onClick={handleSave}
                        >
                            {isSaved
                                ? "Remove Saved Job"
                                : "Save Job"}
                        </button>

                    </div>

                    {loading && (
                        <small>Checking application details...</small>
                    )}

                    {error && (
                        <div>
                            <p className="error">{error}</p>
                            <button
                                className="secondary-button"
                                onClick={() => refresh()}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {message && (
                        <p
                            role="status"
                            style={{
                                color: message.success
                                    ? "#22c55e"
                                    : "#ef4444"
                            }}
                        >
                            {message.message}
                        </p>
                    )}

                </>

            )}

        </article>
    );
}
