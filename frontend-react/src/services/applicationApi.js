import http from "./http";

export async function applyForJob(jobId) {

    const response = await http.post(
        "/applications",
        { jobId: Number(jobId) }
    );

    return response.data;
}

export async function fetchApplications(signal) {

    const response = await http.get(
        "/applications/me",
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid applications response.");
    }

    return response.data.data;
}

export async function withdrawApplication(applicationId) {

    const response = await http.patch(
        `/applications/${applicationId}/withdraw`
    );

    return response.data;
}
