import http from "./http";

export async function forgotPassword(email) {
    const response = await http.post(
        "/auth/forgot-password",
        { email }
    );

    return response.data;
}

export async function resetPassword(data) {
    const response = await http.post(
        "/auth/reset-password",
        data
    );

    return response.data;
}

export async function changePassword(data) {
    const response = await http.patch(
        "/auth/change-password",
        data
    );

    return response.data;
}

export function validateNewPassword(password, confirmPassword) {
    if ([...password].length < 8) {
        return "Password must contain at least 8 characters.";
    }

    if (new TextEncoder().encode(password).length > 72) {
        return "Password must not exceed 72 bytes.";
    }

    if (password !== confirmPassword) {
        return "Passwords do not match.";
    }

    return "";
}