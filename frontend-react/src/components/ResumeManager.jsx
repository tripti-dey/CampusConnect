import {
    useEffect,
    useState,
    useRef
} from "react";

import {
    fetchResume,
    uploadResume,
    deleteResume,
    fetchMyResumeFile,
    downloadPdf,
    getResumeError
} from "../services/resumeApi";

import "../resume.css";

export default function ResumeManager() {

    const [resume, setResume] = useState(null);
    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [previewUrl, setPreviewUrl] = useState("");
    const [version, setVersion] = useState(0);

    const inputRef = useRef(null);
    const actionLock = useRef(false);

    useEffect(() => {

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        fetchResume(controller.signal)

            .then(data => {

                if (active) setResume(data);

            })

            .catch(async error => {

                const text = await getResumeError(error);

                if (active) setError(text);

            })

            .finally(() => {

                if (active) setLoading(false);

            });

        return () => {

            active = false;
            controller.abort();

        };

    }, [version]);

    useEffect(() => {

        return () => {

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }

        };

    }, [previewUrl]);

    function handleFileChange(event) {

        const selected = event.target.files?.[0];

        setError("");
        setMessage("");
        setFile(null);

        if (!selected) return;

        if (
            !selected.name.toLowerCase().endsWith(".pdf") ||
            (
                selected.type &&
                selected.type !== "application/pdf"
            )
        ) {

            setError("Only PDF files are allowed.");
            event.target.value = "";
            return;
        }

        if (selected.size > 5 * 1024 * 1024) {

            setError("Resume must not exceed 5 MB.");
            event.target.value = "";
            return;
        }

        if (selected.size === 0) {

            setError("The selected file is empty.");
            event.target.value = "";
            return;
        }

        setFile(selected);
    }

    async function executeAction(action) {

        if (actionLock.current) return;

        actionLock.current = true;
        setBusy(true);
        setError("");
        setMessage("");

        try {

            await action();

        } catch (error) {

            setError(await getResumeError(error));

        } finally {

            actionLock.current = false;
            setBusy(false);
        }
    }

    async function handleUpload(event) {

        event.preventDefault();

        if (!file) {

            setError("Please select a PDF resume.");
            return;
        }

        if (
            resume?.hasResume &&
            !window.confirm("Replace your existing resume?")
        ) {
            return;
        }

        await executeAction(async () => {

            const data = await uploadResume(file);

            setResume(data);
            setFile(null);
            setPreviewUrl("");

            if (inputRef.current) {
                inputRef.current.value = "";
            }

            setMessage("Resume uploaded successfully.");

        });
    }

    async function handlePreview() {

        await executeAction(async () => {

            const blob = await fetchMyResumeFile(false);

            setPreviewUrl(URL.createObjectURL(blob));

        });
    }

    async function handleDownload() {

        await executeAction(async () => {

            const blob = await fetchMyResumeFile(true);

            downloadPdf(
                blob,
                resume?.resumeOriginalName || "resume.pdf"
            );

        });
    }

    async function handleDelete() {

        if (!window.confirm("Delete your resume permanently?")) {
            return;
        }

        await executeAction(async () => {

            const data = await deleteResume();

            setResume(data);
            setPreviewUrl("");

            setMessage("Resume deleted successfully.");

        });
    }

    function formatSize(bytes) {

        if (bytes == null) return "-";

        if (bytes >= 1024 * 1024) {

            return (
                bytes / (1024 * 1024)
            ).toFixed(2) + " MB";
        }

        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (

        <section className="card resume-manager">

            <h2>Resume Management</h2>

            <p>
                Upload and manage your resume for
                campus recruitment opportunities.
            </p>

            {message && (
                <p className="resume-success" role="status">
                    {message}
                </p>
            )}

            {error && (
                <p className="resume-error" role="alert">
                    {error}
                </p>
            )}

            {loading ? (

                <p>Loading resume information...</p>

            ) : !resume ? (

                <button
                    className="secondary-button"
                    onClick={() =>
                        setVersion(previous => previous + 1)
                    }
                >
                    Retry
                </button>

            ) : (

                <>

                    {resume.hasResume ? (

                        <div className="resume-file-card">

                            <div className="resume-file-icon">
                                PDF
                            </div>

                            <div className="resume-file-info">

                                <h3>
                                    {resume.resumeOriginalName}
                                </h3>

                                <p>
                                    {formatSize(resume.resumeSize)}
                                </p>

                                <small>
                                    Uploaded:{" "}
                                    {resume.resumeUploadedAt
                                        ? new Date(
                                            resume.resumeUploadedAt
                                        ).toLocaleString("en-IN")
                                        : "-"}
                                </small>

                            </div>

                        </div>

                    ) : (

                        <div className="resume-empty">

                            <h3>No resume uploaded</h3>

                            <p>
                                Select your PDF resume below.
                            </p>

                        </div>

                    )}

                    {resume.hasResume && (

                        <div className="resume-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                disabled={busy}
                                onClick={handlePreview}
                            >
                                Preview Resume
                            </button>

                            <button
                                type="button"
                                className="secondary-button"
                                disabled={busy}
                                onClick={handleDownload}
                            >
                                Download Resume
                            </button>

                            <button
                                type="button"
                                className="resume-delete-button"
                                disabled={busy}
                                onClick={handleDelete}
                            >
                                Delete Resume
                            </button>

                        </div>

                    )}

                    <form
                        className="resume-upload-form"
                        onSubmit={handleUpload}
                    >

                        <label htmlFor="resume-file">

                            {resume.hasResume
                                ? "Replace Resume"
                                : "Upload Resume"}

                        </label>

                        <input
                            id="resume-file"
                            ref={inputRef}
                            type="file"
                            accept=".pdf,application/pdf"
                            disabled={busy}
                            onChange={handleFileChange}
                        />

                        <small>
                            PDF only. Maximum size: 5 MB.
                        </small>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={busy || !file}
                        >
                            {busy
                                ? "Please wait..."
                                : resume.hasResume
                                    ? "Replace Resume"
                                    : "Upload Resume"}
                        </button>

                    </form>

                    {previewUrl && (

                        <div className="resume-preview">

                            <div className="resume-preview-header">

                                <h3>Resume Preview</h3>

                                <button
                                    className="secondary-button"
                                    onClick={() => setPreviewUrl("")}
                                >
                                    Close Preview
                                </button>

                            </div>

                            <iframe
                                src={previewUrl}
                                title="My Resume Preview"
                            />

                        </div>

                    )}

                </>

            )}

        </section>
    );
}
