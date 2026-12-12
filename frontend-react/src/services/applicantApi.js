import http from "./http";

export async function fetchJobApplicants(jobId, signal) {

    const response = await http.get(
        `/jobs/${jobId}/applications`,
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid applicants response.");
    }

    return response.data.data;
}

export async function updateApplicantStatus(
    applicationId,
    status
) {

    const response = await http.patch(
        `/applications/${applicationId}/status`,
        { status }
    );

    return response.data;
}
