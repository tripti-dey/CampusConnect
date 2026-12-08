import * as service from "../services/management.service.js";

function parseId(value) {

    if (!/^[1-9][0-9]*$/.test(value)) {
        const error = new Error("Invalid ID");
        error.statusCode = 400;
        throw error;
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id) || id > 2147483647) {
        const error = new Error("Invalid ID");
        error.statusCode = 400;
        throw error;
    }

    return id;
}

function handler(callback) {
    return async (req, res, next) => {
        try {
            await callback(req, res);
        } catch (error) {

            if (error.code === "P2034") {
                return res.status(409).json({
                    success: false,
                    message: "Concurrent update. Please retry."
                });
            }

            next(error);
        }
    };
}

function list(method) {
    return handler(async (req, res) => {
        const result = await method(req.query);

        res.json({
            success: true,
            ...result
        });
    });
}

function details(method) {
    return handler(async (req, res) => {
        const data = await method(parseId(req.params.id));

        res.json({
            success: true,
            data
        });
    });
}

function create(method, message) {
    return handler(async (req, res) => {
        const data = await method(req.body);

        res.status(201).json({
            success: true,
            message,
            data
        });
    });
}

function update(method, message) {
    return handler(async (req, res) => {
        const data = await method(
            parseId(req.params.id),
            req.body
        );

        res.json({
            success: true,
            message,
            data
        });
    });
}

function remove(method, message) {
    return handler(async (req, res) => {
        const data = await method(parseId(req.params.id));

        res.json({
            success: true,
            message,
            data
        });
    });
}

export const students = list(service.listStudents);

export const deleteStudent = remove(
    service.archiveStudent,
    "Student deactivated successfully"
);

export const recruiters = list(service.listRecruiters);

export const recruiterDetails = details(
    service.getRecruiter
);

export const createRecruiter = create(
    service.createRecruiter,
    "Recruiter created successfully"
);

export const updateRecruiter = update(
    service.editRecruiter,
    "Recruiter updated successfully"
);

export const deleteRecruiter = remove(
    service.archiveRecruiter,
    "Recruiter suspended and active jobs closed"
);

export const companies = list(service.listCompanies);

export const companyDetails = details(
    service.getCompany
);

export const createCompany = create(
    service.createCompany,
    "Company created successfully"
);

export const updateCompany = update(
    service.editCompany,
    "Company updated successfully"
);

export const deleteCompany = remove(
    service.deleteCompany,
    "Company deleted successfully"
);

export const jobs = list(service.listJobs);

export const jobDetails = details(service.getJob);

export const updateJob = update(
    service.editJob,
    "Job updated successfully"
);

export const deleteJob = remove(
    service.archiveJob,
    "Job closed successfully"
);