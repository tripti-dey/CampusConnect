import axios from "axios";

export const TOKEN_KEY = "campusconnect_access_token";

const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 30000,
    headers: {
        Accept: "application/json"
    }
});

http.interceptors.request.use((config) => {

    const token = sessionStorage.getItem(TOKEN_KEY);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export function saveToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
    sessionStorage.removeItem(TOKEN_KEY);
}

export function getApiError(error) {

    if (error.code === "ECONNABORTED") {
        return "Request timed out. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server.";
    }

    return error.response.data?.message ||
        "Something went wrong. Please try again.";
}

export default http;