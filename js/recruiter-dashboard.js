// CampusConnect - Recruiter Dashboard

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


    // Generate Company Initials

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

    const recruiterJobIds = recruiterJobs.map(function (job) {
        return job.id;
    });

    return applications.filter(function (application) {
        return recruiterJobIds.includes(application.jobId);
    });

}


// 5. Update Recruiter Dashboard Statistics

function updateRecruiterStats() {

    const recruiterJobs = getRecruiterJobs();

    const recruiterApplications = getRecruiterApplications();

    const activeJobs = recruiterJobs.filter(function (job) {
        return isJobOpen(job);
    });

    const shortlistedApplications =
        recruiterApplications.filter(function (application) {
            return application.status === "SHORTLISTED";
        });

    const selectedApplications =
        recruiterApplications.filter(function (application) {
            return application.status === "SELECTED";
        });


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
    document.getElementById("jobFormMessage");
    let editingJobId = null;


// 8. Display Validation Errors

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

}


// 10. Validate Job Posting Form

function validateJobForm() {

    clearJobErrors();

    let isValid = true;


    // Job Title

    if (jobTitle.value.trim().length < 3) {

        showJobError(
            jobTitle,
            "Enter at least 3 characters."
        );

        isValid = false;

    }


    // Job Type

    if (jobType.value === "") {

        showJobError(jobType, "Select a job type.");

        isValid = false;

    }


    // Location

    if (jobLocation.value.trim() === "") {

        showJobError(jobLocation, "Location is required.");

        isValid = false;

    }


    // Work Mode

    if (workMode.value === "") {

        showJobError(workMode, "Select a work mode.");

        isValid = false;

    }


    // Salary

    if (salary.value.trim() === "") {

        showJobError(salary, "Salary is required.");

        isValid = false;

    }


    // Vacancies

    if (
        vacancies.value === "" ||
        !Number.isInteger(Number(vacancies.value)) ||
        Number(vacancies.value) <= 0
    ) {

        showJobError(
            vacancies,
            "Enter a positive whole number."
        );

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

        showJobError(
            deadline,
            "Select today or a future date."
        );

        isValid = false;

    }


    // Job Description

    if (description.value.trim().length < 20) {

        showJobError(
            description,
            "Enter at least 20 characters."
        );

        isValid = false;

    }


    // Required Skills

    if (
        !skills.value.split(",").some(function (skill) {
            return skill.trim() !== "";
        })
    ) {

        showJobError(skills, "Enter required skills.");

        isValid = false;

    }


    // Responsibilities

    if (responsibilities.value.trim() === "") {

        showJobError(
            responsibilities,
            "Enter job responsibilities."
        );

        isValid = false;

    }


    // Minimum CGPA

    if (
        minimumCgpa.value === "" ||
        Number(minimumCgpa.value) < 0 ||
        Number(minimumCgpa.value) > 10
    ) {

        showJobError(
            minimumCgpa,
            "CGPA must be between 0 and 10."
        );

        isValid = false;

    }


    // Graduation Year

    if (graduationYear.value === "") {

        showJobError(
            graduationYear,
            "Select graduation year."
        );

        isValid = false;

    }


    // Maximum Backlogs

    if (
        maxBacklogs.value === "" ||
        !Number.isInteger(Number(maxBacklogs.value)) ||
        Number(maxBacklogs.value) < 0
    ) {

        showJobError(
            maxBacklogs,
            "Enter a non-negative whole number."
        );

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

}


// 11. Create New Job Object

function createJobObject() {

    const selectedBranches = Array.from(
        jobForm.querySelectorAll(
            'input[name="eligibleBranches"]:checked'
        )
    ).map(function (branch) {
        return branch.value;
    });


    const requiredSkills = skills.value
        .split(",")
        .map(function (skill) {
            return skill.trim();
        })
        .filter(function (skill) {
            return skill !== "";
        });


    const newJob = {

        id: generateJobId(),

        recruiterId: currentRecruiter.id,

        status: "ACTIVE",

        title: jobTitle.value.trim(),

        company: currentRecruiter.companyName,

        type: jobType.value,

        location: jobLocation.value.trim(),

        workMode: workMode.value,

        salary: salary.value.trim(),

        vacancies: Number(vacancies.value),

        description: description.value.trim(),

        skills: requiredSkills,

        responsibilities: responsibilities.value.trim(),

        branches: selectedBranches,

        minCgpa: Number(minimumCgpa.value),

        graduationYears: [
            Number(graduationYear.value)
        ],

        maxBacklogs: Number(maxBacklogs.value),

        deadline: deadline.value,

        createdAt: new Date().toISOString()

    };

    return newJob;

}


// 12. Handle Job Form Submission

jobForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!validateJobForm()) {

        jobFormMessage.textContent =
            "Please correct the highlighted errors.";

        jobFormMessage.style.color = "#ef4444";

        return;

    }


    // Retrieve latest jobs

    jobs = loadJobs();

    const previousJobs = [...jobs];

    const isEditing = editingJobId !== null;

    const jobData = createJobObject();


    if (isEditing) {

        const jobIndex = jobs.findIndex(function (job) {

            return job.id === editingJobId &&
                   job.recruiterId === currentRecruiter.id;

        });

        if (jobIndex === -1) {

            jobFormMessage.textContent =
                "Job not found.";

            jobFormMessage.style.color = "#ef4444";

            return;

        }


        // Update existing job

        const existingJob = jobs[jobIndex];

        jobs[jobIndex] = {

            ...existingJob,

            ...jobData,

            id: existingJob.id,

            recruiterId: existingJob.recruiterId,

            status: existingJob.status,

            createdAt: existingJob.createdAt,

            updatedAt: new Date().toISOString()

        };

    } else {

        // Publish new job

        jobs.push(jobData);

    }


    // Save changes

    try {

        saveJobs();

    } catch (error) {

        jobs = previousJobs;

        jobFormMessage.textContent =
            "Unable to save changes.";

        jobFormMessage.style.color = "#ef4444";

        console.error(error);

        return;

    }


    // Reset form

    jobForm.reset();


    // Refresh dashboard

  updateRecruiterStats();

displayRecruiterJobs();

populateJobFilter();

filterApplicants();

    // Display success message

    jobFormMessage.textContent = isEditing

        ? "Job updated successfully!"

        : "Job published successfully!";

    jobFormMessage.style.color = "#22c55e";

});
// 13. Handle Form Reset

jobForm.addEventListener("reset", function () {

    clearJobErrors();

    editingJobId = null;

    jobForm.querySelector(
        'button[type="submit"]'
    ).textContent = "Publish Job";

});
// 14. Display Recruiter's Jobs

function displayRecruiterJobs() {

    const tableBody =
        document.getElementById("manageJobsBody");

    tableBody.innerHTML = "";

    const recruiterJobs = getRecruiterJobs();


    // Handle empty jobs

    if (recruiterJobs.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    You have not published any jobs yet.
                </td>
            </tr>
        `;

        return;

    }


    // Generate job rows

    recruiterJobs.forEach(function (job) {

        const applicantCount = applications.filter(
            function (application) {

                return application.jobId === job.id;

            }
        ).length;


        const row = document.createElement("tr");

        row.innerHTML = `

            <td>JOB${escapeHtml(job.id)}</td>

            <td>${escapeHtml(job.title)}</td>

            <td>${escapeHtml(job.vacancies)}</td>

            <td>${applicantCount}</td>

            <td>${escapeHtml(job.deadline)}</td>

            <td>
                <span class="status ${
                    job.status === "ACTIVE"
                        ? "success"
                        : "danger"
                }">

                    ${escapeHtml(job.status)}

                </span>
            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-outline edit-job-btn"
                    data-job-id="${escapeHtml(job.id)}">

                    Edit

                </button>

                <button
                    type="button"
                    class="btn btn-outline toggle-job-btn"
                    data-job-id="${escapeHtml(job.id)}">

                    ${job.status === "ACTIVE"
                        ? "Close"
                        : "Reopen"}

                </button>

            </td>

        `;

        tableBody.appendChild(row);

    });

}


// Initialize Manage Jobs table

displayRecruiterJobs();
// 15. Edit Existing Job

function editJob(jobId) {

    const job = getRecruiterJobs().find(function (job) {

        return job.id === jobId;

    });

    if (!job) {
        return;
    }

    clearJobErrors();

    editingJobId = job.id;


    // Populate job form

    jobTitle.value = job.title;

    jobType.value = job.type;

    jobLocation.value = job.location;

    workMode.value = job.workMode || "";

    salary.value = job.salary;

    vacancies.value = job.vacancies;

    deadline.value = job.deadline;

    description.value = job.description;

    skills.value = job.skills.join(", ");

    responsibilities.value = job.responsibilities || "";

    minimumCgpa.value = job.minCgpa;

    graduationYear.value = job.graduationYears[0];

    maxBacklogs.value = job.maxBacklogs;


    // Select eligible branches

    jobForm.querySelectorAll(
        'input[name="eligibleBranches"]'
    ).forEach(function (branch) {

        branch.checked =
            job.branches.includes(branch.value);

    });


    // Change submit button text

    jobForm.querySelector(
        'button[type="submit"]'
    ).textContent = "Update Job";


    // Scroll to job form

    document.getElementById("post-job")
        .scrollIntoView({

            behavior: "smooth"

        });

}
// 16. Handle Edit Job Button

document.getElementById("manageJobsBody")
    .addEventListener("click", function (event) {

        const button =
            event.target.closest(".edit-job-btn");

        if (!button) {
            return;
        }

        const jobId = Number(button.dataset.jobId);

        editJob(jobId);

    });
    // 17. Close or Reopen Job

function toggleJobStatus(jobId) {

    jobs = loadJobs();

    const job = jobs.find(function (job) {

        return job.id === jobId &&
               job.recruiterId === currentRecruiter.id;

    });

    if (!job) {
        return;
    }

    const previousStatus = job.status;

    const newStatus = job.status === "ACTIVE"
        ? "CLOSED"
        : "ACTIVE";

    const confirmed = confirm(
        `Are you sure you want to ${
            newStatus === "CLOSED" ? "close" : "reopen"
        } this job?`
    );

    if (!confirmed) {
        return;
    }

    job.status = newStatus;

    try {

        saveJobs();

    } catch (error) {

        job.status = previousStatus;

        alert("Unable to update job status.");

        console.error(error);

        return;

    }

    updateRecruiterStats();

    displayRecruiterJobs();

}


// 18. Handle Close and Reopen Buttons

document.getElementById("manageJobsBody")
    .addEventListener("click", function (event) {

        const button =
            event.target.closest(".toggle-job-btn");

        if (!button) {
            return;
        }

        const jobId = Number(button.dataset.jobId);

        toggleJobStatus(jobId);

    });
    // 19. Display Job Applicants

function displayRecruiterApplicants(
    applicationList = getRecruiterApplications()
) {

    const tableBody =
        document.getElementById("applicantsTableBody");

    tableBody.innerHTML = "";


    // Handle empty applications

    if (applicationList.length === 0) {

        tableBody.innerHTML = `

            <tr>
                <td colspan="8">
                    No applications received yet.
                </td>
            </tr>

        `;

        return;

    }


    // Generate applicant rows

    applicationList.forEach(function (application) {

        const row = document.createElement("tr");

        const job = jobs.find(function (job) {

            return job.id === application.jobId;

        });


        row.innerHTML = `

            <td>
                APP-${escapeHtml(
                    application.applicationId
                        .slice(0, 8)
                        .toUpperCase()
                )}
            </td>

            <td>
                ${escapeHtml(application.studentName)}
            </td>

            <td>
                ${escapeHtml(application.branch || "Not Available")}
            </td>

            <td>
                ${escapeHtml(application.cgpa ?? "Not Available")}
            </td>

            <td>
                ${escapeHtml(
                    job ? job.title : application.jobTitle
                )}
            </td>

            <td>

                <span class="status">

                    ${escapeHtml(application.status)}

                </span>

            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-outline"
                    disabled>

                    Resume

                </button>

            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-outline update-status-btn"
                    ${getAllowedStatuses(application.status).length === 0
    ? "disabled"
    : ""}
                    data-application-id="${escapeHtml(
                        application.applicationId
                    )}">

                    Update Status

                </button>

            </td>

        `;

        tableBody.appendChild(row);

    });

}


// Initialize Applicants Table

displayRecruiterApplicants();
// 20. Select Applicant Filter Elements

const applicantFilterForm =
    document.getElementById("applicant-filter-form");

const applicantSearch =
    document.getElementById("applicantSearch");

const filterJob =
    document.getElementById("filterJob");

const filterStatus =
    document.getElementById("filterStatus");


// 21. Populate Job Filter

function populateJobFilter() {

    const selectedJob = filterJob.value;

    filterJob.innerHTML =
        '<option value="">All Jobs</option>';

    const recruiterJobs = getRecruiterJobs();

    recruiterJobs.forEach(function (job) {

        const option = document.createElement("option");

        option.value = job.id;

        option.textContent = job.title;

        filterJob.appendChild(option);

    });

    filterJob.value = selectedJob;

    if (filterJob.selectedIndex === -1) {

        filterJob.value = "";

    }

}


// 22. Filter Applicants

function filterApplicants() {

    const searchTerm = applicantSearch.value
        .trim()
        .toLowerCase();

    const selectedJob = filterJob.value;

    const selectedStatus = filterStatus.value;


    const filteredApplications =
        getRecruiterApplications().filter(
            function (application) {

                const matchesSearch =
                    application.studentName
                        .toLowerCase()
                        .includes(searchTerm);

                const matchesJob =
                    selectedJob === "" ||
                    application.jobId === Number(selectedJob);

                const matchesStatus =
                    selectedStatus === "" ||
                    application.status === selectedStatus;

                return matchesSearch &&
                       matchesJob &&
                       matchesStatus;

            }
        );

    displayRecruiterApplicants(filteredApplications);

}


// 23. Handle Applicant Filter Submission

applicantFilterForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();

        filterApplicants();

    }
);


// 24. Reset Applicant Filters

applicantFilterForm.addEventListener(
    "reset",
    function () {

        setTimeout(filterApplicants, 0);

    }
);


// 25. Initialize Applicant Filters

populateJobFilter();

filterApplicants();
// 26. Application Status Elements

const statusDialog =
    document.getElementById("statusDialog");

const statusUpdateForm =
    document.getElementById("statusUpdateForm");

const statusApplicantName =
    document.getElementById("statusApplicantName");

const currentApplicationStatus =
    document.getElementById("currentApplicationStatus");

const newApplicationStatus =
    document.getElementById("newApplicationStatus");

const applicantStatusMessage =
    document.getElementById("applicantStatusMessage");

const cancelStatusUpdate =
    document.getElementById("cancelStatusUpdate");

let selectedApplicationId = null;


// 27. Handle Update Status Button

document.addEventListener("click", function (event) {

    const button =
        event.target.closest(".update-status-btn");

    if (!button || button.disabled) {
        return;
    }

    applications =
        JSON.parse(localStorage.getItem("applications")) || [];

    const application =
        getRecruiterApplications().find(function (app) {

            return app.applicationId ===
                   button.dataset.applicationId;

        });

    if (!application) {

        alert("Application not found.");

        return;

    }

    const allowedStatuses =
        getAllowedStatuses(application.status);

    if (allowedStatuses.length === 0) {

        alert("This application cannot be updated.");

        return;

    }

    selectedApplicationId = application.applicationId;

    statusApplicantName.textContent =
        application.studentName;

    currentApplicationStatus.textContent =
        application.status;

    newApplicationStatus.innerHTML =
        '<option value="">Select New Status</option>';

    allowedStatuses.forEach(function (status) {

        const option = document.createElement("option");

        option.value = status;

        option.textContent = status;

        newApplicationStatus.appendChild(option);

    });

    statusDialog.showModal();

});


// 28. Submit Application Status

statusUpdateForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!selectedApplicationId ||
        !newApplicationStatus.value) {

        return;

    }

    const result = updateApplicationStatus(

        selectedApplicationId,

        currentRecruiter.id,

        newApplicationStatus.value

    );

    applicantStatusMessage.textContent =
        result.message;

    applicantStatusMessage.style.color =
        result.success ? "#22c55e" : "#ef4444";

    statusDialog.close();

    selectedApplicationId = null;

    updateRecruiterStats();

    displayRecruiterJobs();

    filterApplicants();

});


// 29. Cancel Status Update

cancelStatusUpdate.addEventListener("click", function () {

    statusDialog.close();

    selectedApplicationId = null;

});


console.log("Application status listeners initialized.");