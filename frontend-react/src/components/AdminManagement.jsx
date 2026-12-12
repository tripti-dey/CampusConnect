import { useEffect, useState, useRef } from "react";

import StudentImport from "./StudentImport";

import {
    listRecords,
    createRecord,
    updateRecord,
    changeRecordStatus,
    deleteRecord
} from "../services/adminManagementApi";

import { getApiError } from "../services/http";

const tabs = {
    students: "Students",
    recruiters: "Recruiters",
    companies: "Companies",
    jobs: "Jobs",
    applications: "Applications",
    announcements: "Announcements",
    import: "Bulk Import"
};

const branches = [
    "CSE", "ECE", "IT", "EE",
    "ME", "CE", "OTHER"
];

const jobTypes = [
    "FULL_TIME",
    "INTERNSHIP",
    "PART_TIME"
];

const statusOptions = {
    students: ["ACTIVE", "INACTIVE"],
    recruiters: [
        "PENDING", "APPROVED",
        "REJECTED", "SUSPENDED"
    ],
    jobs: ["ACTIVE", "CLOSED", "EXPIRED"],
    applications: [
        "PENDING", "SHORTLISTED",
        "INTERVIEW", "SELECTED",
        "REJECTED", "WITHDRAWN"
    ]
};

const columns = {
    students: [
        ["id", "ID"],
        ["fullName", "Name"],
        ["email", "Email"],
        ["rollNumber", "Roll Number"],
        ["branch", "Branch"],
        ["cgpa", "CGPA"],
        ["graduationYear", "Year"],
        ["accountStatus", "Status"]
    ],

    recruiters: [
        ["id", "ID"],
        ["fullName", "Name"],
        ["email", "Email"],
        ["companyName", "Company"],
        ["designation", "Designation"],
        ["accountStatus", "Status"]
    ],

    companies: [
        ["id", "ID"],
        ["name", "Company"],
        ["industry", "Industry"],
        ["location", "Location"],
        ["size", "Size"]
    ],

    jobs: [
        ["id", "ID"],
        ["title", "Job Title"],
        ["company", "Company"],
        ["vacancies", "Vacancies"],
        ["deadline", "Deadline"],
        ["status", "Status"]
    ],

    applications: [
        ["id", "ID"],
        ["studentName", "Student"],
        ["jobTitle", "Job"],
        ["company", "Company"],
        ["status", "Status"],
        ["appliedDate", "Applied Date"]
    ],

    announcements: [
        ["id", "ID"],
        ["title", "Title"],
        ["message", "Message"],
        ["createdAt", "Created"]
    ]
};

function field(key, label, type = "text", options = null) {
    return { key, label, type, options };
}

const studentFields = [
    field("fullName", "Full Name"),
    field("phone", "Phone"),
    field("rollNumber", "Roll Number"),
    field("college", "College"),
    field("branch", "Branch", "select", branches),
    field("cgpa", "CGPA", "number"),
    field("graduationYear", "Graduation Year", "number"),
    field("backlogs", "Backlogs", "number")
];

const recruiterFields = [
    field("fullName", "Full Name"),
    field("phone", "Phone"),
    field("designation", "Designation")
];

const companyFields = [
    field("name", "Company Name"),
    field("industry", "Industry"),
    field("location", "Location"),
    field("size", "Company Size"),
    field("website", "Website", "url"),
    field("description", "Description", "textarea")
];

const jobFields = [
    field("title", "Job Title"),
    field("type", "Job Type", "select", jobTypes),
    field("location", "Location"),
    field("salary", "Salary"),
    field("vacancies", "Vacancies", "number"),
    field("description", "Description", "textarea"),
    field("skills", "Skills (comma separated)"),
    field("branches", "Branches (comma separated)"),
    field("minCgpa", "Minimum CGPA", "number"),
    field("graduationYears", "Graduation Years (comma separated)"),
    field("maxBacklogs", "Maximum Backlogs", "number"),
    field("deadline", "Deadline", "date")
];

function getFields(resource, editing) {

    if (resource === "students") {

        return editing
            ? studentFields
            : [
                ...studentFields,
                field("email", "Email", "email"),
                field("password", "Password", "password"),
                field("confirmPassword", "Confirm Password", "password"),
                field("skills", "Skills (comma separated)")
            ];
    }

    if (resource === "recruiters") {

        return editing
            ? recruiterFields
            : [
                ...recruiterFields,
                field("email", "Email", "email"),
                field("password", "Password", "password"),
                field("companyId", "Existing Company ID", "number")
            ];
    }

    if (resource === "companies") return companyFields;
    if (resource === "jobs") return jobFields;

    if (resource === "announcements") {

        return [
            field("title", "Title"),
            field("message", "Message", "textarea")
        ];
    }

    return [];
}

function displayValue(value) {

    if (value === null || value === undefined) return "-";

    if (Array.isArray(value)) return value.join(", ");

    if (typeof value === "object") {
        return value.name || "-";
    }

    return String(value);
}

function errorMessage(err) {

    const errors = err.response?.data?.errors;

    if (Array.isArray(errors) && errors.length) {
        return errors.map(
            item => item.msg || item.message || "Invalid field"
        ).join("; ");
    }

    return err.response || err.request
        ? getApiError(err)
        : err.message;
}

function RecordForm({
    resource,
    record,
    onSuccess,
    onCancel
}) {

    const editing = Boolean(record);

    const fields = getFields(resource, editing);

    const [data, setData] = useState(() => {

        const initial = {};

        for (const item of fields) {

            const value = record?.[item.key];

            initial[item.key] = Array.isArray(value)
                ? value.join(", ")
                : value ?? "";
        }

        if (!editing && resource === "students") {

            initial.backlogs = 0;
            initial.graduationYear =
                new Date().getFullYear() + 1;
        }

        if (initial.deadline) {
            initial.deadline =
                String(initial.deadline).slice(0, 10);
        }

        return initial;
    });

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const lock = useRef(false);

    async function handleSubmit(event) {

        event.preventDefault();

        if (lock.current) return;

        setError("");

        const payload = {};

        for (const item of fields) {

            const value = data[item.key];

            if (item.type === "number") {

                if (value === "") {
                    setError(`${item.label} is required.`);
                    return;
                }

                payload[item.key] = Number(value);

            } else if (
                ["skills", "branches", "graduationYears"]
                    .includes(item.key)
            ) {

                const values = String(value)
                    .split(",")
                    .map(value => value.trim())
                    .filter(Boolean);

                payload[item.key] =
                    item.key === "graduationYears"
                        ? values.map(Number)
                        : values;

            } else {

                payload[item.key] =
                    item.type === "password"
                        ? String(value)
                        : String(value).trim();
            }
        }

        if (resource === "students" && !editing) {

            if (payload.password !== payload.confirmPassword) {
                setError("Passwords do not match.");
                return;
            }

            payload.terms = true;
        }

        if (resource === "companies") {

            for (const key of [
                "website", "size", "description"
            ]) {
                if (!payload[key]) delete payload[key];
            }
        }

        lock.current = true;
        setBusy(true);

        try {

            const response = editing
                ? await updateRecord(
                    resource,
                    record.id,
                    payload
                )
                : await createRecord(resource, payload);

            if (response.success !== true) {
                throw new Error(
                    response.message || "Unable to save record."
                );
            }

            onSuccess(
                editing
                    ? "Record updated successfully."
                    : "Record created successfully."
            );

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    return (

        <article className="card">

            <h2>
                {editing ? "Edit" : "Add"} {tabs[resource]}
            </h2>

            <form onSubmit={handleSubmit}>

                <fieldset
                    disabled={busy}
                    style={{ border: 0, padding: 0 }}
                >

                    <div className="form-grid">

                        {fields.map(item => (

                            <label key={item.key}>

                                {item.label}

                                {item.type === "select" ? (

                                    <select
                                        required
                                        value={data[item.key]}
                                        onChange={event =>
                                            setData(previous => ({
                                                ...previous,
                                                [item.key]: event.target.value
                                            }))
                                        }
                                    >

                                        <option value="">
                                            Select {item.label}
                                        </option>

                                        {item.options.map(option => (

                                            <option
                                                key={option}
                                                value={option}
                                            >
                                                {option}
                                            </option>

                                        ))}

                                    </select>

                                ) : item.type === "textarea" ? (

                                    <textarea
                                        rows={4}
                                        value={data[item.key]}
                                        onChange={event =>
                                            setData(previous => ({
                                                ...previous,
                                                [item.key]: event.target.value
                                            }))
                                        }
                                    />

                                ) : (

                                    <input
                                        type={item.type}
                                        step={
                                            item.type === "number"
                                                ? ["cgpa", "minCgpa"]
                                                    .includes(item.key)
                                                    ? "0.01"
                                                    : "1"
                                                : undefined
                                        }
                                        autoComplete={
                                            item.type === "password"
                                                ? "new-password"
                                                : undefined
                                        }
                                        value={data[item.key]}
                                        onChange={event =>
                                            setData(previous => ({
                                                ...previous,
                                                [item.key]: event.target.value
                                            }))
                                        }
                                    />

                                )}

                            </label>

                        ))}

                    </div>

                    {error && (
                        <p className="error" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="form-actions">

                        <button
                            className="primary-button"
                            type="submit"
                        >
                            {busy ? "Saving..." : "Save Record"}
                        </button>

                        <button
                            className="secondary-button"
                            type="button"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>

                    </div>

                </fieldset>

            </form>

        </article>

    );
}

export default function AdminManagement() {

    const [resource, setResource] = useState("students");

    const [records, setRecords] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState(null);
    const [version, setVersion] = useState(0);

    const lock = useRef(false);

    const paginatedResources = [
        "students", "recruiters", "companies", "jobs"
    ];

    useEffect(() => {

        if (resource === "import") return;

        const controller = new AbortController();

        let active = true;

        async function load() {

            setLoading(true);
            setError("");

            try {

                const params = {};

                if (paginatedResources.includes(resource)) {

                    params.page = page;
                    params.limit = 20;

                    if (query) params.search = query;
                }

                if (status) params.status = status;

                const response = await listRecords(
                    resource,
                    params,
                    controller.signal
                );

                if (!active) return;

                setRecords(response.data);

                setPagination(
                    response.pagination || null
                );

            } catch (err) {

                if (!active || controller.signal.aborted) return;

                setError(errorMessage(err));

            } finally {

                if (active) setLoading(false);
            }
        }

        load();

        return () => {
            active = false;
            controller.abort();
        };

    }, [resource, page, query, status, version]);

    function switchTab(tab) {

        setResource(tab);
        setRecords([]);
        setPagination(null);
        setPage(1);
        setSearch("");
        setQuery("");
        setStatus("");
        setForm(null);
        setError("");
        setMessage("");
    }

    function refresh() {
        setVersion(previous => previous + 1);
    }

    async function performAction(record, action, value) {

        if (lock.current) return;

        if (!window.confirm(
            `${action === "delete" ? "Delete/archive" : value} record #${record.id}?`
        )) return;

        lock.current = true;
        setBusy(true);
        setError("");
        setMessage("");

        try {

            const response = action === "delete"
                ? await deleteRecord(resource, record.id)
                : await changeRecordStatus(
                    resource,
                    record.id,
                    value
                );

            if (response.success !== true) {
                throw new Error(
                    response.message || "Operation failed."
                );
            }

            setMessage("Operation completed successfully.");

            refresh();

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    function statusActions(record) {

        if (resource === "students") {

            return record.accountStatus === "ACTIVE"
                ? ["INACTIVE"]
                : ["ACTIVE"];
        }

        if (resource === "recruiters") {

            const transitions = {
                PENDING: ["APPROVED", "REJECTED"],
                APPROVED: ["SUSPENDED"],
                SUSPENDED: ["APPROVED"],
                REJECTED: ["APPROVED"]
            };

            return transitions[record.accountStatus] || [];
        }

        if (resource === "jobs") {

            return record.status === "ACTIVE"
                ? ["CLOSED"]
                : ["ACTIVE"];
        }

        return [];
    }

    const canCreate = [
        "students", "recruiters",
        "companies", "announcements"
    ].includes(resource);

    const canEdit = [
        "students", "recruiters",
        "companies", "jobs", "announcements"
    ].includes(resource);

    const canDelete = [
        "companies", "announcements"
    ].includes(resource);

    const visibleRecords =
        paginatedResources.includes(resource)
            ? records
            : records.filter(record =>
                (columns[resource] || []).some(([key]) =>
                    displayValue(record[key])
                        .toLowerCase()
                        .includes(query.toLowerCase())
                )
            );

    return (

        <section className="card">

            <h1>Admin Management</h1>

            <div className="form-actions">

                {Object.entries(tabs).map(([key, label]) => (

                    <button
                        key={key}
                        disabled={busy || Boolean(form)}
                        className={
                            resource === key
                                ? "primary-button"
                                : "secondary-button"
                        }
                        onClick={() => switchTab(key)}
                    >
                        {label}
                    </button>

                ))}

            </div>

            {resource === "import" ? (

                <StudentImport />

            ) : (

                <>

                    <h2>{tabs[resource]} Management</h2>

                    <div className="form-actions">

                        {canCreate && (

                            <button
                                className="primary-button"
                                disabled={busy || Boolean(form)}
                                onClick={() =>
                                    setForm({ record: null })
                                }
                            >
                                + Add Record
                            </button>

                        )}

                        <button
                            className="secondary-button"
                            disabled={busy || Boolean(form)}
                            onClick={refresh}
                        >
                            Refresh Records
                        </button>

                    </div>

                    {message && (

                        <p style={{ color: "#22c55e" }}>
                            {message}
                        </p>

                    )}

                    {error && (

                        <p className="error" role="alert">
                            {error}
                        </p>

                    )}

                    {form && (

                        <RecordForm
                            key={`${resource}-${form.record?.id ?? "new"}`}
                            resource={resource}
                            record={form.record}
                            onCancel={() => setForm(null)}
                            onSuccess={text => {
                                setMessage(text);
                                setForm(null);
                                refresh();
                            }}
                        />

                    )}

                    <form
                        className="filters"
                        onSubmit={event => {
                            event.preventDefault();
                            setPage(1);
                            setQuery(search.trim());
                        }}
                    >

                        <input
                            placeholder={`Search ${tabs[resource]}`}
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                        <button
                            type="submit"
                            className="secondary-button"
                        >
                            Search
                        </button>

                        {statusOptions[resource] && (

                            <select
                                value={status}
                                onChange={event => {
                                    setStatus(event.target.value);
                                    setPage(1);
                                }}
                            >

                                <option value="">
                                    All Statuses
                                </option>

                                {statusOptions[resource].map(item => (

                                    <option key={item} value={item}>
                                        {item}
                                    </option>

                                ))}

                            </select>

                        )}

                    </form>

                    {loading ? (

                        <p>Loading records...</p>

                    ) : (

                        <>

                            <p>
                                Showing {visibleRecords.length} records
                            </p>

                            <div style={{ overflowX: "auto" }}>

                                <table style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    textAlign: "left"
                                }}>

                                    <thead>

                                        <tr>

                                            {columns[resource].map(
                                                ([key, label]) => (

                                                <th
                                                    key={key}
                                                    style={{ padding: "12px" }}
                                                >
                                                    {label}
                                                </th>

                                            ))}

                                            <th>Actions</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {visibleRecords.map(record => (

                                            <tr
                                                key={record.id}
                                                style={{
                                                    borderBottom:
                                                        "1px solid #3f3f46"
                                                }}
                                            >

                                                {columns[resource].map(
                                                    ([key]) => (

                                                    <td
                                                        key={key}
                                                        style={{
                                                            padding: "12px",
                                                            minWidth: "90px"
                                                        }}
                                                    >
                                                        {displayValue(record[key])}
                                                    </td>

                                                ))}

                                                <td style={{
                                                    padding: "12px",
                                                    minWidth: "180px"
                                                }}>

                                                    <div className="form-actions">

                                                        {canEdit && (

                                                            <button
                                                                className="secondary-button"
                                                                disabled={busy || Boolean(form)}
                                                                onClick={() =>
                                                                    setForm({ record })
                                                                }
                                                            >
                                                                Edit
                                                            </button>

                                                        )}

                                                        {statusActions(record).map(value => (

                                                            <button
                                                                key={value}
                                                                className="secondary-button"
                                                                disabled={busy || Boolean(form)}
                                                                onClick={() =>
                                                                    performAction(
                                                                        record,
                                                                        "status",
                                                                        value
                                                                    )
                                                                }
                                                            >
                                                                {value === "ACTIVE"
                                                                    ? "Activate / Reopen"
                                                                    : value}
                                                            </button>

                                                        ))}

                                                        {canDelete && (

                                                            <button
                                                                className="secondary-button"
                                                                disabled={busy || Boolean(form)}
                                                                onClick={() =>
                                                                    performAction(
                                                                        record,
                                                                        "delete"
                                                                    )
                                                                }
                                                            >
                                                                Delete
                                                            </button>

                                                        )}

                                                        {resource === "applications" && (
                                                            <small>Read only</small>
                                                        )}

                                                    </div>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                            {!visibleRecords.length && (
                                <p>No records found.</p>
                            )}

                            {pagination && (

                                <div className="form-actions">

                                    <button
                                        className="secondary-button"
                                        disabled={page <= 1 || busy || Boolean(form)}
                                        onClick={() =>
                                            setPage(previous => previous - 1)
                                        }
                                    >
                                        Previous
                                    </button>

                                    <span>
                                        Page {page} of {
                                            pagination.totalPages || 1
                                        }
                                    </span>

                                    <button
                                        className="secondary-button"
                                        disabled={
                                            page >= (pagination.totalPages || 1)
                                            || busy || Boolean(form)
                                        }
                                        onClick={() =>
                                            setPage(previous => previous + 1)
                                        }
                                    >
                                        Next
                                    </button>

                                </div>

                            )}

                        </>

                    )}

                </>

            )}

        </section>

    );
}
