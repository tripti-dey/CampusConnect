import StudentRoundProgress from "../components/StudentRoundProgress";
import { useState } from "react";
import { Link } from "react-router-dom";

import Loading from "../components/Loading";

import {
    useStudentActivity
} from "../context/StudentActivityContext";

const statuses = [
    "PENDING",
    "SHORTLISTED",
    "INTERVIEW",
    "SELECTED",
    "REJECTED",
    "WITHDRAWN"
];

const statusColors = {
    PENDING: "#eab308",
    SHORTLISTED: "#38bdf8",
    INTERVIEW: "#a78bfa",
    SELECTED: "#22c55e",
    REJECTED: "#ef4444",
    WITHDRAWN: "#a1a1aa"
};

export default function Applications() {

    const {
        applications,
        loading,
        error,
        busy,
        refresh,
        withdraw
    } = useStudentActivity();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [message, setMessage] = useState(null);

    function getTitle(item) {

        return item.jobTitle ||
            item.job?.title ||
            "Job";
    }

    function getCompany(item) {

        const company =
            item.company || item.job?.company;

        return typeof company === "string"
            ? company
            : company?.name || "Company";
    }

    const filteredApplications = applications.filter(item => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [
            getTitle(item),
            getCompany(item)
        ].join(" ").toLowerCase().includes(query);

        const matchesStatus =
            !status || item.status === status;

        return matchesSearch && matchesStatus;
    });

    async function handleWithdraw(item) {

        const confirmed = window.confirm(
            `Withdraw your application for ${getTitle(item)}? ` +
            "You will not be able to apply again for this job."
        );

        if (!confirmed) return;

        const result = await withdraw(
            item.applicationId ?? item.id
        );

        setMessage(result);
    }

    if (loading) {

        return (
            <Loading message="Loading applications..." />
        );
    }

    if (error) {

        return (
            <section className="section">

                <h1>My Applications</h1>

                <p className="error">{error}</p>

                <button
                    className="secondary-button"
                    onClick={() => refresh()}
                >
                    Try Again
                </button>

            </section>
        );
    }

    return (

        <section className="section">

            <h1>My Applications</h1>

            <p>
                Track your recruitment progress.
            </p>

            <div className="stats-grid">

                {[
                    ["Total Applications", applications.length],
                    ["Pending", applications.filter(
                        item => item.status === "PENDING"
                    ).length],
                    ["Interviews", applications.filter(
                        item => item.status === "INTERVIEW"
                    ).length],
                    ["Selected", applications.filter(
                        item => item.status === "SELECTED"
                    ).length]
                ].map(([label, value]) => (

                    <article
                        className="card stat-card"
                        key={label}
                    >
                        <h3>{label}</h3>
                        <strong>{value}</strong>
                    </article>

                ))}

            </div>

            <div className="card filters">

                <input
                    placeholder="Search job or company"
                    value={search}
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />

                <select
                    value={status}
                    onChange={event =>
                        setStatus(event.target.value)
                    }
                >

                    <option value="">All Statuses</option>

                    {statuses.map(item => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}

                </select>

                <button
                    className="secondary-button"
                    disabled={busy}
                    onClick={() => refresh()}
                >
                    Refresh
                </button>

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
                    {message.message}
                </p>
            )}

            <div className="table-container">

                <table>

                    <thead>
                        <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Applied Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        <th>Recruitment Progress</th></tr>
                    </thead>

                    <tbody>

                        {filteredApplications.map(item => (

                            <tr key={
                                item.applicationId ?? item.id
                            }>

                                <td>{getTitle(item)}</td>

                                <td>{getCompany(item)}</td>

                                <td>
                                    {new Date(
                                        item.appliedDate
                                    ).toLocaleDateString("en-IN")}
                                </td>

                                <td style={{
                                    color: statusColors[item.status],
                                    fontWeight: 600
                                }}>
                                    {item.status}
                                </td>

                                <td>

                                    {item.status === "PENDING" ? (

                                        <button
                                            className="secondary-button"
                                            disabled={busy}
                                            onClick={() =>
                                                handleWithdraw(item)
                                            }
                                        >
                                            Withdraw
                                        </button>

                                    ) : "-"}

                                </td>

                            
<td>
    <StudentRoundProgress
        applicationId={item.applicationId ?? item.id}
    />
</td>
</tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {!filteredApplications.length && (

                <article className="card">

                    <h3>No applications found</h3>

                    <p>
                        Explore opportunities or change your filters.
                    </p>

                    <Link
                        to="/jobs"
                        className="primary-button"
                    >
                        Explore Jobs
                    </Link>

                </article>

            )}

        </section>
    );
}

