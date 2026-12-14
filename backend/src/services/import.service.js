import ExcelJS from "exceljs";
import { parse } from "csv-parse/sync";
import { randomBytes } from "node:crypto";
import path from "node:path";

import { registerStudent } from "./auth.service.js";

const requiredHeaders = [
    "fullName",
    "email",
    "phone",
    "rollNumber",
    "college",
    "branch",
    "cgpa",
    "graduationYear",
    "backlogs"
];

const optionalHeaders = [
    "skills",
    "github",
    "linkedin"
];

const headers = [
    ...requiredHeaders,
    ...optionalHeaders
];

const allowedBranches = [
    "CSE",
    "ECE",
    "IT",
    "EE",
    "ME",
    "CE",
    "OTHER"
];

const MAX_RECORDS = 200;

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function clean(value) {
    return String(value ?? "").trim();
}

function validateHeaders(columns) {
    const normalized = columns.map(clean);

    const missing = requiredHeaders.filter(
        header => !normalized.includes(header)
    );

    if (missing.length) {
        fail(`Missing columns: ${missing.join(", ")}`);
    }

    if (new Set(normalized).size !== normalized.length) {
        fail("Duplicate column headers are not allowed");
    }

    const unknown = normalized.filter(
        header => !headers.includes(header)
    );

    if (unknown.length) {
        fail(`Unknown columns: ${unknown.join(", ")}`);
    }

    return normalized;
}

function readCSV(buffer) {
    let records;

    try {
        records = parse(buffer, {
            bom: true,
            trim: true,
            skip_empty_lines: true,
            max_record_size: 16384
        });
    } catch {
        fail("Invalid CSV file");
    }

    if (!records.length) {
        fail("CSV file is empty");
    }

    const columns = validateHeaders(records.shift());

    return records.map((values, index) => ({
        recordNumber: index + 2,
        data: Object.fromEntries(
            columns.map((column, i) => [
                column,
                clean(values[i])
            ])
        )
    }));
}

function readExcelCell(cell) {
    const value = cell.value;

    if (value === null || value === undefined) {
        return "";
    }

    if (
        typeof value === "string" ||
        typeof value === "number"
    ) {
        return clean(value);
    }

    if (typeof value === "object") {
        if ("formula" in value || "sharedFormula" in value) {
            fail("Excel formulas are not allowed");
        }

        if (Array.isArray(value.richText)) {
            return value.richText
                .map(part => part.text)
                .join("")
                .trim();
        }

        if (typeof value.text === "string") {
            return clean(value.text);
        }
    }

    fail("Unsupported Excel cell value");
}

async function readExcel(buffer) {
    const workbook = new ExcelJS.Workbook();

    try {
        await workbook.xlsx.load(buffer);
    } catch {
        fail("Invalid Excel file");
    }

    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
        fail("Excel worksheet is missing");
    }

    if (
        worksheet.rowCount > MAX_RECORDS + 1 ||
        worksheet.columnCount > 30
    ) {
        fail("Excel file exceeds allowed dimensions");
    }

    const firstRow = worksheet.getRow(1);
    const columns = [];

    for (let i = 1; i <= firstRow.cellCount; i++) {
        columns.push(readExcelCell(firstRow.getCell(i)));
    }

    const validatedColumns = validateHeaders(columns);
    const records = [];

    for (let rowNumber = 2;
         rowNumber <= worksheet.rowCount;
         rowNumber++) {

        const row = worksheet.getRow(rowNumber);

        const values = validatedColumns.map(
            (_, index) => readExcelCell(
                row.getCell(index + 1)
            )
        );

        if (values.every(value => value === "")) {
            continue;
        }

        records.push({
            recordNumber: rowNumber,
            data: Object.fromEntries(
                validatedColumns.map((column, index) => [
                    column,
                    values[index]
                ])
            )
        });
    }

    return records;
}

function validURL(value) {
    if (!value) return true;

    try {
        const url = new URL(value);

        return (
            ["http:", "https:"].includes(url.protocol) &&
            value.length <= 191
        );
    } catch {
        return false;
    }
}

function validateStudentRow(row) {
    const errors = [];

    const data = {
        fullName: clean(row.fullName),
        email: clean(row.email).toLowerCase(),
        phone: clean(row.phone),
        rollNumber: clean(row.rollNumber).toUpperCase(),
        college: clean(row.college),
        branch: clean(row.branch).toUpperCase(),
        cgpa: Number(row.cgpa),
        graduationYear: Number(row.graduationYear),
        backlogs: Number(row.backlogs),

        skills: [
            ...new Set(
                clean(row.skills)
                    .split(/[,;|]/)
                    .map(skill => skill.trim())
                    .filter(Boolean)
            )
        ],

        github: clean(row.github) || undefined,
        linkedin: clean(row.linkedin) || undefined
    };

    const currentYear = new Date().getFullYear();

    if (!data.fullName || data.fullName.length > 191) {
        errors.push("Valid full name is required");
    }

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
        data.email.length > 191
    ) {
        errors.push("Invalid email address");
    }

    if (!/^[6-9]\d{9}$/.test(data.phone)) {
        errors.push("Invalid Indian phone number");
    }

    if (!data.rollNumber || data.rollNumber.length > 191) {
        errors.push("Valid roll number is required");
    }

    if (!data.college || data.college.length > 191) {
        errors.push("Valid college name is required");
    }

    if (!allowedBranches.includes(data.branch)) {
        errors.push("Invalid branch");
    }

    if (
        clean(row.cgpa) === "" ||
        !Number.isFinite(data.cgpa) ||
        data.cgpa < 0 ||
        data.cgpa > 10
    ) {
        errors.push("CGPA must be between 0 and 10");
    }

    if (
        !Number.isInteger(data.graduationYear) ||
        data.graduationYear < currentYear ||
        data.graduationYear > currentYear + 6
    ) {
        errors.push("Invalid graduation year");
    }

    if (
        clean(row.backlogs) === "" ||
        !Number.isInteger(data.backlogs) ||
        data.backlogs < 0 ||
        data.backlogs > 100
    ) {
        errors.push("Invalid backlog count");
    }

    if (
        data.skills.length > 50 ||
        data.skills.some(skill => skill.length > 100)
    ) {
        errors.push("Invalid skills");
    }

    if (!validURL(data.github)) {
        errors.push("Invalid GitHub URL");
    }

    if (!validURL(data.linkedin)) {
        errors.push("Invalid LinkedIn URL");
    }

    return { data, errors };
}

export async function importStudentFile(file) {
    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    let records;

    if (extension === ".csv") {
        records = readCSV(file.buffer);
    } else if (extension === ".xlsx") {
        records = await readExcel(file.buffer);
    } else {
        fail("Unsupported file format");
    }

    if (!records.length) {
        fail("No student records found");
    }

    if (records.length > MAX_RECORDS) {
        fail(`Maximum ${MAX_RECORDS} students per upload`);
    }

    const result = {
        total: records.length,
        successful: 0,
        failed: 0,
        imported: [],
        errors: []
    };

    for (const record of records) {
        const { data, errors } =
            validateStudentRow(record.data);

        if (errors.length) {
            result.failed++;

            result.errors.push({
                recordNumber: record.recordNumber,
                email: data.email,
                errors
            });

            continue;
        }

        const temporaryPassword =
            "Cc@" + randomBytes(18).toString("hex");

        try {
            const student = await registerStudent({
                ...data,
                password: temporaryPassword,
                confirmPassword: temporaryPassword
            }, {
                mustChangePassword: true
            });

            result.successful++;

            result.imported.push({
                recordNumber: record.recordNumber,
                id: student.id,
                fullName: data.fullName,
                email: data.email,
                rollNumber: data.rollNumber,
                temporaryPassword
            });

        } catch (error) {
            result.failed++;

            const duplicate =
                error.code === "P2002" ||
                error.statusCode === 409;

            result.errors.push({
                recordNumber: record.recordNumber,
                email: data.email,
                errors: [
                    duplicate
                        ? "Email or roll number already exists"
                        : "Unable to create student record"
                ]
            });
        }
    }

    return result;
}

export function createCSVTemplate() {
    return headers.join(",") + "\r\n";
}

export async function createExcelTemplate() {
    const workbook = new ExcelJS.Workbook();

    const worksheet = workbook.addWorksheet("Students");

    worksheet.columns = headers.map(header => ({
        header,
        key: header,
        width: 24
    }));

    worksheet.getRow(1).font = {
        bold: true
    };

    worksheet.views = [
        { state: "frozen", ySplit: 1 }
    ];

    worksheet.getColumn("phone").numFmt = "@";
    worksheet.getColumn("rollNumber").numFmt = "@";

    return Buffer.from(
        await workbook.xlsx.writeBuffer()
    );
}