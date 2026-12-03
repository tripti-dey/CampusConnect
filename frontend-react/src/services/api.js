const API_BASE_URL = `${import.meta.env.BASE_URL}data`;

export async function apiRequest(endpoint, options = {}) {
    const response = await fetch(
        `${API_BASE_URL}/${endpoint}`,
        options
    );

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    return response.json();
}

export async function fetchJobs(options = {}) {
    const jobs = await apiRequest("jobs.json", options);

    if (!Array.isArray(jobs)) {
        throw new Error("Invalid jobs data.");
    }

    return jobs;
}

export async function fetchJobById(jobId) {
    const jobs = await fetchJobs();

    return jobs.find(
        job => job.id === Number(jobId)
    ) || null;
}
