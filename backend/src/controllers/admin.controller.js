import * as service from "../services/admin.service.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function parseId(value) {

    const id = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        fail("Invalid ID", 400);
    }

    return id;
}

function filters(req, statuses, allowBranch = false) {

    const result = {};

    if (req.query.search !== undefined) {

        if (
            typeof req.query.search !== "string" ||
            req.query.search.length > 191
        ) {
            fail("Invalid search", 400);
        }

        result.search = req.query.search.trim();
    }

    if (req.query.status !== undefined) {

        if (!statuses.includes(req.query.status)) {
            fail("Invalid status filter", 400);
        }

        result.status = req.query.status;
    }

    if (allowBranch && req.query.branch !== undefined) {

        const branches = [
            "CSE", "ECE", "IT", "EE", "ME", "CE", "OTHER"
        ];

        if (!branches.includes(req.query.branch)) {
            fail("Invalid branch filter", 400);
        }

        result.branch = req.query.branch;
    }

    return result;
}

const handler = fn => async (req, res, next) => {
    try {
        await fn(req, res);
    } catch (error) {
        next(error);
    }
};

function sendList(res, data) {
    res.json({
        success: true,
        count: data.length,
        data
    });
}

export const students = handler(async (req, res) => {

    sendList(
        res,
        await service.listStudents(
            filters(req, ["ACTIVE", "INACTIVE"], true)
        )
    );
});

export const createStudent = handler(async (req, res) => {

    const user = await service.addStudent(req.body);

    res.status(201).json({
        success: true,
        message: "Student added successfully",
        user
    });
});

export const studentDetails = handler(async (req, res) => {

    const user = await service.getStudent(
        parseId(req.params.id)
    );

    res.json({
        success: true,
        user
    });
});

export const updateStudent = handler(async (req, res) => {

    const user = await service.editStudent(
        parseId(req.params.id),
        req.body
    );

    res.json({
        success: true,
        message: "Student updated successfully",
        user
    });
});

export const updateStudentStatus = handler(async (req, res) => {

    const user = await service.changeStudentStatus(
        parseId(req.params.id),
        req.body.status
    );

    res.json({
        success: true,
        message: "Student status updated",
        user
    });
});

export const recruiters = handler(async (req, res) => {

    sendList(
        res,
        await service.listRecruiters(
            filters(req, [
                "PENDING",
                "APPROVED",
                "REJECTED",
                "SUSPENDED"
            ])
        )
    );
});

export const companies = handler(async (req, res) => {

    sendList(res, await service.listCompanies());
});

export const jobs = handler(async (req, res) => {

    sendList(
        res,
        await service.listJobs(
            filters(req, ["ACTIVE", "CLOSED"])
        )
    );
});

export const updateJobStatus = handler(async (req, res) => {

    const data = await service.adminChangeJobStatus(
        parseId(req.params.id),
        req.body.status
    );

    res.json({
        success: true,
        message: "Job status updated by administrator",
        data
    });
});

export const applications = handler(async (req, res) => {

    sendList(
        res,
        await service.listApplications(
            filters(req, [
                "PENDING",
                "SHORTLISTED",
                "INTERVIEW",
                "SELECTED",
                "REJECTED",
                "WITHDRAWN"
            ])
        )
    );
});

export const dashboard = handler(async (req, res) => {

    res.json({
        success: true,
        data: await service.getAdminDashboard()
    });
});