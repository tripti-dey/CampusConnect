import http from "./http";

export async function fetchStudentProfile(signal) {

    const response = await http.get(
        "/students/profile",
        { signal }
    );

    const profile =
        response.data.data ??
        response.data.user;

    if (!profile?.id) {
        throw new Error("Invalid student profile response.");
    }

    return profile;
}

export async function fetchStudentDashboard(signal) {

    const response = await http.get(
        "/students/dashboard",
        { signal }
    );

    const dashboard = response.data.data;

    if (
        !dashboard ||
        typeof dashboard.totalApplications !== "number"
    ) {
        throw new Error("Invalid dashboard response.");
    }

    return dashboard;
}

export async function updateStudentProfile(data) {

    const response = await http.patch(
        "/students/profile",
        data
    );

    return response.data;
}
