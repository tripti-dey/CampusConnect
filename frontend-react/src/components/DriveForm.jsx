import { useEffect, useState, useRef } from "react";

import {
    fetchCompanies,
    createDrive,
    updateDrive
} from "../services/driveApi";

import { getApiError } from "../services/http";

function localDateTime(value) {

    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const local = new Date(
        date.getTime() -
        date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
}

export default function DriveForm({
    drive,
    onSuccess,
    onCancel
}) {

    const editing = Boolean(drive);

    const [companies, setCompanies] = useState([]);

    const [loading, setLoading] = useState(true);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const lock = useRef(false);

    const [data, setData] = useState({

        companyId: drive?.companyId ?? "",

        title: drive?.title ?? "",

        description: drive?.description ?? "",

        venue: drive?.venue ?? "",

        registrationStart: localDateTime(
            drive?.registrationStart
        ),

        registrationEnd: localDateTime(
            drive?.registrationEnd
        ),

        driveDate: localDateTime(
            drive?.driveDate
        ),

        instructions: drive?.instructions ?? ""
    });

    useEffect(() => {

        let active = true;

        fetchCompanies()
            .then(result => {
                if (active) setCompanies(result);
            })
            .catch(err => {
                if (active) setError(getApiError(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, []);

    function update(event) {

        const { name, value } = event.target;

        setData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function submit(event) {

        event.preventDefault();

        if (lock.current) return;

        setError("");

        const start = new Date(data.registrationStart);
        const end = new Date(data.registrationEnd);
        const date = new Date(data.driveDate);

        if (
            [start, end, date].some(
                value => Number.isNaN(value.getTime())
            )
        ) {

            setError("Enter valid dates.");
            return;
        }

        if (start >= end || end > date) {

            setError(
                "Registration start must be before registration end, and registration must end before or on the drive date."
            );

            return;
        }

        const payload = {

            title: data.title.trim(),

            description: data.description.trim(),

            venue: data.venue.trim(),

            registrationStart: start.toISOString(),

            registrationEnd: end.toISOString(),

            driveDate: date.toISOString(),

            instructions: data.instructions.trim()
        };

        if (!editing) {

            payload.companyId = Number(data.companyId);
        }

        lock.current = true;
        setBusy(true);

        try {

            const response = editing

                ? await updateDrive(drive.id, payload)

                : await createDrive(payload);

            if (response.success !== true) {

                throw new Error(
                    response.message || "Unable to save drive."
                );
            }

            onSuccess(
                editing
                    ? "Placement drive updated."
                    : "Placement drive created."
            );

        } catch (err) {

            const errors = err.response?.data?.errors;

            setError(
                Array.isArray(errors)
                    ? errors.map(
                        item => item.msg || item.message
                    ).join("; ")
                    : getApiError(err)
            );

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }

    return (

        <article className="card">

            <h2>
                {editing
                    ? "Edit Placement Drive"
                    : "Create Placement Drive"}
            </h2>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            <form onSubmit={submit}>

                <fieldset
                    disabled={busy || loading}
                    style={{ border: 0, padding: 0 }}
                >

                    <div className="form-grid">

                        <label>

                            Company

                            <select
                                name="companyId"
                                value={data.companyId}
                                onChange={update}
                                required
                                disabled={editing}
                            >

                                <option value="">
                                    Select Company
                                </option>

                                {companies.map(company => (

                                    <option
                                        key={company.id}
                                        value={company.id}
                                    >
                                        {company.name}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Drive Title

                            <input
                                name="title"
                                value={data.title}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Venue

                            <input
                                name="venue"
                                value={data.venue}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Registration Start

                            <input
                                type="datetime-local"
                                name="registrationStart"
                                value={data.registrationStart}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Registration End

                            <input
                                type="datetime-local"
                                name="registrationEnd"
                                value={data.registrationEnd}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Drive Date and Time

                            <input
                                type="datetime-local"
                                name="driveDate"
                                value={data.driveDate}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Description

                            <textarea
                                name="description"
                                rows={4}
                                value={data.description}
                                onChange={update}
                                required
                            />

                        </label>

                        <label>

                            Instructions

                            <textarea
                                name="instructions"
                                rows={4}
                                value={data.instructions}
                                onChange={update}
                            />

                        </label>

                    </div>

                    <p>
                        Dates are entered in your local timezone.
                    </p>

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="primary-button"
                        >
                            {busy ? "Saving..." : "Save Drive"}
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
