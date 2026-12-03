import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { usePlacement } from "../context/PlacementContext";

import {
    getAllowedStatuses,
    isJobOpen
} from "../utils/eligibility";

import Loading from "../components/Loading";

const initialJob = {
    title: "",
    type: "FULL_TIME",
    location: "",
    workMode: "ONSITE",
    salary: "",
    vacancies: "",
    description: "",
    responsibilities: "",
    skills: "",
    branches: [],
    minCgpa: "",
    graduationYear: "",
    maxBacklogs: "0",
    deadline: ""
};

export default function RecruiterDashboard() {

    const { user } = useAuth();

    const {
        jobs,
        applications,
        announcements,
        loading,
        error,
        publishJob,
        updateJob,
        toggleJobStatus,
        updateApplicationStatus
    } = usePlacement();

    const [data, setData] = useState(initialJob);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");

    const myJobs = jobs.filter(
        job => job.recruiterId === user.recruiterId
    );

    const myApplications = applications.filter(item =>
        myJobs.some(job => job.id === item.jobId)
    );

    const filteredApplications = myApplications.filter(item =>
        item.studentName.toLowerCase().includes(search.toLowerCase()) &&
        (!filterStatus || item.status === filterStatus)
    );

    function update(event) {

        setData(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    }

    function toggleBranch(branch) {

        setData(previous => ({
            ...previous,
            branches: previous.branches.includes(branch)
                ? previous.branches.filter(item => item !== branch)
                : [...previous.branches, branch]
        }));
    }

    function handleSubmit(event) {

        event.preventDefault();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const skills = data.skills.split(",")
            .map(item => item.trim())
            .filter(Boolean);

        if (
            data.title.trim().length < 3 ||
            !data.location.trim() ||
            !data.salary.trim() ||
            data.description.trim().length < 20 ||
            !skills.length ||
            !data.branches.length ||
            !Number.isInteger(Number(data.vacancies)) ||
            Number(data.vacancies) < 1 ||
            data.minCgpa === "" ||
            Number(data.minCgpa) < 0 ||
            Number(data.minCgpa) > 10 ||
            !Number.isInteger(Number(data.maxBacklogs)) ||
            Number(data.maxBacklogs) < 0 ||
            !data.graduationYear ||
            !data.deadline ||
            new Date(data.deadline + "T00:00:00") < today
        ) {
            setMessage("Please enter valid job details.");
            return;
        }

        const job = {
            ...data,
            skills,
            vacancies: Number(data.vacancies),
            minCgpa: Number(data.minCgpa),
            maxBacklogs: Number(data.maxBacklogs),
            graduationYears: [Number(data.graduationYear)]
        };

        delete job.graduationYear;

        const result = editingId === null
            ? publishJob(job)
            : updateJob(editingId, job);

        setMessage(result.message);

        if (result.success) {
            setData(initialJob);
            setEditingId(null);
        }
    }

    function editJob(job) {

        setEditingId(job.id);

        setData({
            title: job.title,
            type: job.type,
            location: job.location,
            workMode: job.workMode || "ONSITE",
            salary: job.salary,
            vacancies: job.vacancies,
            description: job.description,
            responsibilities: job.responsibilities || "",
            skills: job.skills.join(", "),
            branches: [...job.branches],
            minCgpa: job.minCgpa,
            graduationYear: job.graduationYears[0],
            maxBacklogs: job.maxBacklogs,
            deadline: job.deadline
        });

        document.getElementById("post-job")
            ?.scrollIntoView({ behavior: "smooth" });
    }

    const stats = [
        ["Total Jobs", myJobs.length],
        ["Active Jobs", myJobs.filter(isJobOpen).length],
        ["Applications", myApplications.length],
        ["Shortlisted", myApplications.filter(
            item => item.status === "SHORTLISTED"
        ).length],
        ["Selected", myApplications.filter(
            item => item.status === "SELECTED"
        ).length]
    ];

    if (loading) return <Loading />;
    if (error) return <p className="error">{error}</p>;

    return (
        <section className="section">

            <h1>Recruiter Dashboard</h1>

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
                <h2>Company Profile</h2>
                <p>Company: {user.companyName}</p>
                <p>Email: {user.email}</p>
                <p>Status: {user.accountStatus}</p>
            </article>

            <form
                id="post-job"
                className="card"
                onSubmit={handleSubmit}
            >

                <h2>
                    {editingId === null ? "Publish Job" : "Edit Job"}
                </h2>

                <div className="form-grid">

                    {[
                        ["title", "Job Title", "text"],
                        ["location", "Location", "text"],
                        ["salary", "Salary", "text"],
                        ["vacancies", "Vacancies", "number"],
                        ["skills", "Skills (comma separated)", "text"],
                        ["minCgpa", "Minimum CGPA", "number"],
                        ["graduationYear", "Graduation Year", "number"],
                        ["maxBacklogs", "Maximum Backlogs", "number"],
                        ["deadline", "Deadline", "date"]
                    ].map(([name, label, type]) => (

                        <div className="form-group" key={name}>

                            <label htmlFor={name}>{label}</label>

                            <input
                                id={name}
                                name={name}
                                type={type}
                                step={name === "minCgpa" ? "0.01" : undefined}
                                value={data[name]}
                                onChange={update}
                                required
                            />

                        </div>

                    ))}

                    <div className="form-group">

                        <label>Job Type</label>

                        <select
                            name="type"
                            value={data.type}
                            onChange={update}
                        >
                            <option value="FULL_TIME">Full Time</option>
                            <option value="INTERNSHIP">Internship</option>
                            <option value="PART_TIME">Part Time</option>
                        </select>

                    </div>

                    <div className="form-group">

                        <label>Work Mode</label>

                        <select
                            name="workMode"
                            value={data.workMode}
                            onChange={update}
                        >
                            <option value="ONSITE">Onsite</option>
                            <option value="REMOTE">Remote</option>
                            <option value="HYBRID">Hybrid</option>
                        </select>

                    </div>

                </div>

                <label>Job Description</label>

                <textarea
                    name="description"
                    value={data.description}
                    onChange={update}
                    required
                />

                <label>Responsibilities</label>

                <textarea
                    name="responsibilities"
                    value={data.responsibilities}
                    onChange={update}
                />

                <h3>Eligible Branches</h3>

                <div className="form-actions">

                    {["CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"]
                        .map(branch => (

                            <label className="checkbox-label" key={branch}>

                                <input
                                    type="checkbox"
                                    checked={data.branches.includes(branch)}
                                    onChange={() => toggleBranch(branch)}
                                />

                                {branch}

                            </label>

                        ))}

                </div>

                <p role="status">{message}</p>

                <div className="form-actions">

                    <button type="submit" className="primary-button">
                        {editingId === null ? "Publish Job" : "Update Job"}
                    </button>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => {
                            setData(initialJob);
                            setEditingId(null);
                            setMessage("");
                        }}
                    >
                        Reset
                    </button>

                </div>

            </form>

            <article className="card">

                <h2>Manage Jobs</h2>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Job</th>
                                <th>Vacancies</th>
                                <th>Deadline</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {myJobs.map(job => (

                                <tr key={job.id}>

                                    <td>{job.title}</td>
                                    <td>{job.vacancies}</td>
                                    <td>{job.deadline}</td>
                                    <td>{job.status}</td>

                                    <td>

                                        <button
                                            className="secondary-button"
                                            onClick={() => editJob(job)}
                                        >
                                            Edit
                                        </button>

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

                <h2>Manage Applicants</h2>

                <div className="filters">

                    <input
                        placeholder="Search student"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <select
                        value={filterStatus}
                        onChange={event =>
                            setFilterStatus(event.target.value)
                        }
                    >

                        <option value="">All Statuses</option>

                        {[
                            "PENDING", "SHORTLISTED", "INTERVIEW",
                            "SELECTED", "REJECTED", "WITHDRAWN"
                        ].map(status => (
                            <option key={status}>{status}</option>
                        ))}

                    </select>

                </div>

                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Branch</th>
                                <th>CGPA</th>
                                <th>Job</th>
                                <th>Status</th>
                                <th>Update Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredApplications.map(item => (

                                <tr key={item.applicationId}>

                                    <td>{item.studentName}</td>
                                    <td>{item.branch}</td>
                                    <td>{item.cgpa}</td>
                                    <td>{item.jobTitle}</td>
                                    <td>{item.status}</td>

                                    <td>

                                        <select
                                            value=""
                                            disabled={
                                                !getAllowedStatuses(item.status).length
                                            }
                                            onChange={event => {

                                                if (!event.target.value) return;

                                                const result =
                                                    updateApplicationStatus(
                                                        item.applicationId,
                                                        event.target.value
                                                    );

                                                setMessage(result.message);
                                            }}
                                        >

                                            <option value="">Select Status</option>

                                            {getAllowedStatuses(item.status)
                                                .map(status => (
                                                    <option key={status}>
                                                        {status}
                                                    </option>
                                                ))}

                                        </select>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                    {!filteredApplications.length && (
                        <p>No applicants found.</p>
                    )}

                </div>

            </article>

            <article className="card">

                <h2>Announcements</h2>

                {announcements
                    .filter(item =>
                        ["ALL", "RECRUITER"].includes(item.audience)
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
