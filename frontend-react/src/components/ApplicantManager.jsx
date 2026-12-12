import RoundManager from "./RoundManager";
import { useEffect, useState, useRef } from "react";

import Loading from "./Loading";

import {
    fetchJobApplicants,
    updateApplicantStatus
} from "../services/applicantApi";

import { getApiError } from "../services/http";

const statuses = [
    "PENDING",
    "SHORTLISTED",
    "INTERVIEW",
    "SELECTED",
    "REJECTED",
    "WITHDRAWN"
];

const transitions = {
    PENDING: ["SHORTLISTED", "REJECTED"],
    SHORTLISTED: ["INTERVIEW", "REJECTED"],
    INTERVIEW: ["SELECTED", "REJECTED"],
    SELECTED: [],
    REJECTED: [],
    WITHDRAWN: []
};

const actionLabels = {
    SHORTLISTED: "Shortlist",
    INTERVIEW: "Move to Interview",
    SELECTED: "Select Candidate",
    REJECTED: "Reject"
};

const statusColors = {
    PENDING: "#eab308",
    SHORTLISTED: "#38bdf8",
    INTERVIEW: "#a78bfa",
    SELECTED: "#22c55e",
    REJECTED: "#ef4444",
    WITHDRAWN: "#a1a1aa"
};

export default function ApplicantManager({
    job,
    onClose,
    onUpdated
}) {

    const [applicants, setApplicants] = useState([]);

    const [showRounds, setShowRounds] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [branchFilter, setBranchFilter] = useState("");

    const [expandedId, setExpandedId] = useState(null);
    const [busyId, setBusyId] = useState(null);
    const [version, setVersion] = useState(0);

    const actionLock = useRef(false);

    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        async function loadApplicants() {

            setLoading(true);
            setError("");

            try {

                const data = await fetchJobApplicants(
                    job.id,
                    controller.signal
                );

                if (active) {
                    setApplicants(data);
                }

            } catch (err) {

                if (!active || controller.signal.aborted) {
                    return;
                }

                setError(
                    err.response || err.request
                        ? getApiError(err)
                        : err.message
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadApplicants();

        return () => {
            active = false;
            controller.abort();
        };

    }, [job.id, version]);

    async function handleStatusChange(
        applicant,
        nextStatus
    ) {

        if (actionLock.current) return;

        const allowed =
            transitions[applicant.status] || [];

        if (!allowed.includes(nextStatus)) {
            return;
        }

        const name =
            applicant.student?.user?.fullName ||
            "this candidate";

        const confirmed = window.confirm(
            `${actionLabels[nextStatus]}: ${name}?`
        );

        if (!confirmed) return;

        const applicationId =
            applicant.applicationId ?? applicant.id;

        actionLock.current = true;

        setBusyId(applicationId);
        setMessage(null);

        try {

            const response =
                await updateApplicantStatus(
                    applicationId,
                    nextStatus
                );

            if (response.success !== true) {

                throw new Error(
                    response.message ||
                    "Unable to update application."
                );
            }

            setApplicants(previous =>
                previous.map(item =>
                    (item.applicationId ?? item.id)
                        === applicationId
                        ? {
                            ...item,
                            status: nextStatus
                        }
                        : item
                )
            );

            setMessage({
                success: true,
                text: `Application updated to ${nextStatus}.`
            });

            setVersion(previous => previous + 1);

            onUpdated?.();

        } catch (err) {

            setMessage({
                success: false,
                text: err.response || err.request
                    ? getApiError(err)
                    : err.message
            });

            if (err.response?.status === 409) {
                setVersion(previous => previous + 1);
            }

        } finally {

            actionLock.current = false;
            setBusyId(null);
        }
    }

    const branchOptions = [...new Set(
        applicants
            .map(item => item.student?.branch)
            .filter(Boolean)
    )].sort();

    const filteredApplicants = applicants.filter(item => {

        const student = item.student || {};

        const query = search.trim().toLowerCase();

        const searchable = [
            student.user?.fullName,
            student.user?.email,
            student.rollNumber,
            student.branch
        ].join(" ").toLowerCase();

        return (
            searchable.includes(query) &&
            (!statusFilter || item.status === statusFilter) &&
            (!branchFilter || student.branch === branchFilter)
        );
    });

    return (

        <section className="card">

            <h2>Applicants - {job.title}</h2>

            <button
                className="primary-button"
                disabled={busyId !== null}
                onClick={() => {
                    setShowRounds(previous => !previous);
                    setVersion(previous => previous + 1);
                }}
            >
                {showRounds
                    ? "Hide Recruitment Rounds"
                    : "Manage Recruitment Rounds"}
            </button>

            {showRounds && (
                <RoundManager
                    job={job}
                    onClose={() => {
                        setShowRounds(false);
                        setVersion(previous => previous + 1);
                    }}
                />
            )}

            <div className="form-actions">

                <button
                    className="secondary-button"
                    disabled={busyId !== null}
                    onClick={onClose}
                >
                    Back to Manage Jobs
                </button>

                <button
                    className="secondary-button"
                    disabled={busyId !== null || loading}
                    onClick={() =>
                        setVersion(previous => previous + 1)
                    }
                >
                    Refresh Applicants
                </button>

            </div>

            {message && (

                <p
                    role="status"
                    style={{
                        color: message.success
                            ? "#22c55e"
                            : "#ef4444"
                    }}
                >
                    {message.text}
                </p>

            )}

            {loading ? (

                <Loading message="Loading applicants..." />

            ) : error ? (

                <div>

                    <p className="error" role="alert">
                        {error}
                    </p>

                    <button
                        className="secondary-button"
                        onClick={() =>
                            setVersion(previous => previous + 1)
                        }
                    >
                        Try Again
                    </button>

                </div>

            ) : (

                <>

                    <div className="stats-grid">

                        {[
                            ["Total Applicants", applicants.length],
                            ...statuses.map(status => [
                                status,
                                applicants.filter(
                                    item => item.status === status
                                ).length
                            ])
                        ].map(([label, count]) => (

                            <article
                                className="card stat-card"
                                key={label}
                            >

                                <h3>{label}</h3>
                                <strong>{count}</strong>

                            </article>

                        ))}

                    </div>

                    <div className="card filters">

                        <input
                            placeholder="Search name, email or roll number"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                        <select
                            value={statusFilter}
                            onChange={event =>
                                setStatusFilter(event.target.value)
                            }
                        >

                            <option value="">All Statuses</option>

                            {statuses.map(status => (

                                <option
                                    key={status}
                                    value={status}
                                >
                                    {status}
                                </option>

                            ))}

                        </select>

                        <select
                            value={branchFilter}
                            onChange={event =>
                                setBranchFilter(event.target.value)
                            }
                        >

                            <option value="">All Branches</option>

                            {branchOptions.map(branch => (

                                <option
                                    key={branch}
                                    value={branch}
                                >
                                    {branch}
                                </option>

                            ))}

                        </select>

                        <button
                            className="secondary-button"
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("");
                                setBranchFilter("");
                            }}
                        >
                            Reset Filters
                        </button>

                    </div>

                    <p>
                        {filteredApplicants.length} applicants found
                    </p>

                    <div className="jobs-grid">

                        {filteredApplicants.map(item => {

                            const student = item.student || {};

                            const account = student.user || {};

                            const id =
                                item.applicationId ?? item.id;

                            const expanded =
                                expandedId === id;

                            const actions =
                                transitions[item.status] || [];

                            return (

                                <article
                                    className="card job-card"
                                    key={id}
                                >

                                    <h2>
                                        {account.fullName || "Student"}
                                    </h2>

                                    <p>{account.email}</p>

                                    <p>
                                        <strong>Roll Number:</strong>{" "}
                                        {student.rollNumber}
                                    </p>

                                    <p>
                                        <strong>Branch:</strong>{" "}
                                        {student.branch}
                                    </p>

                                    <p>
                                        <strong>CGPA:</strong>{" "}
                                        {student.cgpa}
                                    </p>

                                    <p>
                                        <strong>Graduation:</strong>{" "}
                                        {student.graduationYear}
                                    </p>

                                    <p>
                                        <strong>Backlogs:</strong>{" "}
                                        {student.backlogs}
                                    </p>

                                    <p>
                                        <strong>Applied:</strong>{" "}
                                        {new Date(
                                            item.appliedDate
                                        ).toLocaleDateString("en-IN")}
                                    </p>

                                    <p style={{
                                        color: statusColors[item.status],
                                        fontWeight: 600
                                    }}>
                                        {item.status}
                                    </p>

                                    <button
                                        className="secondary-button"
                                        onClick={() =>
                                            setExpandedId(
                                                expanded ? null : id
                                            )
                                        }
                                    >
                                        {expanded
                                            ? "Hide Profile"
                                            : "View Profile"}
                                    </button>

                                    {expanded && (

                                        <div style={{
                                            marginTop: "15px"
                                        }}>

                                            <p>
                                                <strong>College:</strong>{" "}
                                                {student.college}
                                            </p>

                                            <p>
                                                <strong>Phone:</strong>{" "}
                                                {account.phone || "Not provided"}
                                            </p>

                                            <p>
                                                <strong>Skills:</strong>{" "}
                                                {Array.isArray(student.skills)
                                                    ? student.skills.join(", ")
                                                    : "Not provided"}
                                            </p>

                                            <p>
                                                <strong>GitHub:</strong>{" "}
                                                {student.github || "Not provided"}
                                            </p>

                                            <p>
                                                <strong>LinkedIn:</strong>{" "}
                                                {student.linkedin || "Not provided"}
                                            </p>

                                            <p>
                                                <strong>Resume:</strong>{" "}
                                                {student.resumeUrl
                                                    ? "Uploaded"
                                                    : "Not uploaded"}
                                            </p>

                                        </div>

                                    )}

                                    <div className="form-actions">

                                        {actions.map(status => (

                                            <button
                                                key={status}
                                                type="button"
                                                className={
                                                    status === "REJECTED"
                                                        ? "secondary-button"
                                                        : "primary-button"
                                                }
                                                disabled={busyId !== null}
                                                onClick={() =>
                                                    handleStatusChange(
                                                        item,
                                                        status
                                                    )
                                                }
                                            >
                                                {busyId === id
                                                    ? "Updating..."
                                                    : actionLabels[status]}
                                            </button>

                                        ))}

                                    </div>

                                    {!actions.length && (
                                        <small>
                                            Final application status
                                        </small>
                                    )}

                                </article>

                            );
                        })}

                    </div>

                    {!filteredApplicants.length && (

                        <article className="card">

                            <h3>No applicants found</h3>

                            <p>
                                No applications match your filters.
                            </p>

                        </article>

                    )}

                </>

            )}

        </section>
    );
}

