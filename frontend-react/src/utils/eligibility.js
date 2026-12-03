export function checkEligibility(student, job) {

    const branchEligible =
        job.branches.includes(student.branch);

    const cgpaEligible =
        Number(student.cgpa) >= Number(job.minCgpa);

    const yearEligible =
        job.graduationYears.includes(
            Number(student.graduationYear)
        );

    const backlogEligible =
        Number(student.backlogs) <= Number(job.maxBacklogs);

    return {
        branchEligible,
        cgpaEligible,
        yearEligible,
        backlogEligible,

        isEligible:
            branchEligible &&
            cgpaEligible &&
            yearEligible &&
            backlogEligible
    };
}

export function isJobOpen(job) {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const deadline = new Date(
        job.deadline + "T00:00:00"
    );

    return (
        job.status === "ACTIVE" &&
        deadline >= today
    );
}

export function getEligibilityReasons(student, job) {

    const result = checkEligibility(student, job);

    const reasons = [];

    if (!result.branchEligible) {
        reasons.push("Branch not eligible");
    }

    if (!result.cgpaEligible) {
        reasons.push("Minimum CGPA not satisfied");
    }

    if (!result.yearEligible) {
        reasons.push("Graduation year not eligible");
    }

    if (!result.backlogEligible) {
        reasons.push("Backlog limit exceeded");
    }

    return reasons;
}

export function getAllowedStatuses(status) {

    const transitions = {
        PENDING: ["SHORTLISTED", "REJECTED"],
        SHORTLISTED: ["INTERVIEW", "REJECTED"],
        INTERVIEW: ["SELECTED", "REJECTED"],
        SELECTED: [],
        REJECTED: [],
        WITHDRAWN: []
    };

    return transitions[status] || [];
}
