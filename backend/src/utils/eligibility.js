import { isDriveRegistrationOpen } from "./driveEligibility.js";

export function checkEligibility(student, job) {

    const branchEligible =
        Array.isArray(job.branches) &&
        job.branches.includes(student.branch);

    const cgpaEligible =
        Number(student.cgpa) >= Number(job.minCgpa);

    const yearEligible =
        Array.isArray(job.graduationYears) &&
        job.graduationYears.includes(
            Number(student.graduationYear)
        );

    const backlogEligible =
        Number(student.backlogs) <= Number(job.maxBacklogs);

    const reasons = [];

    if (!branchEligible) {
        reasons.push("Branch is not eligible");
    }

    if (!cgpaEligible) {
        reasons.push(`Minimum CGPA required: ${job.minCgpa}`);
    }

    if (!yearEligible) {
        reasons.push("Graduation year is not eligible");
    }

    if (!backlogEligible) {
        reasons.push(`Maximum allowed backlogs: ${job.maxBacklogs}`);
    }

    return {
        branchEligible,
        cgpaEligible,
        yearEligible,
        backlogEligible,
        isEligible:
            branchEligible &&
            cgpaEligible &&
            yearEligible &&
            backlogEligible,
        reasons
    };
}

export function isJobDeadlineValid(job, now = new Date()) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(now);

    const deadline = new Date(job.deadline)
        .toISOString()
        .split("T")[0];

    return deadline >= today;
}

export function isJobOpen(job, now = new Date()) {

    if (
        job.placementDriveId != null &&
        !job.placementDrive
    ) {
        return false;
    }

    return (
        job.status === "ACTIVE" &&
        isJobDeadlineValid(job, now) &&
        isDriveRegistrationOpen(job.placementDrive, now)
    );
}

export function getEffectiveJobStatus(
    job,
    now = new Date()
) {

    if (
        job.status === "ACTIVE" &&
        !isJobDeadlineValid(job, now)
    ) {
        return "EXPIRED";
    }

    return job.status;
}