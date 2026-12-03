import { useState } from "react";
import JobCard from "../components/JobCard";
import Loading from "../components/Loading";

import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";

import {
    isJobOpen,
    checkEligibility
} from "../utils/eligibility";

const initialFilters = {
    search: "",
    branch: "",
    type: "",
    location: "",
    eligibility: ""
};

export default function Jobs() {

    const { user } = useAuth();
    const { jobs, loading, error } = usePlacement();

    const [filters, setFilters] = useState(initialFilters);

    function updateFilter(event) {
        setFilters(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    }

    const filteredJobs = jobs.filter(job => {

        if (!isJobOpen(job)) return false;

        const query = filters.search.trim().toLowerCase();

        const matchesSearch = [
            job.title,
            job.company,
            job.location,
            ...job.skills
        ].join(" ").toLowerCase().includes(query);

        const matchesBranch =
            !filters.branch ||
            job.branches.includes(filters.branch);

        const matchesType =
            !filters.type ||
            job.type === filters.type;

        const matchesLocation =
            !filters.location ||
            job.location.toLowerCase().includes(
                filters.location.toLowerCase()
            );

        const matchesEligibility =
            !filters.eligibility ||
            user?.role !== "STUDENT" ||
            checkEligibility(user, job).isEligible;

        return matchesSearch &&
            matchesBranch &&
            matchesType &&
            matchesLocation &&
            matchesEligibility;
    });

    if (loading) {
        return <Loading message="Loading opportunities..." />;
    }

    if (error) {
        return <p className="error">{error}</p>;
    }

    return (
        <section className="section">

            <h1>Available Opportunities</h1>

            <div className="card filters">

                <input
                    name="search"
                    placeholder="Search jobs, companies or skills"
                    value={filters.search}
                    onChange={updateFilter}
                />

                <select
                    name="branch"
                    value={filters.branch}
                    onChange={updateFilter}
                >
                    <option value="">All Branches</option>

                    {["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]
                        .map(branch => (
                            <option key={branch}>{branch}</option>
                        ))}
                </select>

                <select
                    name="type"
                    value={filters.type}
                    onChange={updateFilter}
                >
                    <option value="">All Job Types</option>
                    <option value="FULL_TIME">Full Time</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="PART_TIME">Part Time</option>
                </select>

                <input
                    name="location"
                    placeholder="Location"
                    value={filters.location}
                    onChange={updateFilter}
                />

                {user?.role === "STUDENT" && (
                    <select
                        name="eligibility"
                        value={filters.eligibility}
                        onChange={updateFilter}
                    >
                        <option value="">All Opportunities</option>
                        <option value="eligible">Eligible Only</option>
                    </select>
                )}

                <button
                    className="secondary-button"
                    onClick={() => setFilters(initialFilters)}
                >
                    Reset Filters
                </button>

            </div>

            <p>{filteredJobs.length} jobs found.</p>

            <div className="jobs-grid">

                {filteredJobs.map(job => (
                    <JobCard key={job.id} job={job} />
                ))}

            </div>

            {!filteredJobs.length && (
                <div className="message">
                    No matching opportunities found.
                </div>
            )}

        </section>
    );
}
