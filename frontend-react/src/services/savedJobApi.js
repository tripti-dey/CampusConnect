import http from "./http";

export async function saveJob(jobId) {

    const response = await http.post(
        "/saved-jobs",
        { jobId: Number(jobId) }
    );

    return response.data;
}

export async function fetchSavedJobs(signal) {

    const response = await http.get(
        "/saved-jobs",
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid saved jobs response.");
    }

    return response.data.data;
}

export async function removeSavedJob(jobId) {

    const response = await http.delete(
        `/saved-jobs/${jobId}`
    );

    return response.data;
}
