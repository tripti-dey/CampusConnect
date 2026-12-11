import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import prisma from "../config/database.js";

const databaseName = decodeURIComponent(
    new URL(process.env.DATABASE_URL).pathname.slice(1)
);

const storageFolder =
    databaseName === "campusconnect_test"
        ? "test-resumes"
        : "resumes";

const STORAGE_DIR = fileURLToPath(
    new URL(
        "../../storage/" + storageFolder + "/",
        import.meta.url
    )
);

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function formatResume(student) {
    return {
        hasResume: Boolean(student.resumeFileName),
        resumeUrl: student.resumeUrl,
        resumeOriginalName: student.resumeOriginalName,
        resumeSize: student.resumeSize,
        resumeUploadedAt: student.resumeUploadedAt
    };
}

function getFilePath(fileName) {
    if (
        !fileName ||
        !/^[a-f0-9-]{36}\.pdf$/i.test(fileName)
    ) {
        throw createError("Invalid stored filename", 500);
    }

    return path.join(STORAGE_DIR, fileName);
}

async function removeFile(fileName) {
    if (!fileName) return;

    try {
        await fs.unlink(getFilePath(fileName));
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Resume cleanup failed:", error);
        }
    }
}

async function findStudent(studentId) {
    const student = await prisma.student.findUnique({
        where: { id: studentId }
    });

    if (!student) {
        throw createError("Student not found", 404);
    }

    return student;
}

export async function getResume(studentId) {
    const student = await findStudent(studentId);

    return formatResume(student);
}

export async function saveResume(studentId, file) {
    const student = await findStudent(studentId);

    if (!file || !file.buffer) {
        throw createError("Resume file is required", 400);
    }

    const originalName = path.basename(
        file.originalname.replace(/\\/g, "/")
    ).replace(/[\x00-\x1F\x7F]/g, "");

    if (!originalName || originalName.length > 191) {
        throw createError("Invalid resume filename", 400);
    }

    await fs.mkdir(STORAGE_DIR, {
        recursive: true
    });

    const fileName = randomUUID() + ".pdf";

    await fs.writeFile(
        getFilePath(fileName),
        file.buffer,
        { flag: "wx" }
    );

    const resumeData = {
        resumeUrl:
            "/api/resumes/students/" + studentId + "/file",
        resumeFileName: fileName,
        resumeOriginalName: originalName,
        resumeSize: file.size,
        resumeUploadedAt: new Date()
    };

    try {
        const result = await prisma.student.updateMany({
            where: {
                id: studentId,
                resumeFileName: student.resumeFileName
            },
            data: resumeData
        });

        if (result.count !== 1) {
            throw createError(
                "Resume changed. Please try again.",
                409
            );
        }

    } catch (error) {
        await removeFile(fileName);
        throw error;
    }

    await removeFile(student.resumeFileName);

    return formatResume(resumeData);
}

export async function deleteResume(studentId) {
    const student = await findStudent(studentId);

    if (!student.resumeFileName) {
        throw createError("Resume not found", 404);
    }

    const result = await prisma.student.updateMany({
        where: {
            id: studentId,
            resumeFileName: student.resumeFileName
        },
        data: {
            resumeUrl: null,
            resumeFileName: null,
            resumeOriginalName: null,
            resumeSize: null,
            resumeUploadedAt: null
        }
    });

    if (result.count !== 1) {
        throw createError(
            "Resume changed. Please try again.",
            409
        );
    }

    await removeFile(student.resumeFileName);

    return {
        hasResume: false,
        resumeUrl: null,
        resumeOriginalName: null,
        resumeSize: null,
        resumeUploadedAt: null
    };
}

export async function getResumeFile(studentId) {
    const student = await findStudent(studentId);

    if (!student.resumeFileName) {
        throw createError("Resume not found", 404);
    }

    const filePath = getFilePath(student.resumeFileName);

    try {
        await fs.access(filePath);
    } catch (error) {
        if (error.code === "ENOENT") {
            throw createError("Resume file not found", 404);
        }

        throw error;
    }

    return {
        filePath,
        originalName: student.resumeOriginalName
    };
}

export async function getAuthorizedResumeFile(user, studentId) {

    if (user.role === "STUDENT") {

        if (user.studentId !== studentId) {
            throw createError("Resume not found", 404);
        }

    } else if (user.role === "RECRUITER") {

        const application = await prisma.application.findFirst({
            where: {
                studentId: studentId,

                status: {
                    not: "WITHDRAWN"
                },

                job: {
                    recruiterId: user.recruiterId
                }
            },

            select: {
                id: true
            }
        });

        if (!application) {
            throw createError("Resume not found", 404);
        }

    } else {
        throw createError("Access denied", 403);
    }

    return getResumeFile(studentId);
}
