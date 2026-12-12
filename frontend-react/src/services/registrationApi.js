import http from "./http";

export async function registerAccount(role, data) {

    const endpoints = {
        STUDENT: "/auth/register/student",
        RECRUITER: "/auth/register/recruiter"
    };

    if (!endpoints[role]) {
        throw new Error("Invalid registration role.");
    }

    const response = await http.post(
        endpoints[role],
        data
    );

    return response.data;
}