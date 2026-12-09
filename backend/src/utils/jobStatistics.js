import {
    getEffectiveJobStatus,
    isJobOpen
} from "./eligibility.js";

export function calculateJobStatistics(
    jobs,
    now = new Date()
) {
    const statistics = {
        totalJobs: jobs.length,
        activeJobs: 0,
        closedJobs: 0,
        expiredJobs: 0,
        availableJobs: 0
    };

    for (const job of jobs) {

        const status = getEffectiveJobStatus(job, now);

        if (status === "ACTIVE") {
            statistics.activeJobs++;
        }

        else if (status === "CLOSED") {
            statistics.closedJobs++;
        }

        else if (status === "EXPIRED") {
            statistics.expiredJobs++;
        }

        if (
            isJobOpen(job, now) &&
            job.recruiter?.user?.accountStatus === "APPROVED"
        ) {
            statistics.availableJobs++;
        }
    }

    return statistics;
}