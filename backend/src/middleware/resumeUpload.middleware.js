import multer from "multer";
import path from "node:path";

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: MAX_RESUME_SIZE,
        files: 1,
        fields: 0
    },

    fileFilter: (req, file, callback) => {
        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        if (
            extension !== ".pdf" ||
            file.mimetype !== "application/pdf"
        ) {
            const error = new Error(
                "Only PDF resumes are allowed"
            );

            error.statusCode = 400;

            return callback(error);
        }

        callback(null, true);
    }
});

export function uploadResume(req, res, next) {
    upload.single("resume")(req, res, (error) => {

        if (error instanceof multer.MulterError) {

            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    success: false,
                    message: "Resume size cannot exceed 5 MB"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Invalid resume upload"
            });
        }

        if (error) {
            return next(error);
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF resume"
            });
        }

        const buffer = req.file.buffer;

        const hasPdfHeader =
            buffer.subarray(0, 5).toString() === "%PDF-";

        const hasPdfEnding =
            buffer.subarray(-1024)
                .toString()
                .trimEnd()
                .endsWith("%%EOF");

        if (!hasPdfHeader || !hasPdfEnding) {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file"
            });
        }

        next();
    });
}
