import http from "./http";

export async function fetchJobs(filters = {}, signal) {

    const params = Object.fromEntries(
        Object.entries(filters).filter(
            ([, value]) => String(value).trim() !== ""
        )
    );

    const response = await http.get("/jobs", {
        params,
        signal
    });

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid jobs response.");
    }

    return response.data.data;
}

export async function fetchJobById(jobId) {

    const response = await http.get(`/jobs/${jobId}`);

    return response.data.data;
}

export async function fetchEligibleJobs(signal) {

    const response = await http.get(
        "/students/eligible-jobs",
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid eligibility response.");
    }

    return response.data.data;
}
