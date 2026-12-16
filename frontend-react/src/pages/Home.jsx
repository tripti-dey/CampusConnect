import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { fetchStatistics } from "../services/statisticsApi";

import {
    getCachedStatistics,
    saveCachedStatistics
} from "../services/statisticsCache";

import "./Home.css";

const STATISTICS_CARDS = [
    {
        key: "activeOpportunities",
        label: "Active Opportunities"
    },
    {
        key: "recruitingCompanies",
        label: "Recruiting Companies"
    },
    {
        key: "totalApplications",
        label: "Total Applications"
    }
];

export default function Home() {

    const [statistics, setStatistics] = useState(
        getCachedStatistics
    );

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

                if (!active) return;

                setStatistics(data);
                saveCachedStatistics(data);

            })
            .catch(() => {

                if (!active) return;

                setError(
                    "Unable to refresh placement statistics."
                );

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

        if (value != null) {
            return value.toLocaleString("en-IN");
        }

        if (loading) {
            return (
                <span
                    className="statistics-skeleton"
                    aria-label="Loading statistics"
                />
            );
        }

        return "-";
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

            <section
                className="stats-grid"
                aria-busy={loading}
            >

                {STATISTICS_CARDS.map(item => (

                    <article
                        className="card stat-card"
                        key={item.key}
                    >

                        <h3>{item.label}</h3>

                        <strong>
                            {displayCount(
                                statistics?.[item.key]
                            )}
                        </strong>

                    </article>

                ))}

            </section>

            {loading && (
                <p
                    className="statistics-status"
                    role="status"
                    aria-live="polite"
                >
                    {statistics
                        ? "Showing cached statistics. Updating..."
                        : "Loading latest placement statistics..."}
                </p>
            )}

            {error && (
                <div className="card">

                    <p className="error" role="alert">
                        {error}
                    </p>

                    {statistics && (
                        <p>
                            Showing last available statistics.
                        </p>
                    )}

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