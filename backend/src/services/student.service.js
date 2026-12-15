import { safeTransaction } from "../utils/transaction.js";
import { getEffectiveJobStatus } from "../utils/eligibility.js";
import prisma from "../config/database.js";

import {
    findUserById,
    formatUser
} from "./auth.service.js";

import {
    checkEligibility,
    isJobOpen
} from "../utils/eligibility.js";

function fail(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

export function formatStudentJob(job, student) {

    return {
        ...job,
        status: getEffectiveJobStatus(job),
        company: job.company.name,
        minCgpa: Number(job.minCgpa),
        deadline: job.deadline.toISOString().split("T")[0],
        eligibility: checkEligibility(student, job),
        isOpen: isJobOpen(job) &&
            (!job.recruiter ||
                job.recruiter.user.accountStatus === "APPROVED")
    };
}

export async function getStudentProfile(userId) {

    const user = await findUserById(userId);

    if (!user || !user.student) {
        fail("Student profile not found", 404);
    }

    return formatUser(user);
}

export async function updateStudentProfile(userId, data) {

    const allowedFields = [
        "fullName",
        "phone",
        "skills",
        "github",
        "linkedin"
    ];

    const invalidFields = Object.keys(data)
        .filter(key => !allowedFields.includes(key));

    if (invalidFields.length) {
        fail(
            `Fields cannot be updated: ${invalidFields.join(", ")}`,
            400
        );
    }

    if (!Object.keys(data).length) {
        fail("No profile fields provided", 400);
    }

    const userData = {};
    const studentData = {};

    if (data.fullName !== undefined) {
        userData.fullName = data.fullName;
    }

    if (data.phone !== undefined) {
        userData.phone = data.phone;
    }

    if (data.skills !== undefined) {
        studentData.skills = data.skills;
    }

    if (data.github !== undefined) {
        studentData.github = data.github || null;
    }

    if (data.linkedin !== undefined) {
        studentData.linkedin = data.linkedin || null;
    }

    await safeTransaction(async tx => {

        if (Object.keys(userData).length) {
            await tx.user.update({
                where: { id: userId },
                data: userData
            });
        }

        if (Object.keys(studentData).length) {
            await tx.student.update({
                where: { userId },
                data: studentData
            });
        }
    });

    return getStudentProfile(userId);
}

export async function getEligibleJobs(student) {

    const jobs = await prisma.job.findMany({
        where: {
            status: "ACTIVE",
            recruiter: {
                user: {
                    accountStatus: "APPROVED"
                }
            }
        },
        include: {
            company: true,
            placementDrive: true
        },
        orderBy: {
            deadline: "asc"
        }
    });

    return jobs
        .filter(job => isJobOpen(job))
        .filter(job => checkEligibility(student, job).isEligible)
        .map(job => formatStudentJob(job, student));
}

export async function getStudentDashboard(student) {

    const studentId = student.studentId;

    const [
        eligibleJobs,
        applications,
        savedJobs,
        announcements
    ] = await Promise.all([

        getEligibleJobs(student),

        prisma.application.findMany({
            where: { studentId },
            select: { status: true }
        }),

        prisma.savedJob.count({
            where: { studentId }
        }),

        prisma.announcement.findMany({
            orderBy: {
                createdAt: "desc"
            },
            take: 5,
            select: {
                id: true,
                title: true,
                message: true,
                createdAt: true
            }
        })
    ]);

    const statusCount = status =>
        applications.filter(
            application => application.status === status
        ).length;

    return {
        totalApplications: applications.length,
        eligibleJobs: eligibleJobs.length,
        savedJobs,
        pending: statusCount("PENDING"),
        shortlisted: statusCount("SHORTLISTED"),
        interviews: statusCount("INTERVIEW"),
        selected: statusCount("SELECTED"),
        rejected: statusCount("REJECTED"),
        withdrawn: statusCount("WITHDRAWN"),
        announcements
    };
}