import { useEffect, useState, useRef } from "react";

import { useAuth } from "../context/AuthContext";

import DriveForm from "../components/DriveForm";

import {
    fetchDrives,
    fetchDrive,
    updateDriveStatus,
    fetchCompanyJobs,
    attachJob,
    detachJob
} from "../services/driveApi";

import { getApiError } from "../services/http";

function formatDate(value) {

    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function companyName(drive) {

    return typeof drive.company === "string"

        ? drive.company

        : drive.company?.name ||
          drive.companyName ||
          `Company #${drive.companyId}`;
}

function registrationStatus(drive) {

    if (drive.status !== "UPCOMING") {
        return "Registration Closed";
    }

    const now = Date.now();

    if (now < new Date(drive.registrationStart).getTime()) {
        return "Registration Not Started";
    }

    if (now > new Date(drive.registrationEnd).getTime()) {
        return "Registration Closed";
    }

    return "Registration Open";
}

function DriveJobs({
    drive,
    isAdmin,
    onRefresh
}) {

    const [jobs, setJobs] = useState([]);

    const [availableJobs, setAvailableJobs] = useState([]);

    const [selectedJob, setSelectedJob] = useState("");

    const [loading, setLoading] = useState(true);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const [version, setVersion] = useState(0);

    const lock = useRef(false);

    const canManage =
        isAdmin && drive.status === "UPCOMING";

    useEffect(() => {

        let active = true;

        async function load() {

            setLoading(true);
            setError("");

            try {

                const details = await fetchDrive(drive.id);

                if (!active) return;

                setJobs(details.jobs || []);

                if (canManage) {

                    const companyJobs =
                        await fetchCompanyJobs(drive.companyId);

                    if (!active) return;

                    setAvailableJobs(

                        companyJobs.filter(job =>

                            job.status === "ACTIVE" &&

                            !job.placementDriveId &&

                            !details.jobs?.some(
                                item => item.id === job.id
                            )
                        )
                    );
                }

            } catch (err) {

                if (active) setError(getApiError(err));

            } finally {

                if (active) setLoading(false);
            }
        }

        load();

        return () => {
            active = false;
        };

    }, [drive.id, drive.companyId, canManage, version]);

    async function changeJob(action, jobId) {

        if (lock.current) return;

        if (!window.confirm(
            `${action === "attach" ? "Attach" : "Detach"} job #${jobId}?`
        )) return;

        lock.current = true;
        setBusy(true);
        setError("");
        setMessage("");

        try {

            const response = action === "attach"

                ? await attachJob(drive.id, Number(jobId))

                : await detachJob(drive.id, Number(jobId));

            if (response.success !== true) {

                throw new Error(
                    response.message || "Operation failed."
                );
            }

            setMessage(
                action === "attach"
                    ? "Job attached successfully."
                    : "Job detached successfully."
            );

            setSelectedJob("");

            setVersion(previous => previous + 1);

            onRefresh();

        } catch (err) {

            setError(getApiError(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    return (

        <section style={{ marginTop: "20px" }}>

            <h3>Associated Jobs</h3>

            {loading && <p>Loading jobs...</p>}

            {error && (
                <p className="error">{error}</p>
            )}

            {message && (
                <p style={{ color: "#22c55e" }}>
                    {message}
                </p>
            )}

            {!loading && !jobs.length && (
                <p>No jobs attached to this drive.</p>
            )}

            {jobs.map(job => (

                <article
                    key={job.id}
                    className="card"
                    style={{ marginBottom: "12px" }}
                >

                    <h3>{job.title}</h3>

                    <p>
                        Job #{job.id} | {job.type} | {job.status}
                    </p>

                    <p>Vacancies: {job.vacancies}</p>

                    <p>
                        Deadline: {
                            String(job.deadline || "").slice(0, 10)
                        }
                    </p>

                    {canManage && (

                        <button
                            className="secondary-button"
                            disabled={busy || loading}
                            onClick={() =>
                                changeJob("detach", job.id)
                            }
                        >
                            Detach Job
                        </button>

                    )}

                </article>

            ))}

            {canManage && (

                <div className="form-actions">

                    <select
                        value={selectedJob}
                        disabled={busy || loading}
                        onChange={event =>
                            setSelectedJob(event.target.value)
                        }
                    >

                        <option value="">
                            Select Available Job
                        </option>

                        {availableJobs.map(job => (

                            <option
                                key={job.id}
                                value={job.id}
                            >
                                #{job.id} - {job.title}
                            </option>

                        ))}

                    </select>

                    <button
                        className="primary-button"
                        disabled={
                            !selectedJob || busy || loading
                        }
                        onClick={() =>
                            changeJob("attach", selectedJob)
                        }
                    >
                        Attach Job
                    </button>

                </div>

            )}

        </section>

    );
}

export default function PlacementDrives() {

    const { user } = useAuth();

    const isAdmin = user?.role === "ADMIN";

    const [drives, setDrives] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const [status, setStatus] = useState("");

    const [search, setSearch] = useState("");

    const [query, setQuery] = useState("");

    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState(null);

    const [version, setVersion] = useState(0);

    const [form, setForm] = useState(null);

    const [expanded, setExpanded] = useState(null);

    const [busy, setBusy] = useState(false);

    const lock = useRef(false);

    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        async function load() {

            setLoading(true);
            setError("");

            try {

                const params = {
                    page,
                    limit: 20
                };

                if (status) params.status = status;

                if (query) params.search = query;

                const response = await fetchDrives(
                    params,
                    controller.signal
                );

                if (!active) return;

                if (!Array.isArray(response.data)) {

                    throw new Error(
                        "Invalid placement drive response."
                    );
                }

                setDrives(response.data);

                setPagination(
                    response.pagination || null
                );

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

                if (active) setLoading(false);
            }
        }

        load();

        return () => {

            active = false;

            controller.abort();
        };

    }, [page, status, query, version]);

    function refresh() {

        setVersion(previous => previous + 1);
    }

    async function changeStatus(drive, nextStatus) {

        if (lock.current) return;

        if (!window.confirm(
            `Change "${drive.title}" to ${nextStatus}?`
        )) return;

        lock.current = true;
        setBusy(true);
        setError("");
        setMessage("");

        try {

            const response = await updateDriveStatus(
                drive.id,
                nextStatus
            );

            if (response.success !== true) {

                throw new Error(
                    response.message || "Unable to update status."
                );
            }

            setMessage("Drive status updated successfully.");

            refresh();

        } catch (err) {

            setError(getApiError(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    const statuses = user?.role === "STUDENT"

        ? ["UPCOMING", "ONGOING"]

        : [
            "UPCOMING",
            "ONGOING",
            "COMPLETED",
            "CANCELLED"
        ];

    return (

        <section className="section">

            <h1>Placement Drives</h1>

            <p>

                {isAdmin

                    ? "Manage campus recruitment drives."

                    : user?.role === "RECRUITER"

                        ? "View your company's placement drives."

                        : "Explore upcoming campus placement opportunities."
                }

            </p>

            <div className="form-actions">

                {isAdmin && (

                    <button
                        className="primary-button"
                        disabled={busy || Boolean(form)}
                        onClick={() =>
                            setForm({ drive: null })
                        }
                    >
                        + Create Drive
                    </button>

                )}

                <button
                    className="secondary-button"
                    disabled={busy || Boolean(form)}
                    onClick={refresh}
                >
                    Refresh Drives
                </button>

            </div>

            {message && (

                <p style={{ color: "#22c55e" }}>
                    {message}
                </p>

            )}

            {error && (

                <p className="error" role="alert">
                    {error}
                </p>

            )}

            {form && (

                <DriveForm
                    key={form.drive?.id ?? "new"}
                    drive={form.drive}
                    onCancel={() => setForm(null)}
                    onSuccess={text => {

                        setMessage(text);

                        setForm(null);

                        refresh();
                    }}
                />

            )}

            <form
                className="filters"
                onSubmit={event => {

                    event.preventDefault();

                    setPage(1);

                    setQuery(search.trim());
                }}
            >

                <input
                    placeholder="Search placement drives"
                    value={search}
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />

                <button
                    className="secondary-button"
                    type="submit"
                >
                    Search
                </button>

                <select
                    value={status}
                    onChange={event => {

                        setStatus(event.target.value);

                        setPage(1);
                    }}
                >

                    <option value="">All Statuses</option>

                    {statuses.map(item => (

                        <option key={item} value={item}>
                            {item}
                        </option>

                    ))}

                </select>

            </form>

            {loading && <p>Loading placement drives...</p>}

            {!loading && !error && !drives.length && (
                <p>No placement drives found.</p>
            )}

            {!loading && drives.map(drive => (

                <article
                    className="card"
                    key={drive.id}
                    style={{ marginBottom: "20px" }}
                >

                    <h2>{drive.title}</h2>

                    <h3>{companyName(drive)}</h3>

                    <p>
                        <strong>Status:</strong> {drive.status}
                    </p>

                    <p style={{
                        color:
                            registrationStatus(drive) ===
                            "Registration Open"
                                ? "#22c55e"
                                : "#a1a1aa"
                    }}>
                        {registrationStatus(drive)}
                    </p>

                    <p>{drive.description}</p>

                    <div className="form-grid">

                        <p>
                            <strong>Venue:</strong> {drive.venue}
                        </p>

                        <p>
                            <strong>Drive Date:</strong>{" "}
                            {formatDate(drive.driveDate)} IST
                        </p>

                        <p>
                            <strong>Registration Start:</strong>{" "}
                            {formatDate(drive.registrationStart)} IST
                        </p>

                        <p>
                            <strong>Registration End:</strong>{" "}
                            {formatDate(drive.registrationEnd)} IST
                        </p>

                    </div>

                    {drive.instructions && (

                        <div>

                            <h3>Instructions</h3>

                            <p style={{ whiteSpace: "pre-wrap" }}>
                                {drive.instructions}
                            </p>

                        </div>

                    )}

                    <div className="form-actions">

                        <button
                            className="secondary-button"
                            onClick={() =>

                                setExpanded(previous =>

                                    previous === drive.id

                                        ? null

                                        : drive.id
                                )
                            }
                        >
                            {expanded === drive.id
                                ? "Hide Jobs"
                                : "View Jobs"}
                        </button>

                        {isAdmin && drive.status === "UPCOMING" && (

                            <>

                                <button
                                    className="secondary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() =>
                                        setForm({ drive })
                                    }
                                >
                                    Edit Drive
                                </button>

                                <button
                                    className="primary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() =>
                                        changeStatus(drive, "ONGOING")
                                    }
                                >
                                    Start Drive
                                </button>

                            </>

                        )}

                        {isAdmin && drive.status === "ONGOING" && (

                            <button
                                className="primary-button"
                                disabled={busy || Boolean(form)}
                                onClick={() =>
                                    changeStatus(drive, "COMPLETED")
                                }
                            >
                                Complete Drive
                            </button>

                        )}

                        {isAdmin &&
                            ["UPCOMING", "ONGOING"].includes(
                                drive.status
                            ) && (

                            <button
                                className="secondary-button"
                                disabled={busy || Boolean(form)}
                                onClick={() =>
                                    changeStatus(drive, "CANCELLED")
                                }
                            >
                                Cancel Drive
                            </button>

                        )}

                    </div>

                    {expanded === drive.id && (

                        <DriveJobs
                            drive={drive}
                            isAdmin={isAdmin}
                            onRefresh={refresh}
                        />

                    )}

                </article>

            ))}

            {pagination && (

                <div className="form-actions">

                    <button
                        className="secondary-button"
                        disabled={page <= 1 || loading}
                        onClick={() =>
                            setPage(previous => previous - 1)
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {
                            pagination.totalPages || 1
                        }
                    </span>

                    <button
                        className="secondary-button"
                        disabled={
                            loading ||
                            page >= (pagination.totalPages || 1)
                        }
                        onClick={() =>
                            setPage(previous => previous + 1)
                        }
                    >
                        Next
                    </button>

                </div>

            )}

        </section>

    );
}
