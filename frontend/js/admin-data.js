
// ==========================================
// CAMPUSCONNECT ADMIN DATA
// ==========================================


// 1. Current Admin

const currentAdmin = {

    id: 1,
    fullName: "Placement Administrator",
    email: "admin@campusconnect.com",
    designation: "Training and Placement Officer",
    role: "ADMIN",
    accountStatus: "ACTIVE"

};


// 2. Default Student Records

const defaultAdminStudents = [

    {
        ...currentStudent,
        accountStatus: "ACTIVE"
    }

];


// 3. Default Recruiter Records

const defaultAdminRecruiters = [

    {
        ...currentRecruiter
    },

    {
        id: 2,
        fullName: "Vikram Sharma",
        companyName: "Example Innovations",
        accountStatus: "APPROVED"
    },

    {
        id: 3,
        fullName: "Neha Singh",
        companyName: "Example Electronics",
        accountStatus: "APPROVED"
    },

    {
        id: 4,
        fullName: "Arjun Kumar",
        companyName: "Example Solutions",
        accountStatus: "APPROVED"
    },

    {
        id: 5,
        fullName: "Rohan Gupta",
        companyName: "Example Analytics",
        accountStatus: "PENDING"
    }

];


// 4. Default Announcements

const defaultAdminAnnouncements = [

    {
        id: "ANN001",
        title: "Upcoming Campus Placement Drive",
        audience: "STUDENT",
        message: "Students are advised to complete their profiles and prepare their resumes.",
        publishedBy: currentAdmin.fullName,
        publishedAt: "2026-11-27T10:00:00"
    }

];


// 5. Load Local Storage Data

function loadAdminData(key, defaultData) {

    try {

        const storedData = localStorage.getItem(key);

        if (storedData === null) {
            return JSON.parse(JSON.stringify(defaultData));
        }

        const parsedData = JSON.parse(storedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid stored data.");
        }

        return parsedData;

    } catch (error) {

        console.error("Unable to load:", key, error);

        return JSON.parse(JSON.stringify(defaultData));

    }

}


// 6. Initialize Data

let registeredStudents = loadAdminData(
    "campusConnectStudents",
    defaultAdminStudents
);

let registeredRecruiters = loadAdminData(
    "campusConnectRecruiters",
    defaultAdminRecruiters
);

let announcements = loadAdminData(
    "campusConnectAnnouncements",
    defaultAdminAnnouncements
);


// 7. Save Student Records

function saveStudents() {

    localStorage.setItem(
        "campusConnectStudents",
        JSON.stringify(registeredStudents)
    );

}


// 8. Save Recruiter Records

function saveRecruiters() {

    localStorage.setItem(
        "campusConnectRecruiters",
        JSON.stringify(registeredRecruiters)
    );

}


// 9. Save Announcements

function saveAnnouncements() {

    localStorage.setItem(
        "campusConnectAnnouncements",
        JSON.stringify(announcements)
    );

}


// 10. Generate Announcement ID

function generateAnnouncementId() {

    return crypto.randomUUID();

}


console.log("Admin data initialized successfully.");
