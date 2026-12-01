// CampusConnect - Reusable Eligibility Checker

function checkEligibility(student, job) {

    const branchEligible =
        job.branches.includes(student.branch);

    const cgpaEligible =
        student.cgpa >= job.minCgpa;

    const yearEligible =
        job.graduationYears.includes(student.graduationYear);

    const backlogEligible =
        student.backlogs <= job.maxBacklogs;

    const isEligible =
        branchEligible &&
        cgpaEligible &&
        yearEligible &&
        backlogEligible;

    return {
        branchEligible,
        cgpaEligible,
        yearEligible,
        backlogEligible,
        isEligible
    };

}