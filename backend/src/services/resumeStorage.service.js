import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import supabase, {
    useCloudStorage,
    resumeBucket
} from "../config/supabase.js";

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

function validateFileName(fileName) {
    if (
        !fileName ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.pdf$/i.test(fileName)
    ) {
        throw createError("Invalid stored filename", 500);
    }
}

function getFilePath(fileName) {
    validateFileName(fileName);
    return path.join(STORAGE_DIR, fileName);
}

export async function uploadResumeFile(fileName, buffer) {
    validateFileName(fileName);

    if (
        !Buffer.isBuffer(buffer) ||
        buffer.length === 0 ||
        buffer.length > 5 * 1024 * 1024
    ) {
        throw createError("Invalid resume file size", 400);
    }

    if (useCloudStorage) {
        const { error } = await supabase.storage
            .from(resumeBucket)
            .upload(fileName, buffer, {
                contentType: "application/pdf",
                upsert: false
            });

        if (error) {
            console.error("Cloud resume upload failed:", {
    bucket: resumeBucket,
    status: error.statusCode || error.status,
    name: error.name,
    message: error.message
});
            throw createError(
                "Resume storage unavailable",
                503
            );
        }

        return;
    }

    await fs.mkdir(STORAGE_DIR, {
        recursive: true
    });

    await fs.writeFile(
        getFilePath(fileName),
        buffer,
        { flag: "wx" }
    );
}

export async function readResumeFile(fileName) {
    validateFileName(fileName);

    if (useCloudStorage) {
        const { data, error } = await supabase.storage
            .from(resumeBucket)
            .download(fileName);

        if (error) {
            const status = Number(
                error.statusCode || error.status
            );

            if (status === 404) {
                throw createError(
                    "Resume file not found",
                    404
                );
            }

            console.error("Cloud resume retrieval failed");

            throw createError(
                "Resume storage unavailable",
                503
            );
        }

        return Buffer.from(await data.arrayBuffer());
    }

    try {
        return await fs.readFile(
            getFilePath(fileName)
        );
    } catch (error) {
        if (error.code === "ENOENT") {
            throw createError(
                "Resume file not found",
                404
            );
        }

        throw error;
    }
}

export async function removeResumeFile(fileName) {
    if (!fileName) return;

    validateFileName(fileName);

    if (useCloudStorage) {
        const { error } = await supabase.storage
            .from(resumeBucket)
            .remove([fileName]);

        if (error) {
            throw createError(
                "Cloud resume deletion failed",
                503
            );
        }

        return;
    }

    try {
        await fs.unlink(getFilePath(fileName));
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}


