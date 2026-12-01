// 1. Retrieve Current Recruiter's Jobs

function getRecruiterJobs() {

    return jobs.filter(function (job) {

        return job.recruiterId === currentRecruiter.id;

    });

}
// 2. Display Recruiter Profile

function displayRecruiterProfile() {

    document.getElementById("recruiterWelcomeName").textContent =
        currentRecruiter.fullName;

    document.getElementById("companyProfileName").textContent =
        currentRecruiter.companyName;

    document.getElementById("companyProfileIndustry").textContent =
        currentRecruiter.industry;

    document.getElementById("recruiterAccountStatus").textContent =
        currentRecruiter.accountStatus;

    document.getElementById("recruiterName").textContent =
        currentRecruiter.fullName;

    document.getElementById("recruiterDesignation").textContent =
        currentRecruiter.designation;

    document.getElementById("recruiterEmail").textContent =
        currentRecruiter.email;

    document.getElementById("recruiterPhone").textContent =
        currentRecruiter.phone;

    document.getElementById("companyLocation").textContent =
        currentRecruiter.companyLocation;

    document.getElementById("companySize").textContent =
        currentRecruiter.companySize;

    document.getElementById("companyIndustry").textContent =
        currentRecruiter.industry;

    document.getElementById("companyWebsite").textContent =
        currentRecruiter.companyWebsite;

    document.getElementById("companyDescription").textContent =
        currentRecruiter.companyDescription;


    // Generate company initials

    const initials = currentRecruiter.companyName
        .split(" ")
        .map(function (word) {

            return word.charAt(0);

        })
        .join("")
        .toUpperCase();


    document.getElementById("companyAvatar").textContent =
        initials;

}


// 3. Initialize Recruiter Profile

displayRecruiterProfile();
// 4. Retrieve Recruiter's Applications

function getRecruiterApplications() {

    const recruiterJobs = getRecruiterJobs();


    const recruiterJobIds = recruiterJobs.map(
        function (job) {

            return job.id;

        }
    );


    return applications.filter(
        function (application) {

            return recruiterJobIds.includes(
                application.jobId
            );

        }
    );

}
// 5. Update Recruiter Dashboard Statistics

function updateRecruiterStats() {

    const recruiterJobs = getRecruiterJobs();

    const recruiterApplications = getRecruiterApplications();


    // Count active jobs

    const activeJobs = recruiterJobs.filter(function (job) {

        return job.status === "ACTIVE";

    });


    // Count shortlisted applications

    const shortlistedApplications =
        recruiterApplications.filter(function (application) {

            return application.status === "SHORTLISTED";

        });


    // Count selected applications

    const selectedApplications =
        recruiterApplications.filter(function (application) {

            return application.status === "SELECTED";

        });


    // Update dashboard statistics

    document.getElementById("recruiterTotalJobs").textContent =
        recruiterJobs.length;

    document.getElementById("recruiterActiveJobs").textContent =
        activeJobs.length;

    document.getElementById("recruiterTotalApplications").textContent =
        recruiterApplications.length;

    document.getElementById("recruiterShortlisted").textContent =
        shortlistedApplications.length;

    document.getElementById("recruiterSelected").textContent =
        selectedApplications.length;

}


// 6. Initialize Recruiter Statistics

updateRecruiterStats();
// 7. Select Job Posting Form Elements

const jobForm = document.getElementById("job-form");

const jobTitle = document.getElementById("jobTitle");

const jobType = document.getElementById("jobType");

const jobLocation = document.getElementById("location");

const workMode = document.getElementById("workMode");

const salary = document.getElementById("salary");

const vacancies = document.getElementById("vacancies");

const deadline = document.getElementById("deadline");

const description = document.getElementById("description");

const skills = document.getElementById("skills");

const responsibilities =
    document.getElementById("responsibilities");

const minimumCgpa =
    document.getElementById("minimumCgpa");

const graduationYear =
    document.getElementById("graduationYear");

const maxBacklogs =
    document.getElementById("maxBacklogs");

const jobFormMessage =
    document.getElementById("jobFormMessage");// 8. Display Validation Errors

function showJobError(input, message) {

    const error = document.createElement("small");

    error.className = "job-field-error";

    error.textContent = message;

    input.classList.add("job-input-error");

    input.insertAdjacentElement("afterend", error);

}


// 9. Clear Validation Errors

function clearJobErrors() {

    jobForm.querySelectorAll(".job-field-error")
        .forEach(function (error) {

            error.remove();

        });

    jobForm.querySelectorAll(".job-input-error")
        .forEach(function (input) {

            input.classList.remove("job-input-error");

        });

    jobFormMessage.textContent = "";

}// 10. Validate Job Posting Form

function validateJobForm() {

    clearJobErrors();

    let isValid = true;


    // Job Title

    if (jobTitle.value.trim().length < 3) {

        showJobError(jobTitle,
            "Enter at least 3 characters.");

        isValid = false;

    }


    // Job Type

    if (jobType.value === "") {

        showJobError(jobType,
            "Select a job type.");

        isValid = false;

    }


    // Location

    if (jobLocation.value.trim() === "") {

        showJobError(jobLocation,
            "Location is required.");

        isValid = false;

    }


    // Work Mode

    if (workMode.value === "") {

        showJobError(workMode,
            "Select a work mode.");

        isValid = false;

    }


    // Salary

    if (salary.value.trim() === "") {

        showJobError(salary,
            "Salary is required.");

        isValid = false;

    }


    // Vacancies

    if (
        vacancies.value === "" ||
        !Number.isInteger(Number(vacancies.value)) ||
        Number(vacancies.value) <= 0
    ) {

        showJobError(vacancies,
            "Enter a positive whole number.");

        isValid = false;

    }


    // Application Deadline

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const selectedDate =
        new Date(deadline.value + "T00:00:00");

    if (
        deadline.value === "" ||
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate < today
    ) {

        showJobError(deadline,
            "Select today or a future date.");

        isValid = false;

    }


    // Job Description

    if (description.value.trim().length < 20) {

        showJobError(description,
            "Enter at least 20 characters.");

        isValid = false;

    }


    // Required Skills

    if (skills.value.trim() === "") {

        showJobError(skills,
            "Enter required skills.");

        isValid = false;

    }


    // Responsibilities

    if (responsibilities.value.trim() === "") {

        showJobError(responsibilities,
            "Enter job responsibilities.");

        isValid = false;

    }


    // Minimum CGPA

    if (
        minimumCgpa.value === "" ||
        Number(minimumCgpa.value) < 0 ||
        Number(minimumCgpa.value) > 10
    ) {

        showJobError(minimumCgpa,
            "CGPA must be between 0 and 10.");

        isValid = false;

    }


    // Graduation Year

    if (graduationYear.value === "") {

        showJobError(graduationYear,
            "Select graduation year.");

        isValid = false;

    }


    // Maximum Backlogs

    if (
        maxBacklogs.value === "" ||
        !Number.isInteger(Number(maxBacklogs.value)) ||
        Number(maxBacklogs.value) < 0
    ) {

        showJobError(maxBacklogs,
            "Enter a non-negative whole number.");

        isValid = false;

    }


    // Eligible Branches

    const selectedBranches = jobForm.querySelectorAll(
        'input[name="eligibleBranches"]:checked'
    );

    if (selectedBranches.length === 0) {

        const branchError =
            document.createElement("small");

        branchError.className = "job-field-error";

        branchError.textContent =
            "Select at least one eligible branch.";

        jobForm.querySelector(".branch-options")
            .appendChild(branchError);

        isValid = false;

    }


    return isValid;

}// 11. Handle Job Form Submission

jobForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!validateJobForm()) {

        jobFormMessage.textContent =
            "Please correct the highlighted errors.";

        jobFormMessage.style.color = "#ef4444";

        return;

    }

    jobFormMessage.textContent =
        "Validation successful! Job is ready to publish.";

    jobFormMessage.style.color = "#22c55e";

});


// 12. Handle Form Reset

jobForm.addEventListener("reset", function () {

    clearJobErrors();

});