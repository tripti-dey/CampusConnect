import { useEffect, useState } from "react";

import LiveJobCard from "../components/LiveJobCard";
import Loading from "../components/Loading";

import { useAuth } from "../context/AuthContext";

import {
    fetchJobs,
    fetchEligibleJobs
} from "../services/jobApi";

import { getApiError } from "../services/http";

const initialFilters = {
    search: "",
    branch: "",
    type: "",
    location: "",
    eligibility: ""
};

export default function Jobs() {

    const { user, authLoading } = useAuth();

    const [jobs, setJobs] = useState([]);
    const [eligibleIds, setEligibleIds] = useState([]);

    const [filters, setFilters] = useState(initialFilters);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    const isStudent = user?.role === "STUDENT";

    useEffect(() => {

        if (authLoading) return;

        const controller = new AbortController();

        let active = true;

        setLoading(true);
        setError("");

        const timer = setTimeout(async () => {

            try {

                const {
                    eligibility,
                    ...apiFilters
                } = filters;

                const [jobData, eligibleData] =
                    await Promise.all([

                        fetchJobs(
                            apiFilters,
                            controller.signal
                        ),

                        isStudent
                            ? fetchEligibleJobs(
                                controller.signal
                            )
                            : Promise.resolve([])

                    ]);

                if (!active) return;

                setJobs(jobData);

                setEligibleIds(
                    eligibleData.map(job => job.id)
                );

            } catch (err) {

                if (!active || controller.signal.aborted) {
                    return;
                }

                setJobs([]);
                setEligibleIds([]);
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

        }, 350);

        return () => {
            active = false;
            clearTimeout(timer);
            controller.abort();
        };

    }, [filters, user?.id, isStudent, authLoading, retry]);

    function updateFilter(event) {

        const { name, value } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    }

    const eligibleSet = new Set(eligibleIds);

    const filteredJobs = jobs.filter(job => {

        if (!isStudent || !filters.eligibility) {
            return true;
        }

        const eligible = eligibleSet.has(job.id);

        return filters.eligibility === "eligible"
            ? eligible
            : !eligible;
    });

    return (
        <section className="section">

            <h1>Available Opportunities</h1>

            <p>
                Explore current recruitment opportunities.
            </p>

            <div className="card filters">

                <input
                    name="search"
                    placeholder="Search jobs or companies"
                    value={filters.search}
                    onChange={updateFilter}
                />

                <select
                    name="branch"
                    value={filters.branch}
                    onChange={updateFilter}
                >
                    <option value="">All Branches</option>

                    {[
                        "CSE", "ECE", "IT",
                        "EE", "ME", "CE", "OTHER"
                    ].map(branch => (
                        <option key={branch}>
                            {branch}
                        </option>
                    ))}

                </select>

                <select
                    name="type"
                    value={filters.type}
                    onChange={updateFilter}
                >
                    <option value="">All Job Types</option>

                    <option value="FULL_TIME">
                        Full Time
                    </option>

                    <option value="INTERNSHIP">
                        Internship
                    </option>

                    <option value="PART_TIME">
                        Part Time
                    </option>

                </select>

                <input
                    name="location"
                    placeholder="Search location"
                    value={filters.location}
                    onChange={updateFilter}
                />

                {isStudent && (
                    <select
                        name="eligibility"
                        value={filters.eligibility}
                        onChange={updateFilter}
                    >
                        <option value="">
                            All Opportunities
                        </option>

                        <option value="eligible">
                            Eligible Only
                        </option>

                        <option value="notEligible">
                            Not Eligible
                        </option>

                    </select>
                )}

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setFilters({
                        ...initialFilters
                    })}
                >
                    Reset Filters
                </button>

            </div>

            {(loading || authLoading) ? (

                <Loading message="Loading opportunities..." />

            ) : error ? (

                <article className="card">

                    <p className="error" role="alert">
                        {error}
                    </p>

                    <button
                        className="secondary-button"
                        onClick={() => setRetry(value => value + 1)}
                    >
                        Try Again
                    </button>

                </article>

            ) : (

                <>

                    <p>
                        {filteredJobs.length} opportunities found
                    </p>

                    <div className="jobs-grid">

                        {filteredJobs.map(job => (

                            <LiveJobCard
                                key={job.id}
                                job={job}
                                user={user}
                                isEligible={eligibleSet.has(job.id)}
                            />

                        ))}

                    </div>

                    {!filteredJobs.length && (
                        <article className="card">
                            <h3>No opportunities found</h3>
                            <p>
                                Try changing your search filters.
                            </p>
                        </article>
                    )}

                </>

            )}

        </section>
    );
}
