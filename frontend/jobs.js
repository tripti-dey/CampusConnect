// CampusConnect - Dynamic Job Listings

const jobContainer =
    document.getElementById("jobContainer");

const jobCount =
    document.getElementById("jobCount");


// Function to display jobs

function displayJobs(jobList) {

    jobContainer.innerHTML = "";

    jobCount.textContent = `${jobList.length} Jobs`;


    jobList.forEach(function (job) {

        const jobCard = `

            <article class="job-card" id="job-${job.id}">

                <div class="job-header">

                    <div>

                        <h3>${job.title}</h3>

                        <p class="company-name">
                            ${job.company}
                        </p>

                    </div>

                    <span class="job-type">
                        ${job.type.replaceAll("_", " ")}
                    </span>

                </div>


                <div class="job-meta">

                    <span>${job.location}</span>

                    <span>${job.salary}</span>

                    <span>${job.vacancies} Vacancies</span>

                </div>


                <p class="job-description">
                    ${job.description}
                </p>


                <h4>Required Skills</h4>

                <div class="skills-list">

                    ${job.skills.map(function (skill) {

                        return `<span class="skill-tag">
                                    ${skill}
                                </span>`;

                    }).join("")}

                </div>


                <div class="eligibility-box">

                    <h4>Eligibility Criteria</h4>

                    <div class="eligibility-grid">

                        <div>
                            <span>Eligible Branches</span>
                            <strong>
                                ${job.branches.join(", ")}
                            </strong>
                        </div>

                        <div>
                            <span>Minimum CGPA</span>
                            <strong>${job.minCgpa}</strong>
                        </div>

                        <div>
                            <span>Graduation Year</span>
                            <strong>
                                ${job.graduationYears.join(", ")}
                            </strong>
                        </div>

                        <div>
                            <span>Maximum Backlogs</span>
                            <strong>${job.maxBacklogs}</strong>
                        </div>

                    </div>

                </div>


                <div class="job-footer">

                    <p class="deadline">
                        Application Deadline:
                        <time datetime="${job.deadline}">
                            ${job.deadline}
                        </time>
                    </p>

                    <div class="job-actions">

                        <button type="button"
                                class="btn btn-primary"
                                disabled>
                            Apply Now
                        </button>

                        <button type="button"
                                class="btn btn-outline"
                                disabled>
                            Save Job
                        </button>

                    </div>

                </div>

            </article>

        `;

        jobContainer.insertAdjacentHTML(
            "beforeend",
            jobCard
        );

    });

}


// Display all jobs when the page loads

displayJobs(jobs);