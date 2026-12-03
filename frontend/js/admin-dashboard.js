
// ==========================================
// CAMPUSCONNECT ADMIN DASHBOARD
// ==========================================


// 1. Initialize Admin Dashboard

console.log("Admin Dashboard loaded successfully.");
console.log("Current Admin:", currentAdmin);


// 2. Utility Functions

function adminElement(id) {

    return document.getElementById(id);

}


function adminFormatDate(dateValue) {

    if (!dateValue) {
        return "Not Available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Invalid Date";
    }

    return date.toLocaleDateString("en-IN", {

        day: "numeric",
        month: "short",
        year: "numeric"

    });

}


function adminStatusClass(status) {

    const successStatuses = [
        "ACTIVE",
        "APPROVED",
        "SELECTED",
        "SHORTLISTED",
        "PLACED"
    ];

    const warningStatuses = [
        "PENDING",
        "INTERVIEW",
        "EXPIRED",
        "NOT PLACED"
    ];

    if (successStatuses.includes(status)) {
        return "status-success";
    }

    if (warningStatuses.includes(status)) {
        return "status-warning";
    }

    return "status-danger";

}


function adminStatusBadge(status) {

    return `
        <span class="status ${adminStatusClass(status)}">
            ${escapeHtml(status)}
        </span>
    `;

}


function adminEmptyRow(columnCount, message) {

    return `
        <tr>
            <td colspan="${columnCount}">
                ${escapeHtml(message)}
            </td>
        </tr>
    `;

}


// 3. Display Admin Profile

function displayAdminProfile() {

    adminElement("adminWelcomeName").textContent =
        currentAdmin.fullName;

}


// 4. Student Placement Status

function getStudentPlacementStatus(studentId) {

    const isPlaced = applications.some(application =>

        application.studentId === studentId &&
        application.status === "SELECTED"

    );

    return isPlaced ? "Placed" : "Not Placed";

}


// 5. Calculate Admin Statistics

function getAdminStats() {

    const registeredStudentIds = new Set(

        registeredStudents.map(student => student.id)

    );

    const placedStudentIds = new Set(

        applications
            .filter(application =>

                application.status === "SELECTED" &&
                registeredStudentIds.has(application.studentId)

            )
            .map(application => application.studentId)

    );

    return {

        totalStudents: registeredStudents.length,

        totalRecruiters: registeredRecruiters.length,

        totalJobs: jobs.length,

        totalApplications: applications.length,

        placedStudents: placedStudentIds.size,

        pendingApprovals: registeredRecruiters.filter(
            recruiter => recruiter.accountStatus === "PENDING"
        ).length

    };

}


// 6. Display Admin Statistics

function updateAdminStats() {

    const stats = getAdminStats();

    adminElement("adminTotalStudents").textContent =
        stats.totalStudents;

    adminElement("adminTotalRecruiters").textContent =
        stats.totalRecruiters;

    adminElement("adminTotalJobs").textContent =
        stats.totalJobs;

    adminElement("adminTotalApplications").textContent =
        stats.totalApplications;

    adminElement("adminPlacedStudents").textContent =
        stats.placedStudents;

    adminElement("adminPendingApprovals").textContent =
        stats.pendingApprovals;

}


// ==========================================
// STUDENT MANAGEMENT
// ==========================================


// 7. Display Registered Students

function displayRegisteredStudents(
    studentList = registeredStudents
) {

    const tableBody = adminElement("adminStudentsBody");

    if (studentList.length === 0) {

        tableBody.innerHTML = adminEmptyRow(
            8,
            "No students found."
        );

        return;

    }

    tableBody.innerHTML = studentList.map(student => {

        const placementStatus =
            getStudentPlacementStatus(student.id);

        return `

            <tr>

                <td>
                    STU${String(student.id).padStart(3, "0")}
                </td>

                <td>${escapeHtml(student.fullName)}</td>

                <td>${escapeHtml(student.rollNumber)}</td>

                <td>${escapeHtml(student.branch)}</td>

                <td>${escapeHtml(student.cgpa)}</td>

                <td>
                    <span class="status ${
                        placementStatus === "Placed"
                            ? "status-success"
                            : "status-warning"
                    }">
                        ${placementStatus}
                    </span>
                </td>

                <td>
                    ${adminStatusBadge(student.accountStatus)}
                </td>

                <td>

                    <button
                        type="button"
                        class="btn btn-outline student-status-btn"
                        data-student-id="${student.id}">

                        ${
                            student.accountStatus === "ACTIVE"
                                ? "Deactivate"
                                : "Activate"
                        }

                    </button>

                </td>

            </tr>

        `;

    }).join("");

}


// 8. Filter Students

function filterRegisteredStudents() {

    const searchTerm = adminElement("studentSearch")
        .value.trim().toLowerCase();

    const selectedBranch =
        adminElement("studentBranch").value;

    const selectedStatus =
        adminElement("accountStatus").value;

    const filteredStudents = registeredStudents.filter(
        student => {

            const matchesSearch =

                String(student.fullName)
                    .toLowerCase()
                    .includes(searchTerm) ||

                String(student.rollNumber)
                    .toLowerCase()
                    .includes(searchTerm);

            const matchesBranch =

                selectedBranch === "" ||
                student.branch === selectedBranch;

            const matchesStatus =

                selectedStatus === "" ||
                student.accountStatus === selectedStatus;

            return matchesSearch &&
                   matchesBranch &&
                   matchesStatus;

        }
    );

    displayRegisteredStudents(filteredStudents);

}


// 9. Activate or Deactivate Student

function toggleStudentStatus(studentId) {

    const student = registeredStudents.find(
        student => student.id === studentId
    );

    if (!student) {
        return;
    }

    const newStatus = student.accountStatus === "ACTIVE"
        ? "INACTIVE"
        : "ACTIVE";

    if (!confirm(
        `Change ${student.fullName}'s status to ${newStatus}?`
    )) {
        return;
    }

    const previousStatus = student.accountStatus;

    student.accountStatus = newStatus;

    try {

        saveStudents();

    } catch (error) {

        student.accountStatus = previousStatus;

        alert("Unable to save student status.");

        return;

    }

    filterRegisteredStudents();

    updateAdminStats();

    displayPlacementReports();

}


// ==========================================
// RECRUITER MANAGEMENT
// ==========================================


// 10. Display Pending Recruiters

function displayPendingRecruiters() {

    const container = adminElement("pendingRecruitersList");

    const pendingRecruiters = registeredRecruiters.filter(
        recruiter => recruiter.accountStatus === "PENDING"
    );

    if (pendingRecruiters.length === 0) {

        container.innerHTML =
            "<p>No pending recruiter approvals.</p>";

        return;

    }

    container.innerHTML = pendingRecruiters.map(recruiter => `

        <div class="card approval-card">

            <h3>${escapeHtml(recruiter.companyName)}</h3>

            <p>
                Recruiter: ${escapeHtml(recruiter.fullName)}
            </p>

            <p>
                Recruiter ID:
                REC${String(recruiter.id).padStart(3, "0")}
            </p>

            ${adminStatusBadge("PENDING")}

            <div class="form-actions">

                <button
                    type="button"
                    class="btn btn-primary recruiter-approval-btn"
                    data-recruiter-id="${recruiter.id}"
                    data-status="APPROVED">
                    Approve
                </button>

                <button
                    type="button"
                    class="btn btn-outline recruiter-approval-btn"
                    data-recruiter-id="${recruiter.id}"
                    data-status="REJECTED">
                    Reject
                </button>

            </div>

        </div>

    `).join("");

}


// 11. Approve or Reject Recruiter

function updateRecruiterApproval(recruiterId, newStatus) {

    const recruiter = registeredRecruiters.find(
        recruiter => recruiter.id === recruiterId
    );

    if (!recruiter ||
        recruiter.accountStatus !== "PENDING") {

        return;

    }

    if (!["APPROVED", "REJECTED"].includes(newStatus)) {
        return;
    }

    if (!confirm(
        `Change ${recruiter.companyName} status to ${newStatus}?`
    )) {
        return;
    }

    const previousStatus = recruiter.accountStatus;

    recruiter.accountStatus = newStatus;

    try {

        saveRecruiters();

    } catch (error) {

        recruiter.accountStatus = previousStatus;

        alert("Unable to save recruiter approval.");

        return;

    }

    displayPendingRecruiters();

    displayRegisteredRecruiters();

    updateAdminStats();

}


// 12. Display Recruiter Accounts

function displayRegisteredRecruiters() {

    const tableBody = adminElement("adminRecruitersBody");

    const recruiterList = registeredRecruiters.filter(
        recruiter => recruiter.accountStatus !== "PENDING"
    );

    if (recruiterList.length === 0) {

        tableBody.innerHTML = adminEmptyRow(
            6,
            "No recruiter accounts found."
        );

        return;

    }

    tableBody.innerHTML = recruiterList.map(recruiter => {

        const jobsPosted = jobs.filter(
            job => job.recruiterId === recruiter.id
        ).length;

        let actionButton = "No actions available";

        if (
            recruiter.accountStatus === "APPROVED" ||
            recruiter.accountStatus === "SUSPENDED"
        ) {

            actionButton = `

                <button
                    type="button"
                    class="btn btn-outline recruiter-status-btn"
                    data-recruiter-id="${recruiter.id}">

                    ${
                        recruiter.accountStatus === "APPROVED"
                            ? "Suspend"
                            : "Reactivate"
                    }

                </button>

            `;

        }

        return `

            <tr>

                <td>
                    REC${String(recruiter.id).padStart(3, "0")}
                </td>

                <td>${escapeHtml(recruiter.fullName)}</td>

                <td>${escapeHtml(recruiter.companyName)}</td>

                <td>${jobsPosted}</td>

                <td>
                    ${adminStatusBadge(recruiter.accountStatus)}
                </td>

                <td>${actionButton}</td>

            </tr>

        `;

    }).join("");

}


// 13. Suspend or Reactivate Recruiter

function toggleRecruiterStatus(recruiterId) {

    const recruiter = registeredRecruiters.find(
        recruiter => recruiter.id === recruiterId
    );

    if (!recruiter) {
        return;
    }

    if (!["APPROVED", "SUSPENDED"].includes(
        recruiter.accountStatus
    )) {
        return;
    }

    const newStatus = recruiter.accountStatus === "APPROVED"
        ? "SUSPENDED"
        : "APPROVED";

    if (!confirm(
        `Change ${recruiter.companyName} status to ${newStatus}?`
    )) {
        return;
    }

    const previousStatus = recruiter.accountStatus;

    recruiter.accountStatus = newStatus;

    try {

        saveRecruiters();

    } catch (error) {

        recruiter.accountStatus = previousStatus;

        alert("Unable to save recruiter status.");

        return;

    }

    displayRegisteredRecruiters();

    updateAdminStats();

}


// ==========================================
// JOB MANAGEMENT
// ==========================================


// 14. Get Job Display Status

function getAdminJobStatus(job) {

    if (job.status === "CLOSED") {
        return "CLOSED";
    }

    if (job.status === "ACTIVE" && !isJobOpen(job)) {
        return "EXPIRED";
    }

    return job.status;

}


// 15. Display Jobs

function displayAdminJobs(jobList = jobs) {

    const tableBody = adminElement("adminJobsBody");

    if (jobList.length === 0) {

        tableBody.innerHTML = adminEmptyRow(
            7,
            "No jobs found."
        );

        return;

    }

    tableBody.innerHTML = jobList.map(job => {

        const status = getAdminJobStatus(job);

        const viewLink = isJobOpen(job)
            ? `
                <a href="jobs.html#job-${job.id}"
                   class="btn btn-outline">
                    View
                </a>
              `
            : "";

        return `

            <tr>

                <td>JOB${job.id}</td>

                <td>${escapeHtml(job.title)}</td>

                <td>${escapeHtml(job.company)}</td>

                <td>${escapeHtml(job.minCgpa)}</td>

                <td>${adminFormatDate(job.deadline)}</td>

                <td>${adminStatusBadge(status)}</td>

                <td>

                    <div class="table-actions">

                        ${viewLink}

                        <button
                            type="button"
                            class="btn btn-outline admin-job-status-btn"
                            data-job-id="${job.id}">

                            ${
                                job.status === "ACTIVE"
                                    ? "Close"
                                    : "Reopen"
                            }

                        </button>

                    </div>

                </td>

            </tr>

        `;

    }).join("");

}


// 16. Filter Jobs

function filterAdminJobs() {

    const searchTerm = adminElement("adminJobSearch")
        .value.trim().toLowerCase();

    const selectedStatus =
        adminElement("adminJobStatus").value;

    const filteredJobs = jobs.filter(job => {

        const matchesSearch =

            job.title.toLowerCase().includes(searchTerm) ||
            job.company.toLowerCase().includes(searchTerm);

        const matchesStatus =

            selectedStatus === "" ||
            getAdminJobStatus(job) === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    displayAdminJobs(filteredJobs);

}


// 17. Close or Reopen Job

function toggleAdminJobStatus(jobId) {

    jobs = loadJobs();

    const job = jobs.find(job => job.id === jobId);

    if (!job) {

        alert("Job not found.");

        return;

    }

    const newStatus = job.status === "ACTIVE"
        ? "CLOSED"
        : "ACTIVE";

    if (newStatus === "ACTIVE") {

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const deadline = new Date(job.deadline + "T00:00:00");

        if (
            Number.isNaN(deadline.getTime()) ||
            deadline < today
        ) {

            alert("This job has expired. Update its deadline before reopening.");

            return;

        }

    }

    if (!confirm(
        `Change ${job.title} status to ${newStatus}?`
    )) {
        return;
    }

    const previousStatus = job.status;

    job.status = newStatus;

    try {

        saveJobs();

    } catch (error) {

        job.status = previousStatus;

        alert("Unable to save job status.");

        return;

    }

    filterAdminJobs();

    displayRegisteredRecruiters();

    updateAdminStats();

}


// ==========================================
// APPLICATION MANAGEMENT
// ==========================================


// 18. Display Applications

function displayAdminApplications(
    applicationList = applications
) {

    const tableBody =
        adminElement("adminApplicationsBody");

    if (applicationList.length === 0) {

        tableBody.innerHTML = adminEmptyRow(
            6,
            "No applications found."
        );

        return;

    }

    const sortedApplications = [...applicationList].sort(
        (a, b) =>
            new Date(b.appliedDate) - new Date(a.appliedDate)
    );

    tableBody.innerHTML = sortedApplications.map(
        application => {

            const applicationId = String(
                application.applicationId
            ).slice(0, 8).toUpperCase();

            return `

                <tr>

                    <td>APP-${escapeHtml(applicationId)}</td>

                    <td>
                        ${escapeHtml(application.studentName)}
                    </td>

                    <td>
                        ${escapeHtml(application.jobTitle)}
                    </td>

                    <td>
                        ${escapeHtml(application.company)}
                    </td>

                    <td>
                        ${adminFormatDate(application.appliedDate)}
                    </td>

                    <td>
                        ${adminStatusBadge(application.status)}
                    </td>

                </tr>

            `;

        }
    ).join("");

}


// 19. Filter Applications

function filterAdminApplications() {

    const searchTerm = adminElement("adminApplicationSearch")
        .value.trim().toLowerCase();

    const selectedStatus =
        adminElement("adminApplicationStatus").value;

    const filteredApplications = applications.filter(
        application => {

            const matchesSearch =

                application.studentName
                    .toLowerCase()
                    .includes(searchTerm) ||

                application.jobTitle
                    .toLowerCase()
                    .includes(searchTerm) ||

                application.company
                    .toLowerCase()
                    .includes(searchTerm);

            const matchesStatus =

                selectedStatus === "" ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;

        }
    );

    displayAdminApplications(filteredApplications);

}


// ==========================================
// PLACEMENT REPORTS
// ==========================================


// 20. Calculate Placement Reports

function getPlacementReports() {

    const branches = [

        "CSE",
        "ECE",
        "IT",
        "EE",
        "ME",
        "CE",
        "OTHER"

    ];

    return branches.map(branch => {

        const students = registeredStudents.filter(
            student => student.branch === branch
        );

        const placedStudents = students.filter(
            student =>
                getStudentPlacementStatus(student.id) === "Placed"
        ).length;

        const totalStudents = students.length;

        const placementRate = totalStudents === 0
            ? 0
            : (placedStudents / totalStudents) * 100;

        return {

            branch: branch,

            totalStudents: totalStudents,

            placedStudents: placedStudents,

            notPlacedStudents:
                totalStudents - placedStudents,

            placementRate: placementRate

        };

    });

}


// 21. Display Placement Reports

function displayPlacementReports() {

    const stats = getAdminStats();

    const totalStudents = stats.totalStudents;

    const placedStudents = stats.placedStudents;

    const placementRate = totalStudents === 0
        ? 0
        : (placedStudents / totalStudents) * 100;

    adminElement("placementSummary").textContent =
        `${placedStudents} out of ${totalStudents} students placed`;

    adminElement("placementPercentage").textContent =
        `${placementRate.toFixed(2)}%`;

    adminElement("overallPlacementProgress").value =
        placementRate;

    const reports = getPlacementReports();

    adminElement("branchReport").innerHTML = reports.map(
        report => `

            <div class="report-row">

                <span>${report.branch}</span>

                <progress
                    value="${report.placementRate}"
                    max="100"
                    aria-label="${report.branch} placement">
                </progress>

                <strong>
                    ${report.placementRate.toFixed(2)}%
                </strong>

            </div>

        `
    ).join("");

    adminElement("placementReportBody").innerHTML =
        reports.map(report => `

            <tr>

                <td>${report.branch}</td>

                <td>${report.totalStudents}</td>

                <td>${report.placedStudents}</td>

                <td>${report.notPlacedStudents}</td>

                <td>
                    ${report.placementRate.toFixed(2)}%
                </td>

            </tr>

        `).join("");

    adminElement("placementReportFooter").innerHTML = `

        <tr>

            <th>Total</th>

            <th>${totalStudents}</th>

            <th>${placedStudents}</th>

            <th>${totalStudents - placedStudents}</th>

            <th>${placementRate.toFixed(2)}%</th>

        </tr>

    `;

}


// ==========================================
// ANNOUNCEMENT MANAGEMENT
// ==========================================


// 22. Display Announcements

function displayAnnouncements() {

    const container = adminElement("announcementsList");

    if (announcements.length === 0) {

        container.innerHTML =
            "<li>No announcements published.</li>";

        return;

    }

    const sortedAnnouncements = [...announcements].sort(
        (a, b) =>
            new Date(b.publishedAt) - new Date(a.publishedAt)
    );

    container.innerHTML = sortedAnnouncements.map(
        announcement => `

            <li class="admin-announcement">

                <h3>
                    ${escapeHtml(announcement.title)}
                </h3>

                <p>
                    ${escapeHtml(announcement.message)}
                </p>

                <p>
                    Audience: ${escapeHtml(announcement.audience)}
                </p>

                <small>

                    Published by:
                    ${escapeHtml(announcement.publishedBy)}

                    |

                    ${adminFormatDate(announcement.publishedAt)}

                </small>

                <div class="form-actions">

                    <button
                        type="button"
                        class="btn btn-outline delete-announcement-btn"
                        data-announcement-id="${escapeHtml(announcement.id)}">
                        Delete
                    </button>

                </div>

            </li>

        `
    ).join("");

}


// 23. Publish Announcement

function publishAnnouncement(event) {

    event.preventDefault();

    const title = adminElement("announcementTitle")
        .value.trim();

    const audience = adminElement("audience").value;

    const message = adminElement("message")
        .value.trim();

    const messageElement =
        adminElement("announcementMessage");

    if (

        title.length < 3 ||
        title.length > 150 ||
        message.length < 10 ||
        message.length > 1000 ||
        !["ALL", "STUDENT", "RECRUITER"].includes(audience)

    ) {

        messageElement.textContent =
            "Enter a valid title, audience and message.";

        messageElement.style.color = "#ef4444";

        return;

    }

    const newAnnouncement = {

        id: generateAnnouncementId(),

        title: title,

        audience: audience,

        message: message,

        publishedBy: currentAdmin.fullName,

        publishedAt: new Date().toISOString()

    };

    announcements.push(newAnnouncement);

    try {

        saveAnnouncements();

    } catch (error) {

        announcements.pop();

        messageElement.textContent =
            "Unable to publish announcement.";

        messageElement.style.color = "#ef4444";

        return;

    }

    adminElement("announcement-form").reset();

    messageElement.textContent =
        "Announcement published successfully!";

    messageElement.style.color = "#22c55e";

    displayAnnouncements();

}


// 24. Delete Announcement

function deleteAnnouncement(announcementId) {

    const announcement = announcements.find(
        announcement => announcement.id === announcementId
    );

    if (!announcement) {
        return;
    }

    if (!confirm(
        `Delete announcement "${announcement.title}"?`
    )) {
        return;
    }

    const previousAnnouncements = [...announcements];

    announcements = announcements.filter(
        announcement => announcement.id !== announcementId
    );

    try {

        saveAnnouncements();

    } catch (error) {

        announcements = previousAnnouncements;

        alert("Unable to delete announcement.");

        return;

    }

    displayAnnouncements();

}


// ==========================================
// EVENT LISTENERS
// ==========================================


// 25. Student Filter Events

adminElement("student-filter-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        filterRegisteredStudents();

    });


adminElement("student-filter-form")
    .addEventListener("reset", function () {

        setTimeout(filterRegisteredStudents, 0);

    });


// 26. Student Account Events

adminElement("adminStudentsBody")
    .addEventListener("click", function (event) {

        const button = event.target.closest(
            ".student-status-btn"
        );

        if (!button) {
            return;
        }

        toggleStudentStatus(
            Number(button.dataset.studentId)
        );

    });


// 27. Recruiter Approval Events

adminElement("pendingRecruitersList")
    .addEventListener("click", function (event) {

        const button = event.target.closest(
            ".recruiter-approval-btn"
        );

        if (!button) {
            return;
        }

        updateRecruiterApproval(

            Number(button.dataset.recruiterId),

            button.dataset.status

        );

    });


// 28. Recruiter Account Events

adminElement("adminRecruitersBody")
    .addEventListener("click", function (event) {

        const button = event.target.closest(
            ".recruiter-status-btn"
        );

        if (!button) {
            return;
        }

        toggleRecruiterStatus(
            Number(button.dataset.recruiterId)
        );

    });


// 29. Job Filter Events

adminElement("admin-job-filter-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        filterAdminJobs();

    });


adminElement("admin-job-filter-form")
    .addEventListener("reset", function () {

        setTimeout(filterAdminJobs, 0);

    });


// 30. Job Management Events

adminElement("adminJobsBody")
    .addEventListener("click", function (event) {

        const button = event.target.closest(
            ".admin-job-status-btn"
        );

        if (!button) {
            return;
        }

        toggleAdminJobStatus(
            Number(button.dataset.jobId)
        );

    });


// 31. Application Filter Events

adminElement("admin-application-filter-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        filterAdminApplications();

    });


adminElement("admin-application-filter-form")
    .addEventListener("reset", function () {

        setTimeout(filterAdminApplications, 0);

    });


// 32. Announcement Events

adminElement("announcement-form")
    .addEventListener("submit", publishAnnouncement);


adminElement("announcementsList")
    .addEventListener("click", function (event) {

        const button = event.target.closest(
            ".delete-announcement-btn"
        );

        if (!button) {
            return;
        }

        deleteAnnouncement(
            button.dataset.announcementId
        );

    });


// ==========================================
// DASHBOARD INITIALIZATION
// ==========================================


// 33. Initialize All Dashboard Modules

function initializeAdminDashboard() {

    jobs = loadJobs();

    applications = loadAdminData("applications", []);

    displayAdminProfile();

    updateAdminStats();

    filterRegisteredStudents();

    displayPendingRecruiters();

    displayRegisteredRecruiters();

    filterAdminJobs();

    filterAdminApplications();

    displayPlacementReports();

    displayAnnouncements();

    console.log("All Admin Dashboard modules initialized successfully.");

    console.table(getAdminStats());

}


// 34. Refresh Data When Another Tab Updates

window.addEventListener("storage", function (event) {

    const watchedKeys = [

        "campusConnectJobs",

        "applications",

        "campusConnectStudents",

        "campusConnectRecruiters",

        "campusConnectAnnouncements"

    ];

    if (event.key !== null &&
        !watchedKeys.includes(event.key)) {

        return;

    }

    registeredStudents = loadAdminData(

        "campusConnectStudents",

        defaultAdminStudents

    );

    registeredRecruiters = loadAdminData(

        "campusConnectRecruiters",

        defaultAdminRecruiters

    );

    announcements = loadAdminData(

        "campusConnectAnnouncements",

        defaultAdminAnnouncements

    );

    initializeAdminDashboard();

});


// 35. Start Admin Dashboard

initializeAdminDashboard();
