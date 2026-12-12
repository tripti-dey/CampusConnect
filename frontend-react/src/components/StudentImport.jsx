import { useState } from "react";

import {
    downloadStudentTemplate,
    importStudents
} from "../services/adminManagementApi";

import { getApiError } from "../services/http";

export default function StudentImport() {

    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    async function download(format) {

        setBusy(true);
        setError("");

        try {
            await downloadStudentTemplate(format);
        } catch (err) {
            setError(getApiError(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleImport(event) {

        event.preventDefault();

        if (busy) return;

        setError("");

        if (!file) {
            setError("Select a CSV or Excel file.");
            return;
        }

        if (!/\.(csv|xlsx)$/i.test(file.name)) {
            setError("Only CSV and XLSX files are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Maximum file size is 2 MB.");
            return;
        }

        if (!window.confirm("Import students from this file?")) {
            return;
        }

        setResult(null);
        setBusy(true);

        try {

            const data = await importStudents(file);

            setResult(data);

        } catch (err) {

            setError(getApiError(err));

        } finally {

            setBusy(false);
        }
    }

    return (

        <article className="card">

            <h2>Bulk Student Import</h2>

            <p>
                Download a template and enter up to
                200 student records.
            </p>

            <div className="form-actions">

                <button
                    className="secondary-button"
                    disabled={busy}
                    onClick={() => download("csv")}
                >
                    Download CSV Template
                </button>

                <button
                    className="secondary-button"
                    disabled={busy}
                    onClick={() => download("xlsx")}
                >
                    Download Excel Template
                </button>

            </div>

            <form onSubmit={handleImport}>

                <label>
                    Select Student File

                    <input
                        type="file"
                        accept=".csv,.xlsx"
                        disabled={busy}
                        onChange={event =>
                            setFile(event.target.files[0] || null)
                        }
                    />
                </label>

                {file && <p>Selected: {file.name}</p>}

                <button
                    className="primary-button"
                    disabled={busy || !file}
                    type="submit"
                >
                    {busy ? "Processing..." : "Import Students"}
                </button>

            </form>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {result && (

                <section>

                    <h2>Import Results</h2>

                    <p>
                        Temporary passwords are confidential.
                        Record them securely before leaving this panel.
                    </p>

                    <pre style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        padding: "15px",
                        border: "1px solid #3f3f46",
                        borderRadius: "8px"
                    }}>
                        {JSON.stringify(result, null, 2)}
                    </pre>

                    <button
                        className="secondary-button"
                        onClick={() => setResult(null)}
                    >
                        Clear Import Results
                    </button>

                </section>

            )}

        </article>

    );
}
