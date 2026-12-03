// CampusConnect - Application Management

// Retrieve existing applications

let applications = JSON.parse(
    localStorage.getItem("applications")
) || [];


// Check whether a student has already applied

function hasApplied(studentId, jobId) {

    return applications.some(function (application) {

        return application.studentId === studentId &&
               application.jobId === jobId;

    });

}


// Create a new application

function createApplication(student, job) {
   const latestJob = loadJobs().find(function (item) {

    return item.id === job.id;

});

if (!latestJob || !isJobOpen(latestJob)) {

    return {

        success: false,

        message: "This job is no longer accepting applications."

    };

}

job = latestJob;
    // Check eligibility

    const eligibility = checkEligibility(student, job);

    if (!eligibility.isEligible) {

        return {
            success: false,
            message: "You are not eligible for this job."
        };

    }


    // Prevent duplicate applications

    if (hasApplied(student.id, job.id)) {

        return {
            success: false,
            message: "You have already applied for this job."
        };

    }


    // Create application object

    const newApplication = {

        applicationId: crypto.randomUUID(),

        studentId: student.id,

        studentName: student.fullName,

        jobId: job.id,

        jobTitle: job.title,

        company: job.company,

        location: job.location,

        appliedDate: new Date().toISOString(),

        status: "PENDING"

    };


    // Add application to array

    applications.push(newApplication);


    // Store applications

    localStorage.setItem(
        "applications",
        JSON.stringify(applications)
    );


    return {
        success: true,
        message: "Application submitted successfully!",
        application: newApplication
    };

}
// Withdraw an application

function withdrawApplication(studentId, applicationId) {

    const application = applications.find(
        function (application) {

            return application.applicationId === applicationId
                && application.studentId === studentId;

        }
    );


    // Check whether application exists

    if (!application) {

        return {
            success: false,
            message: "Application not found."
        };

    }


    // Check application status

    if (application.status !== "PENDING") {

        return {
            success: false,
            message: "Only pending applications can be withdrawn."
        };

    }


    // Update application status

    application.status = "WITHDRAWN";

    application.withdrawnDate =
        new Date().toISOString();


    // Save updated applications

    localStorage.setItem(
        "applications",
        JSON.stringify(applications)
    );


    return {

        success: true,

        message: "Application withdrawn successfully!",

        application: application

    };

}
// Allowed Application Status Transitions

function getAllowedStatuses(status) {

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


// Update Application Status

function updateApplicationStatus(
    applicationId,
    recruiterId,
    newStatus
) {

    applications =
        JSON.parse(localStorage.getItem("applications")) || [];

    const application = applications.find(function (item) {

        return item.applicationId === applicationId;

    });

    if (!application) {

        return {
            success: false,
            message: "Application not found."
        };

    }

    const job = loadJobs().find(function (job) {

        return job.id === application.jobId &&
               job.recruiterId === recruiterId;

    });

    if (!job) {

        return {
            success: false,
            message: "Unauthorized action."
        };

    }

    const allowedStatuses =
        getAllowedStatuses(application.status);

    if (!allowedStatuses.includes(newStatus)) {

        return {
            success: false,
            message: "Invalid status transition."
        };

    }

    const previousApplication = { ...application };

    application.status = newStatus;

    application.updatedAt = new Date().toISOString();

    try {

        localStorage.setItem(
            "applications",
            JSON.stringify(applications)
        );

    } catch (error) {

        Object.assign(application, previousApplication);

        if (!("updatedAt" in previousApplication)) {
            delete application.updatedAt;
        }

        return {
            success: false,
            message: "Unable to save application status."
        };

    }

    return {

        success: true,

        message: "Application status updated successfully!",

        application: application

    };

}