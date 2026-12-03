import { Link } from "react-router-dom";
import { usePlacement } from "../context/PlacementContext";
import { isJobOpen } from "../utils/eligibility";

export default function Home() {

    const { jobs, applications } = usePlacement();

    return (
        <>
            <section className="hero">

                <span className="hero-label">
                    CAMPUS PLACEMENT PLATFORM
                </span>

                <h1>
                    Connecting Talent.
                    <br />
                    <span>Creating Opportunities.</span>
                </h1>

                <p>
                    Discover career opportunities and connect
                    with recruiters through CampusConnect.
                </p>

                <div className="form-actions">
                    <Link to="/jobs" className="primary-button">
                        Explore Jobs
                    </Link>

                    <Link to="/register" className="secondary-button">
                        Get Started
                    </Link>
                </div>

            </section>

            <section className="stats-grid">

                <article className="card stat-card">
                    <h3>Active Opportunities</h3>
                    <strong>{jobs.filter(isJobOpen).length}</strong>
                </article>

                <article className="card stat-card">
                    <h3>Recruiting Companies</h3>
                    <strong>
                        {new Set(jobs.map(job => job.company)).size}
                    </strong>
                </article>

                <article className="card stat-card">
                    <h3>Total Applications</h3>
                    <strong>{applications.length}</strong>
                </article>

            </section>

            <section className="section">

                <h2>Who Can Use CampusConnect?</h2>

                <div className="features-grid">

                    <article className="card">
                        <h3>Students</h3>
                        <p>
                            Discover jobs, check eligibility,
                            apply and track your applications.
                        </p>

                        <Link to="/register">
                            Student Registration
                        </Link>
                    </article>

                    <article className="card">
                        <h3>Recruiters</h3>
                        <p>
                            Publish opportunities and manage
                            the recruitment process.
                        </p>

                        <Link to="/recruiter-register">
                            Recruiter Registration
                        </Link>
                    </article>

                    <article className="card">
                        <h3>Administrators</h3>
                        <p>
                            Manage accounts, placement activities
                            and recruitment reports.
                        </p>

                        <Link to="/login">
                            Administrator Login
                        </Link>
                    </article>

                </div>

            </section>
        </>
    );
}

