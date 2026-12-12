import http from "./http";

function endpoint(resource) {
    return resource === "announcements"
        ? "/announcements"
        : `/admin/${resource}`;
}

export async function listRecords(resource, params, signal) {

    const response = await http.get(endpoint(resource), {
        params,
        signal
    });

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid records response.");
    }

    return response.data;
}

export async function createRecord(resource, data) {

    const response = await http.post(
        endpoint(resource),
        data
    );

    return response.data;
}

export async function updateRecord(resource, id, data) {

    const response = await http.patch(
        `${endpoint(resource)}/${id}`,
        data
    );

    return response.data;
}

export async function changeRecordStatus(resource, id, status) {

    const response = await http.patch(
        `${endpoint(resource)}/${id}/status`,
        { status }
    );

    return response.data;
}

export async function deleteRecord(resource, id) {

    const response = await http.delete(
        `${endpoint(resource)}/${id}`
    );

    return response.data;
}

export async function downloadStudentTemplate(format) {

    const response = await http.get(
        "/admin/student-import/template",
        {
            params: { format },
            responseType: "blob"
        }
    );

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");

    link.href = url;
    link.download = `student-template.${format}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importStudents(file) {

    const data = new FormData();

    data.append("file", file);

    const response = await http.post(
        "/admin/student-import",
        data,
        { timeout: 180000 }
    );

    return response.data.data;
}
