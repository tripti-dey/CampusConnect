import http from "./http";

export async function fetchNotifications(signal) {

    const response = await http.get("/notifications", {
        signal
    });

    if (!Array.isArray(response.data.data)) {
        throw new Error("Invalid notification response");
    }

    return response.data.data;
}

export async function fetchUnreadCount(signal) {

    const response = await http.get(
        "/notifications/unread-count",
        { signal }
    );

    const count = response.data.count;

    if (!Number.isInteger(count) || count < 0) {
        throw new Error("Invalid unread count");
    }

    return count;
}

export async function markNotificationRead(id) {

    const response = await http.patch(
        `/notifications/${id}/read`
    );

    return response.data;
}

export async function markAllNotificationsRead() {

    const response = await http.patch(
        "/notifications/read-all"
    );

    return response.data;
}
