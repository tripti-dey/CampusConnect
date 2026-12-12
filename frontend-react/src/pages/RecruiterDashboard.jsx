import ApplicantManager from "../components/ApplicantManager";
import { useEffect, useState, useRef } from "react";

import { useAuth } from "../context/AuthContext";

import Loading from "../components/Loading";

import RecruiterJobForm
    from "../components/RecruiterJobForm";

import {
    fetchRecruiterDashboard,
    fetchRecruiterJobs,
    updateJobStatus
} from "../services/recruiterApi";

import { getApiError } from "../services/http";

export default function RecruiterDashboard() {

    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [jobs, setJobs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [editingJob, setEditingJob] = useState(null);

    const [selectedApplicantJob, setSelectedApplicantJob] =
        useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [busy, setBusy] = useState(false);
    const [version, setVersion] = useState(0);

    const actionLock = useRef(false);

    useEffect(() => {

        if (user?.role !== "RECRUITER") return;

        const controller = new AbortController();

        let active = true;

        async function loadDashboard() {

            setLoading(true);
            setError("");

            try {

                const [dashboardData, jobsData] =
                    await Promise.all([

                        fetchRecruiterDashboard(
                            controller.signal
                        ),

                        fetchRecruiterJobs(
                            controller.signal
                        )

                    ]);

                if (!active) return;

                setDashboard(dashboardData);
                setJobs(jobsData);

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

        loadDashboard();

        return () => {
            active = false;
            controller.abort();
        };

    }, [user?.id, user?.role, version]);

    function openCreateForm() {

        setEditingJob(null);
        setShowForm(true);
        setMessage(null);
    }

    function openEditForm(job) {

        setEditingJob(job);
        setShowForm(true);
        setMessage(null);
    }

    function closeForm() {

        setShowForm(false);
        setEditingJob(null);
    }

    function handleFormSuccess(text) {

        closeForm();

        setMessage({
            success: true,
            text
        });

        setVersion(previous => previous + 1);
    }

    async function handleStatusChange(job) {

        if (actionLock.current) return;

        const nextStatus = job.status === "ACTIVE"
            ? "CLOSED"
            : "ACTIVE";

        const confirmed = window.confirm(
            nextStatus === "CLOSED"
                ? `Close applications for ${job.title}?`
                : `Reopen applications for ${job.title}?`
        );

        if (!confirmed) return;

        actionLock.current = true;
        setBusy(true);
        setMessage(null);

        try {

            const response = await updateJobStatus(
                job.id,
                nextStatus
            );

            if (response.success !== true) {
                throw new Error(
                    response.message || "Status update failed."
                );
            }

            setMessage({
                success: true,
                text: nextStatus === "CLOSED"
                    ? "Job closed successfully."
                    : "Job reopened successfully."
            });

            setVersion(previous => previous + 1);

        } catch (err) {

            setMessage({
                success: false,
                text: err.response || err.request
                    ? getApiError(err)
                    : err.message
            });

        } finally {

            actionLock.current = false;
            setBusy(false);
        }
    }

    if (loading) {

        return (
            <Loading message="Loading recruiter dashboard..." />
        );
    }

    if (error) {

        return (
            <section className="section">

                <h1>Recruiter Dashboard</h1>

            <div className="form-actions">

                <a
                    href="#/placement-drives"
                    className="primary-button"
                >
                    Placement Drives
                </a>

            </div>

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

            </section>
        );
    }

    if (!dashboard) {

        return <p>Dashboard information unavailable.</p>;
    }

    const stats = [
        ["Total Jobs", dashboard.totalJobs],
        ["Active Jobs", dashboard.activeJobs],
        ["Closed Jobs", dashboard.closedJobs],
        ["Expired Jobs", dashboard.expiredJobs],
        ["Available Jobs", dashboard.availableJobs],
        ["Total Applications", dashboard.totalApplications],
        ["Pending", dashboard.pending],
        ["Shortlisted", dashboard.shortlisted],
        ["Interviews", dashboard.interviews],
        ["Selected", dashboard.selected],
        ["Rejected", dashboard.rejected],
        ["Withdrawn", dashboard.withdrawn]
    ];

    const filteredJobs = jobs.filter(job => {

        const query = search.trim().toLowerCase();

        return (
            [job.title, job.location]
                .join(" ")
                .toLowerCase()
                .includes(query) &&
            (!statusFilter || job.status === statusFilter)
        );
    });

    return (

        <section className="section">

            <h1>Recruiter Dashboard</h1>

            <p>Welcome, {user?.fullName}</p>

            <article className="card">

                <h2>Company Information</h2>

                <div className="profile-grid">

                    {[
                        ["Company", user?.companyName],
                        ["Recruiter", user?.fullName],
                        ["Designation", user?.designation],
                        ["Email", user?.email],
                        ["Industry", user?.industry],
                        ["Location", user?.companyLocation],
                        ["Account Status", user?.accountStatus]
                    ].map(([label, value]) => (

                        <div key={label}>

                            <strong>{label}</strong>

                            <p>{value ?? "Not provided"}</p>

                        </div>

                    ))}

                </div>

            </article>

            <div className="stats-grid">

                {stats
                    .filter(([, value]) =>
                        typeof value === "number"
                    )
                    .map(([label, value]) => (

                        <article
                            className="card stat-card"
                            key={label}
                        >

                            <h3>{label}</h3>

                            <strong>{value}</strong>

                        </article>

                    ))}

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

            <div className="form-actions">

                <button
                    className="primary-button"
                    disabled={busy || showForm || Boolean(selectedApplicantJob)}
                    onClick={openCreateForm}
                >
                    + Post New Job
                </button>

                <button
                    className="secondary-button"
                    disabled={busy || showForm || Boolean(selectedApplicantJob)}
                    onClick={() =>
                        setVersion(previous => previous + 1)
                    }
                >
                    Refresh Dashboard
                </button>

            </div>

            {showForm && (

                <RecruiterJobForm
                    key={editingJob?.id ?? "new"}
                    job={editingJob}
                    onSuccess={handleFormSuccess}
                    onCancel={closeForm}
                />

            )}

            {selectedApplicantJob && (

                <ApplicantManager
                    key={selectedApplicantJob.id}
                    job={selectedApplicantJob}
                    onClose={() => {
                        setSelectedApplicantJob(null);
                        setVersion(previous => previous + 1);
                    }}
                    onUpdated={() => {}}
                />

            )}

            <h2>Manage Jobs</h2>

            <div className="card filters">

                <input
                    placeholder="Search job title or location"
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
                    <option value="ACTIVE">Active</option>
                    <option value="CLOSED">Closed</option>
                    <option value="EXPIRED">Expired</option>

                </select>

            </div>

            <p>{filteredJobs.length} jobs found</p>

            <div className="jobs-grid">

                {filteredJobs.map(job => (

                    <article
                        className="card job-card"
                        key={job.id}
                    >

                        <h2>{job.title}</h2>

                        <p>{job.location}</p>

                        <p>
                            {job.type.replaceAll("_", " ")}
                        </p>

                        <p>
                            <strong>Status:</strong>{" "}

                            <span style={{
                                color: job.status === "ACTIVE"
                                    ? "#22c55e"
                                    : "#ef4444"
                            }}>
                                {job.status}
                            </span>

                        </p>

                        <p>
                            <strong>Salary:</strong>{" "}
                            {job.salary}
                        </p>

                        <p>
                            <strong>Vacancies:</strong>{" "}
                            {job.vacancies}
                        </p>

                        <p>
                            <strong>Applications:</strong>{" "}
                            {job._count?.applications ?? "-"}
                        </p>

                        <p>
                            <strong>Minimum CGPA:</strong>{" "}
                            {job.minCgpa}
                        </p>

                        <p>
                            <strong>Branches:</strong>{" "}
                            {job.branches.join(", ")}
                        </p>

                        <p>
                            <strong>Graduation Years:</strong>{" "}
                            {job.graduationYears.join(", ")}
                        </p>

                        <p>
                            <strong>Maximum Backlogs:</strong>{" "}
                            {job.maxBacklogs}
                        </p>

                        <p>
                            <strong>Deadline:</strong>{" "}
                            {job.deadline}
                        </p>

                        <p>
                            <strong>Availability:</strong>{" "}
                            {job.isOpen
                                ? "Accepting applications"
                                : "Not accepting applications"}
                        </p>

                        <div className="form-actions">

                            <button
                                className="secondary-button"
                                disabled={busy || showForm || Boolean(selectedApplicantJob)}
                                onClick={() => openEditForm(job)}
                            >
                                Edit Job
                            </button>

                            <button
                                className="primary-button"
                                disabled={busy || showForm || Boolean(selectedApplicantJob)}
                                onClick={() =>
                                    handleStatusChange(job)
                                }
                            >
                                {job.status === "ACTIVE"
                                    ? "Close Job"
                                    : "Reopen Job"}
                            </button>

                            <button
                                className="primary-button"
                                disabled={busy || showForm || Boolean(selectedApplicantJob)}
                                onClick={() => {
                                    setSelectedApplicantJob(job);
                                    setMessage(null);
                                }}
                            >
                                View Applicants ({job._count?.applications ?? 0})
                            </button>

                        </div>

                    </article>

                ))}

            </div>

            {!filteredJobs.length && (

                <article className="card">

                    <h3>No jobs found</h3>

                    <p>
                        Publish a new job or change your filters.
                    </p>

                </article>

            )}

        </section>
    );
}
