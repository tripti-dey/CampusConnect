import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchStatistics } from "../services/statisticsApi";

export default function Home() {

    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        fetchStatistics(controller.signal)
            .then(data => {
                if (active) setStatistics(data);
            })
            .catch(() => {
                if (active) {
                    setStatistics(null);
                    setError("Unable to load placement statistics.");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
            controller.abort();
        };

    }, [version]);

    function displayCount(value) {

        if (loading) return "...";

        if (value == null) return "-";

        return value.toLocaleString("en-IN");
    }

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
                    <strong>
                        {displayCount(statistics?.activeOpportunities)}
                    </strong>
                </article>

                <article className="card stat-card">
                    <h3>Recruiting Companies</h3>
                    <strong>
                        {displayCount(statistics?.recruitingCompanies)}
                    </strong>
                </article>

                <article className="card stat-card">
                    <h3>Total Applications</h3>
                    <strong>
                        {displayCount(statistics?.totalApplications)}
                    </strong>
                </article>

            </section>

            {error && (
                <div className="card">

                    <p className="error" role="alert">
                        {error}
                    </p>

                    <button
                        className="secondary-button"
                        onClick={() =>
                            setVersion(previous => previous + 1)
                        }
                    >
                        Retry
                    </button>

                </div>
            )}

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
