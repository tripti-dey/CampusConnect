import http from "./http";

export async function fetchRounds(jobId, signal) {
    const response = await http.get(
        `/rounds/jobs/${jobId}`,
        { signal }
    );
    return response.data.data;
}

export async function createRound(jobId, data) {
    return (await http.post(
        `/rounds/jobs/${jobId}`, data
    )).data;
}

export async function updateRound(id, data) {
    return (await http.patch(
        `/rounds/${id}`, data
    )).data;
}

export async function deleteRound(id) {
    return (await http.delete(
        `/rounds/${id}`
    )).data;
}

export async function changeRoundStatus(id, status) {
    return (await http.patch(
        `/rounds/${id}/status`, { status }
    )).data;
}

export async function fetchCandidates(id, signal) {
    return (await http.get(
        `/rounds/${id}/candidates`,
        { signal }
    )).data.data;
}

export async function assignCandidate(id, applicationId) {
    return (await http.post(
        `/rounds/${id}/candidates`,
        { applicationId }
    )).data;
}

export async function evaluateCandidate(
    roundId, applicationId, data
) {
    return (await http.patch(
        `/rounds/${roundId}/candidates/${applicationId}/result`,
        data
    )).data;
}

export async function fetchStudentProgress(applicationId, signal) {
    return (await http.get(
        `/rounds/student/applications/${applicationId}`,
        { signal }
    )).data.data;
}

export async function fetchAdminRoundOverview(signal) {
    return (await http.get(
        "/rounds/admin/overview",
        { signal }
    )).data.data;
}
