import http from "./http";

export async function fetchRecruiterDashboard(signal) {

    const response = await http.get(
        "/recruiters/dashboard",
        { signal }
    );

    if (!response.data.data) {
        throw new Error("Invalid dashboard response.");
    }

    return response.data.data;
}

export async function fetchRecruiterJobs(signal) {

    const response = await http.get(
        "/recruiters/jobs",
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid jobs response.");
    }

    return response.data.data;
}

export async function createJob(data) {

    const response = await http.post(
        "/jobs",
        data
    );

    return response.data;
}

export async function updateJob(jobId, data) {

    const response = await http.patch(
        `/jobs/${jobId}`,
        data
    );

    return response.data;
}

export async function updateJobStatus(jobId, status) {

    const response = await http.patch(
        `/jobs/${jobId}/status`,
        { status }
    );

    return response.data;
}
