import http from "./http";

export async function loginUser(credentials) {

    const response = await http.post(
        "/auth/login",
        credentials
    );

    return response.data;
}

export async function getCurrentUser() {

    const response = await http.get("/auth/me");

    return response.data;
}