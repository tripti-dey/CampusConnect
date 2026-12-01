// ======================================
// CampusConnect - Application Tracking
// ======================================


// 1. Retrieve current student's applications

function getStudentApplications() {

    return applications.filter(function (application) {

        return application.studentId === currentStudent.id;

    });

}


// 2. Count applications by status

function countByStatus(applicationList, status) {

    return applicationList.filter(function (application) {

        return application.status === status;

    }).length;

}


// 3. Update application statistics

function updateApplicationStats() {

    const studentApplications =
        getStudentApplications();


    document.getElementById("totalCount").textContent =
        studentApplications.length;


    document.getElementById("pendingCount").textContent =
        countByStatus(studentApplications, "PENDING");


    document.getElementById("shortlistedCount").textContent =
        countByStatus(studentApplications, "SHORTLISTED");


    document.getElementById("interviewCount").textContent =
        countByStatus(studentApplications, "INTERVIEW");


    document.getElementById("selectedCount").textContent =
        countByStatus(studentApplications, "SELECTED");


    document.getElementById("rejectedCount").textContent =
        countByStatus(studentApplications, "REJECTED");

}


// 4. Initialize statistics

updateApplicationStats();
// 5. Display Application History

function displayApplications(applicationList) {

    const tableBody =
        document.getElementById("applicationTableBody");

    tableBody.innerHTML = "";


    // Handle empty applications

    if (applicationList.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    No applications found.
                </td>
            </tr>
        `;

        return;

    }


    // Generate application rows

    applicationList.forEach(function (application) {

        const row = document.createElement("tr");

        const values = [

            application.applicationId
                .slice(0, 8)
                .toUpperCase(),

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


        // Create action cell

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.type = "button";

        viewButton.className = "btn btn-outline view-application-btn";

        viewButton.textContent = "View";

        viewButton.dataset.applicationId =
            application.applicationId;

        


        actionCell.appendChild(viewButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

}


// 6. Initialize Application History

displayApplications(getStudentApplications());
// 7. Select filter elements

const applicationFilterForm =
    document.getElementById("application-filter-form");

const applicationSearchInput =
    document.getElementById("search");

const applicationStatusInput =
    document.getElementById("status");

const applicationSortInput =
    document.getElementById("sortBy");


// 8. Filter and sort applications

function filterApplications() {

    const searchTerm =
        applicationSearchInput.value.trim().toLowerCase();

    const selectedStatus =
        applicationStatusInput.value;

    const selectedSort =
        applicationSortInput.value;


    // Search and filter

    const filteredApplications =
        getStudentApplications().filter(function (application) {

            const matchesSearch =

                application.company.toLowerCase()
                    .includes(searchTerm)

                ||

                application.jobTitle.toLowerCase()
                    .includes(searchTerm);


            const matchesStatus =

                selectedStatus === ""

                ||

                application.status === selectedStatus;


            return matchesSearch && matchesStatus;

        });


    // Sort applications

    if (selectedSort === "NEWEST") {

        filteredApplications.sort(function (a, b) {

            return new Date(b.appliedDate) -
                   new Date(a.appliedDate);

        });

    } else if (selectedSort === "OLDEST") {

        filteredApplications.sort(function (a, b) {

            return new Date(a.appliedDate) -
                   new Date(b.appliedDate);

        });

    } else if (selectedSort === "COMPANY") {

        filteredApplications.sort(function (a, b) {

            return a.company.localeCompare(b.company);

        });

    }


    displayApplications(filteredApplications);

}


// 9. Handle filter form submission

applicationFilterForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();

        filterApplications();

    }
);


// 10. Handle reset

applicationFilterForm.addEventListener(
    "reset",
    function () {

        setTimeout(filterApplications, 0);

    }
);


// 11. Initialize filters

filterApplications();
// 12. Display Application Details

function displayApplicationDetails(application) {

    const container =
        document.getElementById("applicationDetailsContainer");

    container.innerHTML = `

        <article class="application-card">

            <div class="application-header">

                <div>
                    <h3 id="detailJobTitle"></h3>
                    <p id="detailCompany"></p>
                </div>

                <span id="detailStatus"></span>

            </div>

            <div class="profile-grid">

                <div class="profile-item">
                    <span>Application ID</span>
                    <strong id="detailApplicationId"></strong>
                </div>

                <div class="profile-item">
                    <span>Applied Date</span>
                    <strong id="detailAppliedDate"></strong>
                </div>

                <div class="profile-item">
                    <span>Location</span>
                    <strong id="detailLocation"></strong>
                </div>

                <div class="profile-item">
                    <span>Student Name</span>
                    <strong id="detailStudentName"></strong>
                </div>

            </div>


            <!-- Part 5: Recruitment Progress -->

            <div class="recruitment-section">

                <h4>Recruitment Progress</h4>

                <ol class="recruitment-progress">

                    ${generateRecruitmentProgress(application.status)}

                </ol>

                <div class="recruitment-feedback">

                    <h4>Application Update</h4>

                    <p id="recruitmentMessage"></p>

                </div>

            </div>

            <br>

          <div class="application-detail-actions">

    <a id="detailJobLink"
       class="btn btn-outline">

        View Job Posting

    </a>

    <button type="button"
            id="withdrawApplicationBtn"
            class="btn btn-withdraw"
            ${application.status !== "PENDING" ? "disabled" : ""}>

        ${application.status === "WITHDRAWN"
            ? "Application Withdrawn"
            : "Withdraw Application"}

    </button>

</div>

<p id="withdrawMessage"
   class="withdraw-message"
   aria-live="polite"></p>

        </article>

    `;


    // Populate application information

    document.getElementById("detailJobTitle").textContent =
        application.jobTitle;

    document.getElementById("detailCompany").textContent =
        application.company;

    document.getElementById("detailStatus").textContent =
        application.status;

    document.getElementById("detailApplicationId").textContent =
        application.applicationId.slice(0, 8).toUpperCase();

    document.getElementById("detailAppliedDate").textContent =
        new Date(application.appliedDate)
            .toLocaleDateString("en-IN");

    document.getElementById("detailLocation").textContent =
        application.location;

    document.getElementById("detailStudentName").textContent =
        application.studentName;


    // Part 6: Display recruitment status message

    document.getElementById("recruitmentMessage").textContent =
        getStatusMessage(application.status);


    // Connect the job posting

    document.getElementById("detailJobLink").href =
        `jobs.html#job-${application.jobId}`;
// Handle withdrawal

const withdrawButton =
    document.getElementById("withdrawApplicationBtn");


withdrawButton.addEventListener("click", function () {

    const confirmed = confirm(
        "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) {

        return;

    }


    const result = withdrawApplication(

        currentStudent.id,

        application.applicationId

    );


    if (result.success) {

        updateApplicationStats();

        filterApplications();

        displayApplicationDetails(result.application);

    }


    const message =
        document.getElementById("withdrawMessage");

    message.textContent = result.message;

    message.className = result.success

        ? "withdraw-message withdraw-success"

        : "withdraw-message withdraw-error";

});

    // Scroll to application details

    document.getElementById("application-details")
        .scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

}

// 13. Handle View Application Button

const applicationTableBody =
    document.getElementById("applicationTableBody");


applicationTableBody.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(".view-application-btn");


        if (!button) {

            return;

        }


        const applicationId =
            button.dataset.applicationId;


        const selectedApplication =
            getStudentApplications().find(
                function (application) {

                    return application.applicationId ===
                           applicationId;

                }
            );


        if (selectedApplication) {

            displayApplicationDetails(selectedApplication);

        }

    }
);
// 14. Generate Recruitment Progress

function generateRecruitmentProgress(status) {

    const stages = [
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected"
    ];

    const statusLevels = {

        PENDING: 0,

        SHORTLISTED: 1,

        INTERVIEW: 2,

        SELECTED: 3,

        REJECTED: 0,

        WITHDRAWN: 0

    };

    const currentLevel = statusLevels[status] ?? 0;


    return stages.map(function (stage, index) {

        const isCompleted = index <= currentLevel;

        return `

            <li class="${isCompleted ? "completed" : ""}">

                ${stage}

            </li>

        `;

    }).join("");

}
// 15. Generate Application Status Message

function getStatusMessage(status) {

    const messages = {

        PENDING:
            "Your application has been submitted and is awaiting review.",

        SHORTLISTED:
            "Your application has been shortlisted.",

        INTERVIEW:
            "You have reached the interview stage.",

        SELECTED:
            "Congratulations! You have been selected.",

        REJECTED:
            "Your application has been rejected.",

        WITHDRAWN:
            "You have withdrawn this application."

    };

    return messages[status] || "Status unavailable.";

}