import prisma from "../config/database.js";
import {
    paginate,
    getSorting
} from "../utils/pagination.js";

const statuses = [
    "UPCOMING",
    "ONGOING",
    "COMPLETED",
    "CANCELLED"
];

const editableFields = [
    "title",
    "description",
    "venue",
    "registrationStart",
    "registrationEnd",
    "driveDate",
    "instructions"
];

const dateFields = [
    "registrationStart",
    "registrationEnd",
    "driveDate"
];

const includeDrive = {
    company: {
        select: {
            id: true,
            name: true,
            industry: true,
            location: true
        }
    },
    jobs: {
        select: {
            id: true,
            title: true,
            type: true,
            location: true,
            salary: true,
            vacancies: true,
            deadline: true,
            status: true
        }
    },
    _count: {
        select: {
            jobs: true
        }
    }
};

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function parseId(value) {
    if (!/^[1-9]\d*$/.test(String(value))) {
        fail("Invalid ID");
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id) || id > 2147483647) {
        fail("Invalid ID");
    }

    return id;
}

function formatDrive(drive) {
    const now = new Date();

    return {
        ...drive,
        totalJobs: drive._count.jobs,
        isRegistrationOpen:
            drive.status === "UPCOMING" &&
            now >= drive.registrationStart &&
            now <= drive.registrationEnd
    };
}

function validateSchedule(data) {
    const start = new Date(data.registrationStart);
    const end = new Date(data.registrationEnd);
    const drive = new Date(data.driveDate);

    if ([start, end, drive].some(
        value => !Number.isFinite(value.getTime())
    )) {
        fail("Invalid recruitment drive dates");
    }

    if (start >= end) {
        fail("Registration end must be after registration start");
    }

    if (end > drive) {
        fail("Registration must close before the drive");
    }
}

function prepareData(body, allowed) {
    const keys = Object.keys(body);

    if (!keys.length) {
        fail("No fields supplied");
    }

    if (keys.some(key => !allowed.includes(key))) {
        fail("Unsupported recruitment drive field");
    }

    const data = { ...body };

    for (const field of dateFields) {
        if (data[field] !== undefined) {
            data[field] = new Date(data[field]);
        }
    }

    return data;
}

function accessFilter(user) {
    if (user.role === "ADMIN") {
        return {};
    }

    if (user.role === "RECRUITER") {
        return {
            companyId: user.companyId
        };
    }

    return {
        status: {
            in: ["UPCOMING", "ONGOING"]
        }
    };
}

async function findDrive(id, db = prisma) {
    const drive = await db.placementDrive.findUnique({
        where: { id },
        include: includeDrive
    });

    if (!drive) {
        fail("Recruitment drive not found", 404);
    }

    return drive;
}

function checkEditable(drive) {
    if (["COMPLETED", "CANCELLED"].includes(drive.status)) {
        fail("Completed or cancelled drives cannot be modified", 409);
    }
}

export async function createDrive(body) {
    const data = prepareData(body, [
        "companyId",
        ...editableFields
    ]);

    validateSchedule(data);

    if (data.driveDate <= new Date()) {
        fail("Drive date must be in the future");
    }

    const company = await prisma.company.findUnique({
        where: {
            id: data.companyId
        }
    });

    if (!company) {
        fail("Company not found", 404);
    }

    const drive = await prisma.placementDrive.create({
        data,
        include: includeDrive
    });

    return formatDrive(drive);
}

export async function listDrives(user, query) {
    const filters = [accessFilter(user)];

    if (query.status !== undefined) {
        if (!statuses.includes(query.status)) {
            fail("Invalid drive status");
        }

        filters.push({
            status: query.status
        });
    }

    if (query.companyId !== undefined) {
        filters.push({
            companyId: parseId(query.companyId)
        });
    }

    if (query.search !== undefined) {
        if (
            typeof query.search !== "string" ||
            query.search.length > 191
        ) {
            fail("Invalid search");
        }

        const search = query.search.trim();

        if (search) {
            filters.push({
                OR: [
                    { title: { contains: search } },
                    { venue: { contains: search } },
                    {
                        company: {
                            name: { contains: search }
                        }
                    }
                ]
            });
        }
    }

    const sortBy = query.sortBy || "driveDate";
    const sortOrder = query.sortOrder || "asc";

    if (![
        "id",
        "title",
        "driveDate",
        "createdAt",
        "registrationEnd"
    ].includes(sortBy)) {
        fail("Invalid sorting field");
    }

    if (!["asc", "desc"].includes(sortOrder)) {
        fail("Invalid sorting order");
    }

    const orderBy = [
        { [sortBy]: sortOrder }
    ];

    if (sortBy !== "id") {
        orderBy.push({ id: "asc" });
    }

    return paginate(
        prisma.placementDrive,
        {
            where: { AND: filters },
            include: includeDrive,
            orderBy
        },
        query,
        formatDrive
    );
}

export async function getDrive(id, user) {
    const drive = await prisma.placementDrive.findFirst({
        where: {
            AND: [
                { id },
                accessFilter(user)
            ]
        },
        include: includeDrive
    });

    if (!drive) {
        fail("Recruitment drive not found", 404);
    }

    return formatDrive(drive);
}

export async function updateDrive(id, body) {
    const data = prepareData(body, editableFields);

    return prisma.$transaction(async tx => {
        const existing = await findDrive(id, tx);

        checkEditable(existing);

        validateSchedule({
            ...existing,
            ...data
        });

        if (
            data.driveDate &&
            data.driveDate <= new Date()
        ) {
            fail("Drive date must be in the future");
        }

        const updated = await tx.placementDrive.update({
            where: { id },
            data,
            include: includeDrive
        });

        return formatDrive(updated);
    }, {
        isolationLevel: "Serializable"
    });
}

export async function changeDriveStatus(id, status) {
    const transitions = {
        UPCOMING: ["ONGOING", "CANCELLED"],
        ONGOING: ["COMPLETED", "CANCELLED"],
        COMPLETED: [],
        CANCELLED: []
    };

    return prisma.$transaction(async tx => {
        const drive = await findDrive(id, tx);

        if (drive.status === status) {
            return formatDrive(drive);
        }

        if (!transitions[drive.status].includes(status)) {
            fail(
                `Cannot change ${drive.status} to ${status}`,
                409
            );
        }

        if (
            status === "ONGOING" &&
            new Date() < drive.driveDate
        ) {
            fail("Recruitment drive has not started yet", 409);
        }

        if (["CANCELLED", "COMPLETED"].includes(status)) {
            await tx.job.updateMany({
                where: {
                    placementDriveId: id,
                    status: "ACTIVE"
                },
                data: {
                    status: "CLOSED"
                }
            });
        }

        const updated = await tx.placementDrive.update({
            where: { id },
            data: { status },
            include: includeDrive
        });

        return formatDrive(updated);
    }, {
        isolationLevel: "Serializable"
    });
}

export async function attachJob(id, jobId) {
    return prisma.$transaction(async tx => {
        const drive = await findDrive(id, tx);

        if (drive.status !== "UPCOMING") {
            fail("Jobs can only be attached to upcoming drives", 409);
        }

        const job = await tx.job.findUnique({
            where: { id: jobId }
        });

        if (!job) {
            fail("Job not found", 404);
        }

        if (job.companyId !== drive.companyId) {
            fail("Job must belong to the same company", 409);
        }

        if (job.placementDriveId !== null) {
            fail("Job already belongs to a recruitment drive", 409);
        }

        if (job.status !== "ACTIVE") {
            fail("Only active jobs can be attached", 409);
        }

        const applications = await tx.application.count({
            where: { jobId }
        });

        if (applications > 0) {
            fail("Job already has applications", 409);
        }

        await tx.job.update({
            where: { id: jobId },
            data: {
                placementDriveId: id
            }
        });

        return formatDrive(
            await findDrive(id, tx)
        );
    }, {
        isolationLevel: "Serializable"
    });
}

export async function detachJob(id, jobId) {
    return prisma.$transaction(async tx => {
        const drive = await findDrive(id, tx);

        if (drive.status !== "UPCOMING") {
            fail("Jobs can only be detached from upcoming drives", 409);
        }

        const job = await tx.job.findUnique({
            where: { id: jobId }
        });

        if (!job || job.placementDriveId !== id) {
            fail("Job not found in this recruitment drive", 404);
        }

        const applications = await tx.application.count({
            where: { jobId }
        });

        if (applications > 0) {
            fail("Cannot detach a job with applications", 409);
        }

        await tx.job.update({
            where: { id: jobId },
            data: {
                placementDriveId: null
            }
        });

        return formatDrive(
            await findDrive(id, tx)
        );
    }, {
        isolationLevel: "Serializable"
    });
}