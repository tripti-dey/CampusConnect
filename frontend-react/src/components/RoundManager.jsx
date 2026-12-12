import { useEffect, useState, useRef } from "react";

import * as api from "../services/roundApi";

import { fetchJobApplicants } from "../services/applicantApi";

import { getApiError } from "../services/http";

const roundTypes = [
    "SCREENING",
    "APTITUDE",
    "CODING",
    "GROUP_DISCUSSION",
    "TECHNICAL",
    "HR",
    "INTERVIEW",
    "ASSESSMENT",
    "OTHER"
];

function localDate(value) {

    if (!value) return "";

    const date = new Date(value);

    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);
}

function errorText(err) {

    const errors = err.response?.data?.errors;

    if (Array.isArray(errors)) {
        return errors.map(
            item => item.msg || item.message
        ).join("; ");
    }

    return err.response || err.request
        ? getApiError(err)
        : err.message;
}

function RoundForm({
    jobId,
    round,
    nextNumber,
    onSuccess,
    onCancel
}) {

    const [data, setData] = useState({
        name: round?.name ?? "",
        type: round?.type ?? "APTITUDE",
        roundNumber: round?.roundNumber ?? nextNumber,
        description: round?.description ?? "",
        scheduledAt: localDate(round?.scheduledAt),
        endsAt: localDate(round?.endsAt),
        venue: round?.venue ?? "",
        meetingLink: round?.meetingLink ?? "",
        instructions: round?.instructions ?? ""
    });

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    function change(event) {

        const { name, value } = event.target;

        setData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function submit(event) {

        event.preventDefault();

        if (busy) return;

        setError("");

        const payload = {
            ...data,
            name: data.name.trim(),
            roundNumber: Number(data.roundNumber)
        };

        for (const key of ["scheduledAt", "endsAt"]) {

            if (data[key]) {
                payload[key] = new Date(data[key]).toISOString();
            } else if (round) {
                payload[key] = null;
            } else {
                delete payload[key];
            }
        }

        if (
            payload.scheduledAt &&
            payload.endsAt &&
            new Date(payload.endsAt) <=
                new Date(payload.scheduledAt)
        ) {
            setError("End time must be after start time.");
            return;
        }

        for (const key of [
            "description", "venue",
            "meetingLink", "instructions"
        ]) {

            if (!payload[key]) {

                if (round) payload[key] = null;
                else delete payload[key];
            }
        }

        setBusy(true);

        try {

            const response = round
                ? await api.updateRound(round.id, payload)
                : await api.createRound(jobId, payload);

            if (!response.success) {
                throw new Error(response.message);
            }

            onSuccess();

        } catch (err) {

            setError(errorText(err));

        } finally {

            setBusy(false);
        }
    }

    return (

        <article className="card">

            <h3>{round ? "Edit Round" : "Create Round"}</h3>

            <form onSubmit={submit}>

                <fieldset disabled={busy} style={{border: 0}}>

                    <div className="form-grid">

                        <label>
                            Round Name
                            <input
                                name="name"
                                value={data.name}
                                onChange={change}
                                required
                            />
                        </label>

                        <label>
                            Round Number
                            <input
                                type="number"
                                name="roundNumber"
                                min="1"
                                value={data.roundNumber}
                                onChange={change}
                                required
                            />
                        </label>

                        <label>
                            Round Type
                            <select
                                name="type"
                                value={data.type}
                                onChange={change}
                            >
                                {roundTypes.map(type => (
                                    <option key={type}>{type}</option>
                                ))}
                            </select>
                        </label>

                        {[
                            ["scheduledAt", "Start Date and Time"],
                            ["endsAt", "End Date and Time"]
                        ].map(([name, label]) => (

                            <label key={name}>
                                {label}
                                <input
                                    type="datetime-local"
                                    name={name}
                                    value={data[name]}
                                    onChange={change}
                                />
                            </label>

                        ))}

                        <label>
                            Venue
                            <input
                                name="venue"
                                value={data.venue}
                                onChange={change}
                            />
                        </label>

                        <label>
                            Meeting Link
                            <input
                                type="url"
                                name="meetingLink"
                                value={data.meetingLink}
                                onChange={change}
                            />
                        </label>

                        {[
                            ["description", "Description"],
                            ["instructions", "Instructions"]
                        ].map(([name, label]) => (

                            <label key={name}>
                                {label}
                                <textarea
                                    name={name}
                                    value={data[name]}
                                    onChange={change}
                                    rows={3}
                                />
                            </label>

                        ))}

                    </div>

                    {error && <p className="error">{error}</p>}

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="primary-button"
                        >
                            {busy ? "Saving..." : "Save Round"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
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

function ResultForm({ candidate, onSave, disabled }) {

    const [status, setStatus] = useState("PASSED");
    const [score, setScore] = useState("");
    const [maxScore, setMaxScore] = useState("");
    const [feedback, setFeedback] = useState("");
    const [error, setError] = useState("");

    function submit(event) {

        event.preventDefault();

        setError("");

        const payload = { status };

        if (score !== "" || maxScore !== "") {

            if (
                score === "" ||
                maxScore === "" ||
                Number(score) < 0 ||
                Number(maxScore) <= 0 ||
                Number(score) > Number(maxScore)
            ) {
                setError("Enter valid score and maximum score.");
                return;
            }

            payload.score = Number(score);
            payload.maxScore = Number(maxScore);
        }

        if (feedback.trim()) {
            payload.feedback = feedback.trim();
        }

        onSave(candidate.applicationId, payload);
    }

    return (

        <form onSubmit={submit}>

            <fieldset disabled={disabled} style={{border: 0}}>

                <div className="form-grid">

                    <label>
                        Result
                        <select
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option>PASSED</option>
                            <option>FAILED</option>
                            <option>ABSENT</option>
                        </select>
                    </label>

                    <label>
                        Score
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={score}
                            onChange={e => setScore(e.target.value)}
                        />
                    </label>

                    <label>
                        Maximum Score
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={maxScore}
                            onChange={e => setMaxScore(e.target.value)}
                        />
                    </label>

                    <label>
                        Feedback
                        <textarea
                            value={feedback}
                            onChange={e => setFeedback(e.target.value)}
                        />
                    </label>

                </div>

                {error && <p className="error">{error}</p>}

                <button
                    type="submit"
                    className="primary-button"
                >
                    Record Result
                </button>

            </fieldset>

        </form>
    );
}

function CandidatePanel({ round, jobId, onUpdated }) {

    const [candidates, setCandidates] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [selected, setSelected] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    const lock = useRef(false);

    useEffect(() => {

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        Promise.all([
            api.fetchCandidates(round.id, controller.signal),
            fetchJobApplicants(jobId, controller.signal)
        ])
        .then(([results, applications]) => {

            if (!active) return;

            setCandidates(results);
            setApplicants(applications);

        })
        .catch(err => {

            if (active) setError(errorText(err));

        })
        .finally(() => {

            if (active) setLoading(false);

        });

        return () => {
            active = false;
            controller.abort();
        };

    }, [round.id, jobId, version]);

    async function perform(action) {

        if (lock.current) return;

        lock.current = true;
        setBusy(true);
        setError("");

        try {

            const response = await action();

            if (!response.success) {
                throw new Error(response.message);
            }

            setSelected("");
            setVersion(previous => previous + 1);

            onUpdated();

        } catch (err) {

            setError(errorText(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    const available = applicants.filter(item => {

        const id = item.applicationId ?? item.id;

        return ["SHORTLISTED", "INTERVIEW"].includes(item.status)
            && !candidates.some(c => c.applicationId === id);
    });

    if (loading) return <p>Loading candidates...</p>;

    return (

        <section className="card">

            <h3>Candidates - {round.name}</h3>

            {error && <p className="error">{error}</p>}

            {round.status === "SCHEDULED" && (

                <div className="form-actions">

                    <select
                        value={selected}
                        onChange={e => setSelected(e.target.value)}
                        disabled={busy}
                    >

                        <option value="">Select Candidate</option>

                        {available.map(item => (

                            <option
                                key={item.applicationId ?? item.id}
                                value={item.applicationId ?? item.id}
                            >
                                {item.student?.user?.fullName}
                                {" - "}{item.status}
                            </option>

                        ))}

                    </select>

                    <button
                        className="primary-button"
                        disabled={busy || !selected}
                        onClick={() => perform(() =>
                            api.assignCandidate(
                                round.id,
                                Number(selected)
                            )
                        )}
                    >
                        Assign Candidate
                    </button>

                </div>

            )}

            {candidates.map(candidate => (

                <article
                    key={candidate.id}
                    className="card"
                >

                    <h3>
                        {candidate.application?.student?.user?.fullName
                            || `Application #${candidate.applicationId}`}
                    </h3>

                    <p>Result: {candidate.status}</p>

                    {candidate.score != null && (
                        <p>
                            Score: {candidate.score} / {candidate.maxScore}
                        </p>
                    )}

                    {candidate.feedback && (
                        <p>Feedback: {candidate.feedback}</p>
                    )}

                    {round.status === "ONGOING" &&
                        candidate.status === "PENDING" && (

                        <ResultForm
                            candidate={candidate}
                            disabled={busy}
                            onSave={(applicationId, payload) => {

                                if (!window.confirm(
                                    "Confirm this candidate result?"
                                )) return;

                                perform(() =>
                                    api.evaluateCandidate(
                                        round.id,
                                        applicationId,
                                        payload
                                    )
                                );
                            }}
                        />

                    )}

                </article>

            ))}

            {!candidates.length && (
                <p>No candidates assigned.</p>
            )}

        </section>
    );
}

export default function RoundManager({ job, onClose }) {

    const [rounds, setRounds] = useState([]);
    const [form, setForm] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    const lock = useRef(false);

    useEffect(() => {

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        api.fetchRounds(job.id, controller.signal)
            .then(data => {

                if (!Array.isArray(data)) {
                    throw new Error("Invalid rounds response.");
                }

                if (active) {
                    setRounds(
                        [...data].sort(
                            (a, b) => a.roundNumber - b.roundNumber
                        )
                    );
                }

            })
            .catch(err => {

                if (active) setError(errorText(err));

            })
            .finally(() => {

                if (active) setLoading(false);

            });

        return () => {
            active = false;
            controller.abort();
        };

    }, [job.id, version]);

    function refresh() {
        setVersion(previous => previous + 1);
    }

    async function perform(action) {

        if (lock.current) return;

        if (!window.confirm("Confirm this operation?")) return;

        lock.current = true;
        setBusy(true);
        setError("");

        try {

            const response = await action();

            if (!response.success) {
                throw new Error(response.message);
            }

            refresh();

        } catch (err) {

            setError(errorText(err));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    const nextNumber = Math.max(
        0,
        ...rounds.map(round => round.roundNumber)
    ) + 1;

    return (

        <section className="card">

            <h2>Recruitment Rounds - {job.title}</h2>

            <div className="form-actions">

                <button
                    className="secondary-button"
                    disabled={busy || Boolean(form)}
                    onClick={onClose}
                >
                    Back to Applicants
                </button>

                <button
                    className="primary-button"
                    disabled={busy || loading || Boolean(form)}
                    onClick={() => setForm({ round: null })}
                >
                    + Create Round
                </button>

                <button
                    className="secondary-button"
                    disabled={busy || Boolean(form)}
                    onClick={refresh}
                >
                    Refresh
                </button>

            </div>

            {error && <p className="error">{error}</p>}

            {form && (

                <RoundForm
                    key={form.round?.id ?? "new"}
                    jobId={job.id}
                    round={form.round}
                    nextNumber={nextNumber}
                    onCancel={() => setForm(null)}
                    onSuccess={() => {
                        setForm(null);
                        refresh();
                    }}
                />

            )}

            {loading && <p>Loading rounds...</p>}

            {!loading && !rounds.length && (
                <p>No recruitment rounds created.</p>
            )}

            {!loading && rounds.map(round => (

                <article key={round.id} className="card">

                    <h3>
                        Round {round.roundNumber}: {round.name}
                    </h3>

                    <p>{round.type} | {round.status}</p>

                    <p>
                        Scheduled: {
                            round.scheduledAt
                                ? new Date(round.scheduledAt)
                                    .toLocaleString("en-IN")
                                : "Not scheduled"
                        }
                    </p>

                    <p>Venue: {round.venue || "-"}</p>

                    <p>{round.description}</p>

                    <div className="form-actions">

                        <button
                            className="secondary-button"
                            onClick={() =>
                                setExpanded(
                                    expanded === round.id
                                        ? null
                                        : round.id
                                )
                            }
                        >
                            {expanded === round.id
                                ? "Hide Candidates"
                                : "View Candidates"}
                        </button>

                        {round.status === "SCHEDULED" && (

                            <>

                                <button
                                    className="secondary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() => setForm({ round })}
                                >
                                    Edit Round
                                </button>

                                <button
                                    className="primary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() => perform(() =>
                                        api.changeRoundStatus(
                                            round.id, "ONGOING"
                                        )
                                    )}
                                >
                                    Start Round
                                </button>

                                <button
                                    className="secondary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() => perform(() =>
                                        api.changeRoundStatus(
                                            round.id, "CANCELLED"
                                        )
                                    )}
                                >
                                    Cancel Round
                                </button>

                                <button
                                    className="secondary-button"
                                    disabled={busy || Boolean(form)}
                                    onClick={() => perform(() =>
                                        api.deleteRound(round.id)
                                    )}
                                >
                                    Delete Round
                                </button>

                            </>

                        )}

                        {round.status === "ONGOING" && (

                            <button
                                className="primary-button"
                                disabled={busy || Boolean(form)}
                                onClick={() => perform(() =>
                                    api.changeRoundStatus(
                                        round.id, "COMPLETED"
                                    )
                                )}
                            >
                                Complete Round
                            </button>

                        )}

                    </div>

                    {expanded === round.id && (

                        <CandidatePanel
                            round={round}
                            jobId={job.id}
                            onUpdated={refresh}
                        />

                    )}

                </article>

            ))}

        </section>
    );
}
