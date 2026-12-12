import AdminRoundOverview from "../components/AdminRoundOverview";
import AdminManagement from "../components/AdminManagement";
import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

import Loading from "../components/Loading";

import {
    fetchAdminDashboard,
    fetchAnnouncements
} from "../services/adminApi";

import { getApiError } from "../services/http";

function StatGroup({ title, items }) {

    return (

        <section style={{ marginBottom: "30px" }}>

            <h2>{title}</h2>

            <div className="stats-grid">

                {items.map(([label, value]) => (

                    <article
                        className="card stat-card"
                        key={label}
                    >

                        <h3>{label}</h3>

                        <strong>
                            {typeof value === "number"
                                ? value.toLocaleString("en-IN")
                                : value ?? "-"}
                        </strong>

                    </article>

                ))}

            </div>

        </section>
    );
}

export default function AdminDashboard() {

    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [announcements, setAnnouncements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [announcementError, setAnnouncementError] =
        useState("");

    const [version, setVersion] = useState(0);

    const [managementOpen, setManagementOpen] = useState(false);

    useEffect(() => {

        if (user?.role !== "ADMIN") return;

        const controller = new AbortController();

        let active = true;

        async function loadDashboard() {

            setLoading(true);
            setError("");
            setAnnouncementError("");

            try {

                const [statsResult, announcementResult] =
                    await Promise.allSettled([

                        fetchAdminDashboard(
                            controller.signal
                        ),

                        fetchAnnouncements(
                            controller.signal
                        )

                    ]);

                if (!active) return;

                if (statsResult.status === "rejected") {
                    throw statsResult.reason;
                }

                setDashboard(statsResult.value);

                if (announcementResult.status === "fulfilled") {

                    setAnnouncements(
                        announcementResult.value
                    );

                } else {

                    setAnnouncements([]);

                    setAnnouncementError(
                        getApiError(announcementResult.reason)
                    );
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

        loadDashboard();

        return () => {
            active = false;
            controller.abort();
        };

    }, [user?.id, user?.role, version]);

    function refreshDashboard() {

        setVersion(previous => previous + 1);
    }

    if (loading) {

        return (
            <Loading message="Loading admin dashboard..." />
        );
    }

    if (error) {

        return (

            <section className="section">

                <h1>Admin Dashboard</h1>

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
                    onClick={refreshDashboard}
                >
                    Try Again
                </button>

            </section>

        );
    }

    if (!dashboard) {

        return <p>Dashboard information unavailable.</p>;
    }

    if (managementOpen) {

        return (
            <section className="section">

                <button
                    className="secondary-button"
                    onClick={() => {
                        setManagementOpen(false);
                        refreshDashboard();
                    }}
                >
                    Back to Dashboard
                </button>

                <AdminManagement />

            </section>
        );
    }

    const studentStats = [
        ["Total Students", dashboard.totalStudents],
        ["Active Students", dashboard.activeStudents],
        ["Inactive Students", dashboard.inactiveStudents]
    ];

    const recruiterStats = [
        ["Total Recruiters", dashboard.totalRecruiters],
        ["Approved Recruiters", dashboard.approvedRecruiters],
        ["Pending Recruiters", dashboard.pendingRecruiters],
        ["Rejected Recruiters", dashboard.rejectedRecruiters],
        ["Suspended Recruiters", dashboard.suspendedRecruiters],
        ["Total Companies", dashboard.totalCompanies]
    ];

    const jobStats = [
        ["Total Jobs", dashboard.totalJobs],
        ["Active Jobs", dashboard.activeJobs],
        ["Closed Jobs", dashboard.closedJobs],
        ["Expired Jobs", dashboard.expiredJobs],
        ["Available Jobs", dashboard.availableJobs]
    ];

    const applicationStats = [
        ["Pending", dashboard.pendingApplications, "#eab308"],
        ["Shortlisted", dashboard.shortlistedApplications, "#38bdf8"],
        ["Interview", dashboard.interviews, "#a78bfa"],
        ["Selected", dashboard.selectedApplications, "#22c55e"],
        ["Rejected", dashboard.rejectedApplications, "#ef4444"],
        ["Withdrawn", dashboard.withdrawnApplications, "#a1a1aa"]
    ];

    const placementRate =
        Number(dashboard.placementRate ?? 0);

    const notPlaced = Math.max(
        0,
        dashboard.totalStudents - dashboard.placedStudents
    );

    const latestAnnouncements = [...announcements]
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);

    return (

        <section className="section">

            <h1>Admin Dashboard</h1>

            <p>
                Welcome, {user?.fullName}
            </p>

            <p>
                Campus placement and recruitment overview.
            </p>

            <div className="form-actions">

                <button
                    className="primary-button"
                    onClick={refreshDashboard}
                >
                    Refresh Dashboard
                </button>

                <button
                    className="primary-button"
                    onClick={() => setManagementOpen(true)}
                >
                    Open Admin Management
                </button>

                <a
                    href="#/placement-drives"
                    className="primary-button"
                >
                    Placement Drives
                </a>

            </div>

            <StatGroup
                title="Placement Overview"
                items={[
                    ["Total Students", dashboard.totalStudents],
                    ["Total Companies", dashboard.totalCompanies],
                    ["Total Jobs", dashboard.totalJobs],
                    ["Total Applications", dashboard.totalApplications],
                    ["Placed Students", dashboard.placedStudents],
                    ["Placement Rate", `${placementRate.toFixed(2)}%`]
                ]}
            />

            <article className="card">

                <h2>Placement Performance</h2>

                <div className="stats-grid">

                    <div className="card stat-card">

                        <h3>Placed Students</h3>

                        <strong style={{ color: "#22c55e" }}>
                            {dashboard.placedStudents}
                        </strong>

                    </div>

                    <div className="card stat-card">

                        <h3>Not Yet Selected</h3>

                        <strong>
                            {notPlaced}
                        </strong>

                    </div>

                    <div className="card stat-card">

                        <h3>Placement Percentage</h3>

                        <strong style={{ color: "#a78bfa" }}>
                            {placementRate.toFixed(2)}%
                        </strong>

                    </div>

                </div>

                <div
                    role="progressbar"
                    aria-label="Placement percentage"
                    aria-valuenow={placementRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{
                        height: "18px",
                        background: "#27272a",
                        borderRadius: "10px",
                        overflow: "hidden",
                        marginTop: "20px"
                    }}
                >

                    <div style={{
                        width: `${Math.min(
                            100,
                            Math.max(0, placementRate)
                        )}%`,
                        height: "100%",
                        background: "#8b5cf6",
                        borderRadius: "10px"
                    }}/>

                </div>

                <p style={{ marginTop: "12px" }}>

                    Percentage of registered students
                    with at least one selected application.

                </p>

            </article>

            <StatGroup
                title="Student Statistics"
                items={studentStats}
            />

            <StatGroup
                title="Recruiter and Company Statistics"
                items={recruiterStats}
            />

            {dashboard.pendingRecruiters > 0 && (

                <article className="card">

                    <h3 style={{ color: "#eab308" }}>
                        Pending Recruiter Approvals
                    </h3>

                    <p>
                        {dashboard.pendingRecruiters} recruiter
                        account(s) awaiting administrative approval.
                    </p>

                </article>

            )}

            <StatGroup
                title="Job Statistics"
                items={jobStats}
            />

            <StatGroup
                title="Application Statistics"
                items={[
                    ["Total Applications", dashboard.totalApplications],
                    ...applicationStats.map(
                        ([label, value]) => [label, value]
                    )
                ]}
            />

            <article className="card">

                <h2>Application Status Distribution</h2>

                {applicationStats.map(([label, count, color]) => {

                    const percentage =
                        dashboard.totalApplications > 0
                            ? ((count ?? 0) /
                                dashboard.totalApplications) * 100
                            : 0;

                    return (

                        <div
                            key={label}
                            style={{ marginBottom: "18px" }}
                        >

                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginBottom: "8px"
                            }}>

                                <strong>{label}</strong>

                                <span>
                                    {count ?? "-"} (
                                    {percentage.toFixed(1)}%)
                                </span>

                            </div>

                            <div style={{
                                height: "12px",
                                background: "#27272a",
                                borderRadius: "8px",
                                overflow: "hidden"
                            }}>

                                <div style={{
                                    width: `${percentage}%`,
                                    height: "100%",
                                    background: color,
                                    borderRadius: "8px"
                                }}/>

                            </div>

                        </div>

                    );
                })}

            </article>

            <article className="card">

                <AdminRoundOverview />

                <h2>Latest Announcements</h2>

                <p>
                    Total announcements: {
                        dashboard.totalAnnouncements
                    }
                </p>

                {announcementError && (

                    <p className="error">
                        {announcementError}
                    </p>

                )}

                {latestAnnouncements.map(item => (

                    <article
                        key={item.id}
                        style={{
                            padding: "15px 0",
                            borderBottom: "1px solid #3f3f46"
                        }}
                    >

                        <h3>{item.title}</h3>

                        <small>
                            {new Date(
                                item.createdAt
                            ).toLocaleDateString("en-IN")}
                        </small>

                        <p style={{
                            whiteSpace: "pre-wrap"
                        }}>
                            {item.message}
                        </p>

                    </article>

                ))}

                {!announcementError &&
                    !latestAnnouncements.length && (

                    <p>No announcements available.</p>

                )}

            </article>

        </section>

    );
}


