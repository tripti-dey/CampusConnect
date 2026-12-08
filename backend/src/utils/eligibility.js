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

export function isJobOpen(job) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const deadline = new Date(job.deadline)
        .toISOString()
        .split("T")[0];

    return job.status === "ACTIVE" &&
        deadline >= today;
}