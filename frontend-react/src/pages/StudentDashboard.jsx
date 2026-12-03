import { Link } from "react-router-dom";
import JobCard from "../components/JobCard";
import Loading from "../components/Loading";

import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";

import {
    checkEligibility,
    isJobOpen
} from "../utils/eligibility";

export default function StudentDashboard() {

    const { user } = useAuth();

    const {
        jobs,
        applications,
        savedJobs,
        announcements,
        loading,
        error
    } = usePlacement();

    const myApplications = applications.filter(
        item => item.studentId === user.id
    );

    const mySavedJobs = jobs.filter(job =>
        savedJobs.some(item =>
            item.studentId === user.id &&
            item.jobId === job.id
        )
    );

    const eligibleJobs = jobs.filter(job =>
        isJobOpen(job) &&
        checkEligibility(user, job).isEligible
    );

    const stats = [
        ["Eligible Jobs", eligibleJobs.length],
        ["Applications", myApplications.length],
        ["Saved Jobs", mySavedJobs.length],
        ["Pending Applications", myApplications.filter(
            item => item.status === "PENDING"
        ).length],
        ["Selected", myApplications.filter(
            item => item.status === "SELECTED"
        ).length]
    ];

    if (loading) return <Loading />;
    if (error) return <p className="error">{error}</p>;

    return (
        <section className="section">

            <h1>Student Dashboard</h1>

            <p>Welcome, {user.fullName}</p>

            <div className="stats-grid">

                {stats.map(([label, value]) => (

                    <article className="card stat-card" key={label}>
                        <h3>{label}</h3>
                        <strong>{value}</strong>
                    </article>

                ))}

            </div>

            <article className="card">

                <h2>Student Profile</h2>

                <div className="profile-grid">

                    {[
                        ["Name", user.fullName],
                        ["Email", user.email],
                        ["Phone", user.phone],
                        ["Roll Number", user.rollNumber],
                        ["College", user.college],
                        ["Branch", user.branch],
                        ["CGPA", user.cgpa],
                        ["Graduation Year", user.graduationYear],
                        ["Backlogs", user.backlogs],
                        ["GitHub", user.github],
                        ["LinkedIn", user.linkedin],
                        ["Skills", user.skills?.join(", ")]
                    ].map(([label, value]) => (

                        <div className="profile-item" key={label}>
                            <span>{label}</span>
                            <strong>{value ?? "Not Provided"}</strong>
                        </div>

                    ))}

                </div>

            </article>

            <article className="card">

                <h2>Recent Applications</h2>

                {myApplications.length ? (

                    <div className="table-container">

                        <table>

                            <thead>
                                <tr>
                                    <th>Job</th>
                                    <th>Company</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {[...myApplications]
                                    .sort((a, b) =>
                                        b.appliedDate.localeCompare(a.appliedDate)
                                    )
                                    .slice(0, 5)
                                    .map(item => (

                                        <tr key={item.applicationId}>
                                            <td>{item.jobTitle}</td>
                                            <td>{item.company}</td>
                                            <td>{item.status}</td>
                                        </tr>

                                    ))}

                            </tbody>

                        </table>

                    </div>

                ) : <p>No applications yet.</p>}

                <Link to="/applications" className="secondary-button">
                    View All Applications
                </Link>

            </article>

            <h2>Saved Jobs</h2>

            <div className="jobs-grid">

                {mySavedJobs.map(job => (
                    <JobCard key={job.id} job={job} />
                ))}

            </div>

            {!mySavedJobs.length && <p>No saved jobs.</p>}

            <h2>Recommended Opportunities</h2>

            <div className="jobs-grid">

                {eligibleJobs.slice(0, 4).map(job => (
                    <JobCard key={job.id} job={job} />
                ))}

            </div>

            <Link to="/jobs" className="primary-button">
                Explore All Jobs
            </Link>

            <article className="card">

                <h2>Announcements</h2>

                {announcements
                    .filter(item =>
                        ["ALL", "STUDENT"].includes(item.audience)
                    )
                    .map(item => (

                        <article key={item.id}>
                            <h3>{item.title}</h3>
                            <p>{item.message}</p>
                        </article>

                    ))}

            </article>

        </section>
    );
}
