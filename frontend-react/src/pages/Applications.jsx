import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";

export default function Applications() {

    const { user } = useAuth();

    const {
        applications,
        withdrawApplication
    } = usePlacement();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [sort, setSort] = useState("NEWEST");
    const [selectedId, setSelectedId] = useState(null);
    const [message, setMessage] = useState("");

    const myApplications = applications.filter(
        item => item.studentId === user.id
    );

    const filtered = myApplications
        .filter(item =>
            `${item.jobTitle} ${item.company}`
                .toLowerCase()
                .includes(search.toLowerCase()) &&
            (!status || item.status === status)
        )
        .sort((a, b) => {

            if (sort === "COMPANY") {
                return a.company.localeCompare(b.company);
            }

            return sort === "OLDEST"
                ? a.appliedDate.localeCompare(b.appliedDate)
                : b.appliedDate.localeCompare(a.appliedDate);
        });

    const selected = myApplications.find(
        item => item.applicationId === selectedId
    );

    function handleWithdraw(id) {

        if (!window.confirm("Withdraw this application?")) return;

        const result = withdrawApplication(id);

        setMessage(result.message);
    }

    return (
        <section className="section">

            <h1>My Applications</h1>

            <div className="card filters">

                <input
                    placeholder="Search applications"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <select
                    value={status}
                    onChange={event => setStatus(event.target.value)}
                >

                    <option value="">All Statuses</option>

                    {[
                        "PENDING",
                        "SHORTLISTED",
                        "INTERVIEW",
                        "SELECTED",
                        "REJECTED",
                        "WITHDRAWN"
                    ].map(item => (
                        <option key={item}>{item}</option>
                    ))}

                </select>

                <select
                    value={sort}
                    onChange={event => setSort(event.target.value)}
                >
                    <option value="NEWEST">Newest First</option>
                    <option value="OLDEST">Oldest First</option>
                    <option value="COMPANY">Company Name</option>
                </select>

            </div>

            <p role="status">{message}</p>

            <div className="card table-container">

                <table>

                    <thead>
                        <tr>
                            <th>Application ID</th>
                            <th>Company</th>
                            <th>Job</th>
                            <th>Applied Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filtered.map(item => (

                            <tr key={item.applicationId}>

                                <td>
                                    {item.applicationId.slice(0, 8)}
                                </td>

                                <td>{item.company}</td>
                                <td>{item.jobTitle}</td>

                                <td>
                                    {new Date(item.appliedDate)
                                        .toLocaleDateString()}
                                </td>

                                <td>{item.status}</td>

                                <td>

                                    <button
                                        className="secondary-button"
                                        onClick={() =>
                                            setSelectedId(item.applicationId)
                                        }
                                    >
                                        View
                                    </button>

                                    <button
                                        className="secondary-button"
                                        disabled={item.status !== "PENDING"}
                                        onClick={() =>
                                            handleWithdraw(item.applicationId)
                                        }
                                    >
                                        Withdraw
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {!filtered.length && <p>No applications found.</p>}

            </div>

            {selected && (

                <article className="card">

                    <h2>Application Details</h2>

                    <p>Job: {selected.jobTitle}</p>
                    <p>Company: {selected.company}</p>
                    <p>Current Status: {selected.status}</p>

                    <h3>Recruitment Progress</h3>

                    {["PENDING", "SHORTLISTED", "INTERVIEW", "SELECTED"]
                        .includes(selected.status) ? (

                        <progress
                            max="4"
                            value={
                                ["PENDING", "SHORTLISTED", "INTERVIEW", "SELECTED"]
                                    .indexOf(selected.status) + 1
                            }
                        />

                    ) : (

                        <p>Application {selected.status.toLowerCase()}.</p>

                    )}

                    <button
                        className="secondary-button"
                        onClick={() => setSelectedId(null)}
                    >
                        Close Details
                    </button>

                </article>

            )}

        </section>
    );
}
