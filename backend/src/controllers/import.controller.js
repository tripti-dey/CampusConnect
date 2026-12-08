import {
    importStudentFile,
    createCSVTemplate,
    createExcelTemplate
} from "../services/import.service.js";

export async function importStudents(req, res, next) {
    try {
        const result = await importStudentFile(req.file);

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            message: "Student import completed",
            data: result
        });
    } catch (error) {
        next(error);
    }
}

export async function downloadTemplate(req, res, next) {
    try {
        const format = String(
            req.query.format || "csv"
        ).toLowerCase();

        if (format === "csv") {
            res.setHeader(
                "Content-Type",
                "text/csv; charset=utf-8"
            );

            res.setHeader(
                "Content-Disposition",
                'attachment; filename="student-template.csv"'
            );

            return res.send(createCSVTemplate());
        }

        if (format === "xlsx") {
            const buffer = await createExcelTemplate();

            res.setHeader(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            );

            res.setHeader(
                "Content-Disposition",
                'attachment; filename="student-template.xlsx"'
            );

            return res.send(buffer);
        }

        return res.status(400).json({
            success: false,
            message: "Format must be csv or xlsx"
        });

    } catch (error) {
        next(error);
    }
}