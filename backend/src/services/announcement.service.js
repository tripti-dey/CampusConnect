import prisma from "../config/database.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

const includeAuthor = {
    author: {
        select: {
            fullName: true
        }
    }
};

export async function getAnnouncements() {

    return prisma.announcement.findMany({
        include: includeAuthor,
        orderBy: {
            createdAt: "desc"
        }
    });
}

export async function createAnnouncement(authorId, data) {

    return prisma.announcement.create({
        data: {
            authorId,
            title: data.title,
            message: data.message
        },
        include: includeAuthor
    });
}

export async function updateAnnouncement(id, data) {

    try {

        return await prisma.announcement.update({
            where: { id },
            data: {
                title: data.title,
                message: data.message
            },
            include: includeAuthor
        });

    } catch (error) {

        if (error.code === "P2025") {
            fail("Announcement not found", 404);
        }

        throw error;
    }
}

export async function deleteAnnouncement(id) {

    const result = await prisma.announcement.deleteMany({
        where: { id }
    });

    if (!result.count) {
        fail("Announcement not found", 404);
    }
}