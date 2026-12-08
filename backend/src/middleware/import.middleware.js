import multer from "multer";
import path from "node:path";

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    },

    fileFilter(req, file, callback) {
        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        if (![".csv", ".xlsx"].includes(extension)) {
            return callback(
                new Error("Only CSV and XLSX files are allowed")
            );
        }

        callback(null, true);
    }
});

export function uploadStudentFile(req, res, next) {
    upload.single("file")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a student file"
            });
        }

        next();
    });
}