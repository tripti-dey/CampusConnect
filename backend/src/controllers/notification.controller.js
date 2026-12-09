import * as notificationService from "../services/notification.service.js";

// GET /api/notifications
export async function getNotifications(req, res, next) {
    try {
        const notifications =
            await notificationService.getNotifications(req.user.id);

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });
    } catch (error) {
        next(error);
    }
}

// GET /api/notifications/unread-count
export async function getUnreadCount(req, res, next) {
    try {
        const count =
            await notificationService.getUnreadCount(req.user.id);

        res.status(200).json({
            success: true,
            count
        });
    } catch (error) {
        next(error);
    }
}

// PATCH /api/notifications/:id/read
export async function markAsRead(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        const result =
            await notificationService.markAsRead(req.user.id, id);

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });
    } catch (error) {
        next(error);
    }
}

// PATCH /api/notifications/read-all
export async function markAllAsRead(req, res, next) {
    try {
        const result =
            await notificationService.markAllAsRead(req.user.id);

        res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            count: result.count
        });
    } catch (error) {
        next(error);
    }
}
