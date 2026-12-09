import {
    isJobDeadlineValid
} from "./eligibility.js";

import {
    canReopenDriveJob
} from "./driveEligibility.js";

export function getJobReopeningError(
    job,
    now = new Date()
) {

    if (!isJobDeadlineValid(job, now)) {
        return {
            message: "Extend the application deadline before reopening this job",
            statusCode: 400
        };
    }

    if (
        job.placementDriveId != null &&
        !job.placementDrive
    ) {
        return {
            message: "Placement drive information is unavailable",
            statusCode: 409
        };
    }

    if (!canReopenDriveJob(job.placementDrive, now)) {
        return {
            message: "The placement drive does not permit job reopening",
            statusCode: 409
        };
    }

    if (
        job.recruiter?.user?.accountStatus !== "APPROVED"
    ) {
        return {
            message: "Recruiter account is not approved",
            statusCode: 403
        };
    }

    return null;
}