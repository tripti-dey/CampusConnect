import http from "./http";

export async function fetchDrives(params = {}, signal) {

    const response = await http.get("/drives", {
        params,
        signal
    });

    return response.data;
}

export async function fetchDrive(id) {

    const response = await http.get(`/drives/${id}`);

    return response.data.data;
}

export async function createDrive(data) {

    const response = await http.post("/drives", data);

    return response.data;
}

export async function updateDrive(id, data) {

    const response = await http.patch(
        `/drives/${id}`,
        data
    );

    return response.data;
}

export async function updateDriveStatus(id, status) {

    const response = await http.patch(
        `/drives/${id}/status`,
        { status }
    );

    return response.data;
}

export async function attachJob(driveId, jobId) {

    const response = await http.post(
        `/drives/${driveId}/jobs`,
        { jobId }
    );

    return response.data;
}

export async function detachJob(driveId, jobId) {

    const response = await http.delete(
        `/drives/${driveId}/jobs/${jobId}`
    );

    return response.data;
}

export async function fetchCompanies() {

    const companies = [];

    let page = 1;

    while (true) {

        const response = await http.get("/admin/companies", {
            params: {
                page,
                limit: 100
            }
        });

        companies.push(...response.data.data);

        if (
            !response.data.pagination ||
            page >= response.data.pagination.totalPages
        ) {
            break;
        }

        page++;
    }

    return companies;
}

export async function fetchCompanyJobs(companyId) {

    const jobs = [];

    let page = 1;

    while (true) {

        const response = await http.get("/admin/jobs", {
            params: {
                companyId,
                page,
                limit: 100
            }
        });

        jobs.push(...response.data.data);

        if (
            !response.data.pagination ||
            page >= response.data.pagination.totalPages
        ) {
            break;
        }

        page++;
    }

    return jobs;
}
