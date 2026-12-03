import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";
import Loading from "../components/Loading";

export default function AdminDashboard() {

    const {
        user,
        users,
        updateAccountStatus
    } = useAuth();

    const {
        jobs,
        applications,
        announcements,
        loading,
        error,
        toggleJobStatus,
        publishAnnouncement
    } = usePlacement();

    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");

    const [announcement, setAnnouncement] = useState({
        title: "",
        audience: "ALL",
        message: ""
    });

    const students = users.filter(item => item.role === "STUDENT");

    const recruiters = users.filter(item => item.role === "RECRUITER");

    const placedIds = new Set(
        applications
            .filter(item => item.status === "SELECTED")
            .map(item => item.studentId)
    );

    const placedStudents = students.filter(
        student => placedIds.has(student.id)
    );

    const placementRate = students.length
        ? (placedStudents.length / students.length) * 100
        : 0;

    const stats = [
        ["Registered Students", students.length],
        ["Registered Recruiters", recruiters.length],
        ["Total Jobs", jobs.length],
        ["Total Applications", applications.length],
        ["Placed Students", placedStudents.length],
        ["Pending Approvals", recruiters.filter(
            item => item.accountStatus === "PENDING"
        ).length]
    ];

    const filteredStudents = students.filter(item =>
        `${item.fullName} ${item.rollNumber} ${item.branch}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    function changeStatus(id, status) {

        if (!window.confirm(`Change account status to ${status}?`)) {
            return;
        }

        const success = updateAccountStatus(id, status);

        setMessage(success
            ? "Account status updated."
            : "Unable to update account."
        );
    }

    function handleAnnouncement(event) {

        event.preventDefault();

        if (
            !announcement.title.trim() ||
            !announcement.message.trim()
        ) {
            setMessage("Enter announcement details.");
            return;
        }

        const result = publishAnnouncement({
            title: announcement.title.trim(),
            audience: announcement.audience,
            message: announcement.message.trim()
        });

        setMessage(result.message);

        if (result.success) {

            setAnnouncement({
                title: "",
                audience: "ALL",
                message: ""
            });
        }
    }

    if (loading) return <Loading />;
    if (error) return <p className="error">{error}</p>;

    return (
        <section className="section">

            <h1>Admin Dashboard</h1>

            <p>Welcome, {user.fullName}</p>

            <p role="status">{message}</p>

            <div className="stats-grid">

                {stats.map(([label, value]) => (

                    <article className="card stat-card" key={label}>
                        <h3>{label}</h3>
                        <strong>{value}</strong>
                    </article>

                ))}

            </div>

            <article className="card">

                <h2>Student Management</h2>

                <input
                    placeholder="Search students"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Roll Number</th>
                                <th>Branch</th>
                                <th>CGPA</th>
                                <th>Placement</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredStudents.map(student => (

                                <tr key={student.id}>

                                    <td>{student.fullName}</td>
                                    <td>{student.rollNumber}</td>
                                    <td>{student.branch}</td>
                                    <td>{student.cgpa}</td>

                                    <td>
                                        {placedIds.has(student.id)
                                            ? "Placed"
                                            : "Not Placed"}
                                    </td>

                                    <td>{student.accountStatus}</td>

                                    <td>

                                        <button
                                            className="secondary-button"
                                            onClick={() => changeStatus(
                                                student.id,
                                                student.accountStatus === "ACTIVE"
                                                    ? "INACTIVE"
                                                    : "ACTIVE"
                                            )}
                                        >
                                            {student.accountStatus === "ACTIVE"
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </article>

            <article className="card">

                <h2>Recruiter Management</h2>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Recruiter</th>
                                <th>Company</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {recruiters.map(recruiter => (

                                <tr key={recruiter.id}>

                                    <td>{recruiter.fullName}</td>
                                    <td>{recruiter.companyName}</td>
                                    <td>{recruiter.email}</td>
                                    <td>{recruiter.accountStatus}</td>

                                    <td>

                                        {recruiter.accountStatus === "PENDING" ? (

                                            <>
                                                <button
                                                    className="primary-button"
                                                    onClick={() => changeStatus(
                                                        recruiter.id, "APPROVED"
                                                    )}
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    className="secondary-button"
                                                    onClick={() => changeStatus(
                                                        recruiter.id, "REJECTED"
                                                    )}
                                                >
                                                    Reject
                                                </button>
                                            </>

                                        ) : (

                                            <button
                                                className="secondary-button"
                                                onClick={() => changeStatus(
                                                    recruiter.id,
                                                    recruiter.accountStatus === "APPROVED"
                                                        ? "SUSPENDED"
                                                        : "APPROVED"
                                                )}
                                            >
                                                {recruiter.accountStatus === "APPROVED"
                                                    ? "Suspend"
                                                    : "Approve"}
                                            </button>

                                        )}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </article>

            <article className="card">

                <h2>Job Management</h2>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Job</th>
                                <th>Company</th>
                                <th>Deadline</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {jobs.map(job => (

                                <tr key={job.id}>

                                    <td>{job.title}</td>
                                    <td>{job.company}</td>
                                    <td>{job.deadline}</td>
                                    <td>{job.status}</td>

                                    <td>

                                        <button
                                            className="secondary-button"
                                            onClick={() => {

                                                if (window.confirm("Change job status?")) {
                                                    setMessage(
                                                        toggleJobStatus(job.id).message
                                                    );
                                                }
                                            }}
                                        >
                                            {job.status === "ACTIVE"
                                                ? "Close"
                                                : "Reopen"}
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </article>

            <article className="card">

                <h2>Application Monitoring</h2>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Job</th>
                                <th>Company</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {applications.map(item => (

                                <tr key={item.applicationId}>
                                    <td>{item.studentName}</td>
                                    <td>{item.jobTitle}</td>
                                    <td>{item.company}</td>
                                    <td>{item.status}</td>
                                </tr>

                            ))}

                        </tbody>

                    </table>

                    {!applications.length && (
                        <p>No applications available.</p>
                    )}

                </div>

            </article>

            <article className="card">

                <h2>Placement Reports</h2>

                <h3>
                    Overall Placement Rate: {placementRate.toFixed(2)}%
                </h3>

                <progress
                    max="100"
                    value={placementRate}
                />

                <p>
                    {placedStudents.length} of {students.length}
                    {" "}students placed.
                </p>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Branch</th>
                                <th>Students</th>
                                <th>Placed</th>
                                <th>Placement Rate</th>
                            </tr>
                        </thead>

                        <tbody>

                            {["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]
                                .map(branch => {

                                    const total = students.filter(
                                        item => item.branch === branch
                                    ).length;

                                    const placed = placedStudents.filter(
                                        item => item.branch === branch
                                    ).length;

                                    const rate = total
                                        ? placed / total * 100
                                        : 0;

                                    return (

                                        <tr key={branch}>
                                            <td>{branch}</td>
                                            <td>{total}</td>
                                            <td>{placed}</td>
                                            <td>{rate.toFixed(2)}%</td>
                                        </tr>

                                    );
                                })}

                        </tbody>

                    </table>

                </div>

            </article>

            <form
                className="card"
                onSubmit={handleAnnouncement}
            >

                <h2>Publish Announcement</h2>

                <label>Title</label>

                <input
                    value={announcement.title}
                    onChange={event => setAnnouncement({
                        ...announcement,
                        title: event.target.value
                    })}
                    required
                />

                <label>Audience</label>

                <select
                    value={announcement.audience}
                    onChange={event => setAnnouncement({
                        ...announcement,
                        audience: event.target.value
                    })}
                >
                    <option value="ALL">Everyone</option>
                    <option value="STUDENT">Students</option>
                    <option value="RECRUITER">Recruiters</option>
                </select>

                <label>Message</label>

                <textarea
                    value={announcement.message}
                    maxLength={1000}
                    onChange={event => setAnnouncement({
                        ...announcement,
                        message: event.target.value
                    })}
                    required
                />

                <button type="submit" className="primary-button">
                    Publish Announcement
                </button>

            </form>

            <article className="card">

                <h2>Published Announcements</h2>

                {announcements.map(item => (

                    <article key={item.id}>

                        <h3>{item.title}</h3>

                        <p>{item.message}</p>

                        <small>Audience: {item.audience}</small>

                    </article>

                ))}

                {!announcements.length && (
                    <p>No announcements published.</p>
                )}

            </article>

        </section>
    );
}
