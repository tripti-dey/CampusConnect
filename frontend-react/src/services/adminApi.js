import http from "./http";

export async function fetchAdminDashboard(signal) {

    const response = await http.get(
        "/admin/dashboard",
        { signal }
    );

    const data = response.data.data;

    if (!data || typeof data.totalStudents !== "number") {
        throw new Error("Invalid admin dashboard response.");
    }

    return data;
}

export async function fetchAnnouncements(signal) {

    const response = await http.get(
        "/announcements",
        { signal }
    );

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid announcements response.");
    }

    return response.data.data;
}
