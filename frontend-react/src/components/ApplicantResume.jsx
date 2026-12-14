import {
    useEffect,
    useState,
    useRef
} from "react";

import {
    fetchApplicantResume,
    downloadPdf,
    getResumeError
} from "../services/resumeApi";

import "../resume.css";

export default function ApplicantResume({ student }) {

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");

    const actionLock = useRef(false);

    useEffect(() => {

        return () => {

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }

        };

    }, [previewUrl]);

    async function handleResume(download) {

        if (actionLock.current) return;

        actionLock.current = true;
        setBusy(true);
        setError("");

        try {

            const blob = await fetchApplicantResume(
                student.id,
                download
            );

            if (download) {

                downloadPdf(
                    blob,
                    `${student.rollNumber || student.id}_Resume.pdf`
                );

            } else {

                setPreviewUrl(
                    URL.createObjectURL(blob)
                );

            }

        } catch (error) {

            setError(await getResumeError(error));

        } finally {

            actionLock.current = false;
            setBusy(false);
        }
    }

    if (!student?.resumeUrl) {

        return (

            <div className="applicant-resume">

                <strong>Resume:</strong>

                <p>Not uploaded</p>

            </div>

        );
    }

    return (

        <div className="applicant-resume">

            <h3>Applicant Resume</h3>

            <p>Resume uploaded</p>

            {error && (
                <p className="resume-error" role="alert">
                    {error}
                </p>
            )}

            <div className="resume-actions">

                <button
                    type="button"
                    className="secondary-button"
                    disabled={busy}
                    onClick={() => handleResume(false)}
                >
                    Preview Resume
                </button>

                <button
                    type="button"
                    className="primary-button"
                    disabled={busy}
                    onClick={() => handleResume(true)}
                >
                    Download Resume
                </button>

            </div>

            {busy && <p>Loading resume...</p>}

            {previewUrl && (

                <div className="resume-preview">

                    <div className="resume-preview-header">

                        <h3>Applicant Resume Preview</h3>

                        <button
                            className="secondary-button"
                            onClick={() => setPreviewUrl("")}
                        >
                            Close Preview
                        </button>

                    </div>

                    <iframe
                        src={previewUrl}
                        title="Applicant Resume Preview"
                    />

                </div>

            )}

        </div>
    );
}
