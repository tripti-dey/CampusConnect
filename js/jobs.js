// ======================================
// CampusConnect - Job Listing System
// ======================================


// 1. Select HTML Elements

const jobContainer = document.getElementById("jobContainer");
const jobCount = document.getElementById("jobCount");
const filterForm = document.getElementById("filter-form");
const searchInput = document.getElementById("search");
const branchInput = document.getElementById("branch");
const cgpaInput = document.getElementById("cgpa");
const jobTypeInput = document.getElementById("jobType");
const locationInput = document.getElementById("location");


// 2. Retrieve saved jobs

let savedJobs = JSON.parse(
    localStorage.getItem("savedJobs")
) || [];


// 3. Save or remove a job

function toggleSaveJob(jobId) {

    if (savedJobs.includes(jobId)) {

        savedJobs = savedJobs.filter(function (id) {
            return id !== jobId;
        });

    } else {

        savedJobs.push(jobId);

    }

    localStorage.setItem(
        "savedJobs",
        JSON.stringify(savedJobs)
    );

}


// 4. Eligibility checking
// Shared function available in eligibility.js


// 5. Display Jobs

function displayJobs(jobList) {
    jobList = jobList.filter(isJobOpen);

    jobContainer.innerHTML = "";

    jobCount.textContent =
        `${jobList.length} ${jobList.length === 1 ? "Job" : "Jobs"}`;


    // Handle empty results

    if (jobList.length === 0) {

        jobContainer.textContent =
            "No matching jobs found.";

        return;

    }


    // Generate job cards

    jobList.forEach(function (job) {

        const eligibility =
            checkEligibility(currentStudent, job);

        const isSaved =
            savedJobs.includes(job.id);


        // Check existing application

        const alreadyApplied =
            hasApplied(currentStudent.id, job.id);


        const jobCard = `

            <article class="job-card"
                     id="job-${escapeHtml(job.id)}">

                <div class="job-header">

                    <div>

                        <h3>${escapeHtml(job.title)}</h3>

                        <p class="company-name">
                            ${escapeHtml(job.company)}
                        </p>

                    </div>

                    <span class="job-type">
                        ${escapeHtml(job.type.replaceAll("_", " "))}
                    </span>

                </div>


                <div class="job-meta">

                    <span>${escapeHtml(job.location)}</span>

                    <span>${escapeHtml(job.salary)}</span>

                    <span>
                        ${escapeHtml(job.vacancies)} Vacancies
                    </span>

                </div>


                <p class="job-description">
                    ${escapeHtml(job.description)}
                </p>


                <h4>Required Skills</h4>

                <div class="skills-list">

                    ${job.skills.map(function (skill) {

                        return `
                            <span class="skill-tag">
                                ${escapeHtml(skill)}
                            </span>
                        `;

                    }).join("")}

                </div>


                <div class="eligibility-box">

                    <h4>Eligibility Criteria</h4>

                    <div class="eligibility-grid">

                        <div>

                            <span>Eligible Branches</span>

                            <strong>
                                ${escapeHtml(job.branches.join(", "))}
                            </strong>

                        </div>

                        <div>

                            <span>Minimum CGPA</span>

                            <strong>
                                ${escapeHtml(job.minCgpa)}
                            </strong>

                        </div>

                        <div>

                            <span>Graduation Year</span>

                            <strong>
                                ${escapeHtml(job.graduationYears.join(", "))}
                            </strong>

                        </div>

                        <div>

                            <span>Maximum Backlogs</span>

                            <strong>
                                ${escapeHtml(job.maxBacklogs)}
                            </strong>

                        </div>

                    </div>

                </div>


                <div class="eligibility-result">

                    <span class="eligibility-status
                        ${eligibility.isEligible
                            ? "eligible"
                            : "not-eligible"}">

                        ${eligibility.isEligible
                            ? "Eligible"
                            : "Not Eligible"}

                    </span>


                    <p class="eligibility-message">

                        ${eligibility.isEligible
                            ? "You meet all academic eligibility criteria."
                            : "You do not meet all academic eligibility criteria."}

                    </p>


                    <div class="eligibility-checks">

                        <span>
                            ${eligibility.branchEligible ? "✓" : "✗"}
                            Branch
                        </span>

                        <span>
                            ${eligibility.cgpaEligible ? "✓" : "✗"}
                            CGPA
                        </span>

                        <span>
                            ${eligibility.yearEligible ? "✓" : "✗"}
                            Graduation Year
                        </span>

                        <span>
                            ${eligibility.backlogEligible ? "✓" : "✗"}
                            Backlogs
                        </span>

                    </div>

                </div>


                <div class="job-footer">

                    <p class="deadline">

                        Application Deadline:

                        <time datetime="${escapeHtml(job.deadline)}">
                            ${escapeHtml(job.deadline)}
                        </time>

                    </p>


                    <div class="job-actions">

                        <button
                            type="button"
                            class="btn btn-primary apply-job-btn
                                ${alreadyApplied ? "applied" : ""}"
                            data-job-id="${escapeHtml(job.id)}"
                            ${!eligibility.isEligible || alreadyApplied
                                ? "disabled"
                                : ""}
                        >
                            ${alreadyApplied ? "Applied ✓" : "Apply Now"}
                        </button>


                        <button
                            type="button"
                            class="btn btn-outline save-job-btn
                                ${isSaved ? "saved" : ""}"
                            data-job-id="${escapeHtml(job.id)}"
                        >
                            ${isSaved ? "Saved ✓" : "Save Job"}
                        </button>

                    </div>

                </div>


                <p class="application-message"
                   aria-live="polite"></p>

            </article>

        `;

        jobContainer.insertAdjacentHTML(
            "beforeend",
            jobCard
        );

    });

}


// 6. Advanced Job Filtering

filterForm.addEventListener("submit", function (event) {

    event.preventDefault();


    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    const selectedBranch = branchInput.value;

    const enteredCgpa = cgpaInput.value;

    const selectedJobType = jobTypeInput.value;

    const selectedLocation = locationInput.value;


    const filteredJobs = jobs.filter(function (job) {

        const matchesSearch =
            job.title.toLowerCase().includes(searchTerm) ||
            job.company.toLowerCase().includes(searchTerm);

        const matchesBranch =
            selectedBranch === "" ||
            job.branches.includes(selectedBranch);

        const matchesCgpa =
            enteredCgpa === "" ||
            Number(enteredCgpa) >= job.minCgpa;

        const matchesJobType =
            selectedJobType === "" ||
            job.type === selectedJobType;

        const matchesLocation =
            selectedLocation === "" ||
            job.location === selectedLocation;


        return matchesSearch &&
               matchesBranch &&
               matchesCgpa &&
               matchesJobType &&
               matchesLocation;

    });


    displayJobs(filteredJobs);

});


// 7. Reset Filters

filterForm.addEventListener("reset", function () {

    displayJobs(jobs);

});


// 8. Handle Save Job button clicks

jobContainer.addEventListener("click", function (event) {

    const button = event.target.closest(".save-job-btn");

    if (!button) {
        return;
    }

    const jobId = Number(button.dataset.jobId);

    toggleSaveJob(jobId);

    const isSaved = savedJobs.includes(jobId);

    button.textContent =
        isSaved ? "Saved ✓" : "Save Job";

    button.classList.toggle("saved", isSaved);

});


// 9. Handle Apply Now button clicks

jobContainer.addEventListener("click", function (event) {

    const button = event.target.closest(".apply-job-btn");

    if (!button || button.disabled) {
        return;
    }


    // Retrieve job ID

    const jobId = Number(button.dataset.jobId);


    // Find selected job

    const selectedJob = jobs.find(function (job) {

        return job.id === jobId;

    });


    if (!selectedJob) {
        return;
    }


    // Ask for confirmation

    const confirmed = confirm(
        `Do you want to apply for ${selectedJob.title} at ${selectedJob.company}?`
    );

    if (!confirmed) {
        return;
    }


    // Create application

    const result = createApplication(
        currentStudent,
        selectedJob
    );


    // Select message element

    const jobCard = button.closest(".job-card");

    const message = jobCard.querySelector(
        ".application-message"
    );


    // Display result

    if (result.success) {

        button.textContent = "Applied ✓";

        button.disabled = true;

        button.classList.add("applied");

        message.textContent = result.message;

        message.classList.remove("application-error");

        message.classList.add("application-success");

    } else {

        message.textContent = result.message;

        message.classList.remove("application-success");

        message.classList.add("application-error");

    }

});


// 10. Display all jobs initially

displayJobs(jobs);