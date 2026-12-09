import prisma from "../config/database.js";

// Create a notification
export async function createNotification(userId, title, message, db = prisma) {
    return db.notification.create({
        data: {
            userId,
            title,
            message
        }
    });
}

// Get latest notifications
export async function getNotifications(userId) {
    return prisma.notification.findMany({
        where: {
            userId
        },
        orderBy: {
            id: "desc"
        },
        take: 50
    });
}

// Count unread notifications
export async function getUnreadCount(userId) {
    return prisma.notification.count({
        where: {
            userId,
            isRead: false
        }
    });
}

// Mark one notification as read
export async function markAsRead(userId, notificationId) {
    return prisma.notification.updateMany({
        where: {
            id: notificationId,
            userId
        },
        data: {
            isRead: true
        }
    });
}

// Mark all notifications as read
export async function markAllAsRead(userId) {
    return prisma.notification.updateMany({
        where: {
            userId,
            isRead: false
        },
        data: {
            isRead: true
        }
    });
}

// Create notifications for multiple users
export async function createBulkNotifications(userIds, title, message, db = prisma) {
    if (userIds.length === 0) {
        return { count: 0 };
    }

    return db.notification.createMany({
        data: userIds.map(userId => ({
            userId,
            title,
            message
        }))
    });
}
