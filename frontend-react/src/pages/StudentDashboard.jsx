import StudentProfileEditor from "../components/StudentProfileEditor";
import ResumeManager from "../components/ResumeManager";
import { useStudentActivity } from "../context/StudentActivityContext";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Loading from "../components/Loading";
import LiveJobCard from "../components/LiveJobCard";

import {
    fetchStudentProfile,
    fetchStudentDashboard
} from "../services/studentApi";

import {
    fetchEligibleJobs
} from "../services/jobApi";

import { getApiError } from "../services/http";

export default function StudentDashboard() {

    const { user } = useAuth();

    const {
        savedJobs,
        loading: activityLoading,
        error: activityError,
        version,
        refresh: refreshActivity
    } = useStudentActivity();

    const [profile, setProfile] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [eligibleJobs, setEligibleJobs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {

        if (!user || user.role !== "STUDENT") {
            return;
        }

        const controller = new AbortController();

        let active = true;

        async function loadDashboard() {

            setLoading(true);
            setError("");

            try {

                const [
                    profileData,
                    dashboardData,
                    jobsData
                ] = await Promise.all([

                    fetchStudentProfile(
                        controller.signal
                    ),

                    fetchStudentDashboard(
                        controller.signal
                    ),

                    fetchEligibleJobs(
                        controller.signal
                    )

                ]);

                if (!active) return;

                setProfile(profileData);
                setDashboard(dashboardData);
                setEligibleJobs(jobsData);

            } catch (err) {

                if (
                    !active ||
                    controller.signal.aborted
                ) {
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

    }, [user?.id, user?.role, retry, version]);

    if (loading) {

        return (
            <Loading message="Loading student dashboard..." />
        );
    }

    if (error) {

        return (
            <section className="section">

                <h1>Student Dashboard</h1>

            <div className="form-actions">

                <a
                    href="#/placement-drives"
                    className="primary-button"
                >
                    Placement Drives
                </a>

            </div>

                <article className="card">

                    <p className="error" role="alert">
                        {error}
                    </p>

                    <button
                        className="secondary-button"
                        onClick={() =>
                            setRetry(value => value + 1)
                        }
                    >
                        Try Again
                    </button>

                </article>

            </section>
        );
    }

    if (!profile || !dashboard) {

        return <p>Dashboard information unavailable.</p>;
    }

    const stats = [
        ["Eligible Jobs", dashboard.eligibleJobs],
        ["Total Applications", dashboard.totalApplications],
        ["Saved Jobs", dashboard.savedJobs],
        ["Pending", dashboard.pending],
        ["Shortlisted", dashboard.shortlisted],
        ["Interviews", dashboard.interviews],
        ["Selected", dashboard.selected],
        ["Rejected", dashboard.rejected],
        ["Withdrawn", dashboard.withdrawn]
    ];

    const profileFields = [
        ["Full Name", profile.fullName],
        ["Email", profile.email],
        ["Phone", profile.phone],
        ["Roll Number", profile.rollNumber],
        ["College", profile.college],
        ["Degree", profile.degree],
        ["Branch", profile.branch],
        ["CGPA", profile.cgpa],
        ["Graduation Year", profile.graduationYear],
        ["Backlogs", profile.backlogs],
        ["Account Status", profile.accountStatus]
    ];

    const announcements =
        dashboard.announcements || [];

    return (

        <section className="section">

            <h1>Student Dashboard</h1>

            <p>
                Welcome, {profile.fullName}
            </p>

            <div className="form-actions">

                <Link
                    to="/jobs"
                    className="primary-button"
                >
                    Explore Jobs
                </Link>

                <Link
                    to="/applications"
                    className="secondary-button"
                >
                    My Applications
                </Link>

                <button
                    className="secondary-button"
                    onClick={() =>
                        setRetry(value => value + 1)
                    }
                >
                    Refresh Dashboard
                </button>

            </div>

            <div className="stats-grid">

                {stats.map(([label, value]) => (

                    <article
                        className="card stat-card"
                        key={label}
                    >

                        <h3>{label}</h3>

                        <strong>{value ?? "-"}</strong>

                    </article>

                ))}

            </div>

            <article className="card">

                <h2>Student Profile</h2>

                <div className="profile-grid">

                    {profileFields.map(([label, value]) => (

                        <div key={label}>

                            <strong>{label}</strong>

                            <p>
                                {value ?? "Not provided"}
                            </p>

                        </div>

                    ))}

                </div>

                <h3>Technical Skills</h3>

                <p>
                    {profile.skills?.length
                        ? profile.skills.join(", ")
                        : "No skills added"}
                </p>

                <h3>Professional Links</h3>

                <p>
                    <strong>GitHub:</strong>{" "}
                    {profile.github || "Not provided"}
                </p>

                <p>
    <strong>LinkedIn:</strong>{" "}
    {profile.linkedin || "Not provided"}
</p>

<StudentProfileEditor
    profile={profile}
    onUpdated={setProfile}
/>

</article>

<ResumeManager key={user.id} />

            <h2>Saved Jobs</h2>

            {activityLoading ? (

                <p>Loading saved jobs...</p>

            ) : activityError ? (

                <div className="card">

                    <p className="error">{activityError}</p>

                    <button
                        className="secondary-button"
                        onClick={() => refreshActivity()}
                    >
                        Retry
                    </button>

                </div>

            ) : (

                <>

                    <div className="jobs-grid">

                        {savedJobs
                            .filter(item => item.job)
                            .map(item => (

                                <LiveJobCard
                                    key={item.jobId}
                                    job={item.job}
                                    user={user}
                                    isEligible={
                                        eligibleJobs.some(
                                            job => job.id === item.jobId
                                        )
                                    }
                                />

                            ))}

                    </div>

                    {!savedJobs.length && (
                        <p>No saved jobs yet.</p>
                    )}

                </>

            )}

            <h2>Recommended Opportunities</h2>

            <p>
                Opportunities matching your academic
                eligibility criteria.
            </p>

            <div className="jobs-grid">

                {eligibleJobs.slice(0, 4).map(job => (

                    <LiveJobCard
                        key={job.id}
                        job={job}
                        user={user}
                        isEligible={true}
                    />

                ))}

            </div>

            {!eligibleJobs.length && (

                <article className="card">

                    <h3>No eligible opportunities</h3>

                    <p>
                        New opportunities will appear
                        when you meet their eligibility
                        requirements.
                    </p>

                </article>

            )}

            <Link
                to="/jobs"
                className="primary-button"
            >
                View All Opportunities
            </Link>

            <article className="card">

                <h2>Latest Announcements</h2>

                {announcements.map(item => (

                    <article
                        key={item.id}
                        style={{
                            borderBottom: "1px solid var(--border)",
                            padding: "15px 0"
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

                {!announcements.length && (
                    <p>No announcements available.</p>
                )}

            </article>

        </section>
    );
}

