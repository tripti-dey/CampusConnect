import http from "./http";

function getMetadata(response) {

    const data = response.data.data;

    if (
        !response.data.success ||
        typeof data?.hasResume !== "boolean"
    ) {
        throw new Error("Invalid resume response.");
    }

    return data;
}

export async function fetchResume(signal) {

    const response = await http.get("/resumes/me", {
        signal
    });

    return getMetadata(response);
}

export async function uploadResume(file) {

    const formData = new FormData();

    formData.append("resume", file);

    const response = await http.post(
        "/resumes/me",
        formData
    );

    return getMetadata(response);
}

export async function deleteResume() {

    const response = await http.delete("/resumes/me");

    return getMetadata(response);
}

export async function fetchMyResumeFile(download = false) {

    const response = await http.get(
        download
            ? "/resumes/me/download"
            : "/resumes/me/file",
        {
            responseType: "blob",
            headers: {
                Accept: "application/pdf"
            }
        }
    );

    return validatePdf(response.data);
}

export async function fetchApplicantResume(
    studentId,
    download = false
) {

    if (!Number.isInteger(studentId) || studentId <= 0) {
        throw new Error("Invalid student ID.");
    }

    const response = await http.get(
        `/resumes/students/${studentId}/file`,
        {
            params: download
                ? { download: "true" }
                : {},
            responseType: "blob",
            headers: {
                Accept: "application/pdf"
            }
        }
    );

    return validatePdf(response.data);
}

function validatePdf(blob) {

    if (
        !(blob instanceof Blob) ||
        blob.type !== "application/pdf" ||
        blob.size === 0
    ) {
        throw new Error("Invalid PDF response.");
    }

    return blob;
}

export function downloadPdf(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename || "resume.pdf";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}

export async function getResumeError(error) {

    const data = error.response?.data;

    if (data instanceof Blob) {

        try {

            const parsed = JSON.parse(await data.text());

            if (parsed.message) return parsed.message;

        } catch {
            // Use fallback message.
        }
    }

    if (data?.message) return data.message;

    if (error.response?.status === 404) {
        return "Resume not found or access unavailable.";
    }

    if (error.response?.status === 403) {
        return "You are not authorized to access this resume.";
    }

    if (error.response?.status === 413) {
        return "Resume must not exceed 5 MB.";
    }

    return error.message || "Resume operation failed.";
}
