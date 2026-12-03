// ======================================
// CampusConnect - Student Dashboard
// ======================================


// 1. Select HTML elements

const eligibleJobsCount =
    document.getElementById("eligibleJobsCount");

const totalApplicationsCount =
    document.getElementById("totalApplicationsCount");

const savedJobsCount =
    document.getElementById("savedJobsCount");

const pendingApplicationsCount =
    document.getElementById("pendingApplicationsCount");


// 2. Retrieve saved jobs

const dashboardSavedJobs = JSON.parse(
    localStorage.getItem("savedJobs")
) || [];


// 3. Calculate dashboard statistics

function updateDashboardStats() {

    // Calculate eligible jobs

    const eligibleJobs = jobs.filter(function (job) {

      return isJobOpen(job) && checkEligibility(
    currentStudent,
    job
).isEligible;

    });


    // Retrieve current student's applications

    const studentApplications = applications.filter(
        function (application) {

            return application.studentId === currentStudent.id;

        }
    );


    // Calculate pending applications

    const pendingApplications = studentApplications.filter(
        function (application) {

            return application.status === "PENDING";

        }
    );


    // Calculate saved jobs

    const studentSavedJobs = jobs.filter(function (job) {

        return dashboardSavedJobs.includes(job.id);

    });


    // Update HTML elements

    eligibleJobsCount.textContent =
        eligibleJobs.length;

    totalApplicationsCount.textContent =
        studentApplications.length;

    savedJobsCount.textContent =
        studentSavedJobs.length;

    pendingApplicationsCount.textContent =
        pendingApplications.length;

}


// 4. Initialize dashboard

updateDashboardStats();


// 5. Display Student Profile

function displayStudentProfile() {

    document.getElementById("welcomeName").textContent =
        `Welcome, ${currentStudent.fullName}!`;


    // Generate profile initials

    const initials = currentStudent.fullName
        .split(" ")
        .map(function (name) {

            return name.charAt(0);

        })
        .join("")
        .toUpperCase();


    document.getElementById("profileAvatar").textContent =
        initials;

    document.getElementById("profileName").textContent =
        currentStudent.fullName;

    document.getElementById("profileSummary").textContent =
        `${currentStudent.degree} | ${currentStudent.branch} | Batch ${currentStudent.graduationYear}`;


    // Personal information

    document.getElementById("profileFullName").textContent =
        currentStudent.fullName;

    document.getElementById("profileEmail").textContent =
        currentStudent.email;

    document.getElementById("profilePhone").textContent =
        currentStudent.phone;


    // Academic information

    document.getElementById("profileRollNumber").textContent =
        currentStudent.rollNumber;

    document.getElementById("profileCollege").textContent =
        currentStudent.college;

    document.getElementById("profileBranch").textContent =
        currentStudent.branch;

    document.getElementById("profileCgpa").textContent =
        `${currentStudent.cgpa} / 10`;

    document.getElementById("profileYear").textContent =
        currentStudent.graduationYear;

    document.getElementById("profileBacklogs").textContent =
        currentStudent.backlogs;


    // Professional links

    document.getElementById("profileGithub").textContent =
        currentStudent.github;

    document.getElementById("profileLinkedin").textContent =
        currentStudent.linkedin;


    // Display technical skills

    const profileSkills =
        document.getElementById("profileSkills");

    profileSkills.innerHTML = "";

    currentStudent.skills.forEach(function (skill) {

        const skillTag = document.createElement("span");

        skillTag.className = "skill-tag";

        skillTag.textContent = skill;

        profileSkills.appendChild(skillTag);

    });

}


// 6. Initialize student profile

displayStudentProfile();


// 7. Display Saved Jobs

function displaySavedJobs() {

    const container =
        document.getElementById("savedJobsContainer");

    container.innerHTML = "";


    // Find saved jobs

    const studentSavedJobs = jobs.filter(function (job) {

        return dashboardSavedJobs.includes(job.id);

    });


    // Handle empty saved jobs

    if (studentSavedJobs.length === 0) {

        container.textContent =
            "You have not saved any jobs yet.";

        return;

    }


    // Generate saved job cards safely

    studentSavedJobs.forEach(function (job) {

        const jobCard = `

            <article class="card recommendation-card">

                <h3>${escapeHtml(job.title)}</h3>

                <p>${escapeHtml(job.company)}</p>

                <p>
                    ${escapeHtml(job.location)} |
                    ${escapeHtml(job.type.replaceAll("_", " "))}
                </p>

                <p class="job-salary">
                    ${escapeHtml(job.salary)}
                </p>

                <p>
                    Minimum CGPA: ${escapeHtml(job.minCgpa)}
                </p>

                <a href="jobs.html#job-${escapeHtml(job.id)}"
                   class="btn btn-outline">

                    View Job

                </a>

            </article>

        `;

        container.insertAdjacentHTML(
            "beforeend",
            jobCard
        );

    });

}


// Initialize saved jobs

displaySavedJobs();


// 8. Display Recent Applications

function displayRecentApplications() {

    const tableBody =
        document.getElementById("recentApplicationsBody");

    tableBody.innerHTML = "";


    // Get current student's applications

    const studentApplications = applications.filter(
        function (application) {

            return application.studentId === currentStudent.id;

        }
    );


    // Sort newest applications first

    studentApplications.sort(function (a, b) {

        return new Date(b.appliedDate) -
               new Date(a.appliedDate);

    });


    // Display only five recent applications

    const recentApplications =
        studentApplications.slice(0, 5);


    // Handle empty applications

    if (recentApplications.length === 0) {

        tableBody.innerHTML = `

            <tr>
                <td colspan="5">
                    No applications submitted yet.
                </td>
            </tr>

        `;

        return;

    }


    // Generate table rows

    recentApplications.forEach(function (application) {

        const row = document.createElement("tr");

        const values = [

            application.applicationId.slice(0, 8).toUpperCase(),

            application.company,

            application.jobTitle,

            new Date(application.appliedDate)
                .toLocaleDateString("en-IN"),

            application.status

        ];


        values.forEach(function (value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        tableBody.appendChild(row);

    });

}


// Initialize recent applications

displayRecentApplications();