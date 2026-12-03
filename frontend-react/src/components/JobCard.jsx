import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";

import {
    checkEligibility,
    getEligibilityReasons,
    isJobOpen
} from "../utils/eligibility";

export default function JobCard({ job }) {

    const { user } = useAuth();

    const {
        applications,
        savedJobs,
        applyForJob,
        toggleSavedJob
    } = usePlacement();

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    const isStudent = user?.role === "STUDENT";

    const eligible = isStudent
        ? checkEligibility(user, job).isEligible
        : false;

    const alreadyApplied = applications.some(item =>
        item.studentId === user?.id &&
        item.jobId === job.id
    );

    const saved = savedJobs.some(item =>
        item.studentId === user?.id &&
        item.jobId === job.id
    );

    function handleApply() {

        if (!window.confirm("Submit this application?")) {
            return;
        }

        const result = applyForJob(job.id);

        setMessage(result.success
            ? "Application submitted successfully."
            : result.message
        );

        setSuccess(result.success);
    }

    function handleSave() {

        const result = toggleSavedJob(job.id);

        setMessage(result.success
            ? saved ? "Job removed from saved list." : "Job saved."
            : result.message
        );

        setSuccess(result.success);
    }

    return (
        <article className="job-card">

            <div className="job-card-header">

                <div className="company-avatar">
                    {job.company.charAt(0)}
                </div>

                <span className="job-type">
                    {job.type.replaceAll("_", " ")}
                </span>

            </div>

            <h3>{job.title}</h3>
            <p className="company-name">{job.company}</p>
            <p className="job-description">{job.description}</p>

            <div className="job-information">

                <div>
                    <span>Location</span>
                    <strong>{job.location}</strong>
                </div>

                <div>
                    <span>Salary</span>
                    <strong>{job.salary}</strong>
                </div>

                <div>
                    <span>Minimum CGPA</span>
                    <strong>{job.minCgpa}</strong>
                </div>

                <div>
                    <span>Vacancies</span>
                    <strong>{job.vacancies}</strong>
                </div>

            </div>

            <div className="skills">
                {job.skills.map(skill => (
                    <span key={skill}>{skill}</span>
                ))}
            </div>

            <p>Branches: {job.branches.join(", ")}</p>
            <p>Deadline: {job.deadline}</p>

            {isStudent && (
                <>
                    <p className={eligible
                        ? "status success"
                        : "status danger"
                    }>
                        {eligible ? "Eligible" : "Not Eligible"}
                    </p>

                    {!eligible && (
                        <p className="error">
                            {getEligibilityReasons(user, job).join(", ")}
                        </p>
                    )}

                    <div className="form-actions">

                        <button
                            className="primary-button"
                            disabled={
                                !eligible ||
                                alreadyApplied ||
                                !isJobOpen(job)
                            }
                            onClick={handleApply}
                        >
                            {alreadyApplied
                                ? "Already Applied"
                                : "Apply Now"}
                        </button>

                        <button
                            className="secondary-button"
                            onClick={handleSave}
                        >
                            {saved ? "Unsave Job" : "Save Job"}
                        </button>

                    </div>
                </>
            )}

            {!user && (
                <Link to="/login" className="primary-button">
                    Login to Apply
                </Link>
            )}

            {message && (
                <p
                    role="status"
                    className={success ? "success" : "error"}
                >
                    {message}
                </p>
            )}

        </article>
    );
}
