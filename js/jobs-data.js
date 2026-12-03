// CampusConnect - Sample Job Data

const defaultJobs = [

    {
        id: 101,
        recruiterId: 1,
        status: "ACTIVE",
        title: "Java Developer",
        company: "Example Technologies",
        type: "FULL_TIME",
        location: "Bengaluru",
        salary: "₹6-8 LPA",
        vacancies: 5,

        description: "Develop and maintain software applications.",

        skills: [
            "Java",
            "OOP",
            "MySQL",
            "Spring Boot",
            "Problem Solving"
        ],

        branches: ["CSE", "ECE", "IT"],
        minCgpa: 7.0,
        graduationYears: [2027],
        maxBacklogs: 0,
        deadline: "2026-12-20"
    },

    {
        id: 102,
        recruiterId: 3,
        status: "ACTIVE",
        title: "Embedded Systems Engineer",
        company: "Example Electronics",
        type: "FULL_TIME",
        location: "Hyderabad",
        salary: "₹5-7 LPA",
        vacancies: 3,

        description: "Design and develop embedded systems.",

        skills: [
            "C",
            "Embedded Systems",
            "Microcontrollers",
            "Digital Electronics"
        ],

        branches: ["ECE", "EE"],
        minCgpa: 7.5,
        graduationYears: [2027],
        maxBacklogs: 0,
        deadline: "2026-12-25"
    },

    {
        id: 103,
        recruiterId: 4,
        status: "ACTIVE",
        title: "Software Developer Intern",
        company: "Example Solutions",
        type: "INTERNSHIP",
        location: "Kolkata",
        salary: "₹20,000/month",
        vacancies: 4,

        description: "Work on web development projects.",

        skills: [
            "HTML",
            "CSS",
            "JavaScript",
            "SQL",
            "Git"
        ],

        branches: ["CSE", "ECE", "IT", "EE", "ME", "CE"],
        minCgpa: 6.5,
        graduationYears: [2027, 2028],
        maxBacklogs: 1,
        deadline: "2026-12-30"
    },

    {
        id: 104,
        recruiterId: 2,
        status: "ACTIVE",
        title: "Backend Developer",
        company: "Example Innovations",
        type: "FULL_TIME",
        location: "Pune",
        salary: "₹5-9 LPA",
        vacancies: 6,

        description: "Develop REST APIs and backend services.",

        skills: [
            "JavaScript",
            "Node.js",
            "Express.js",
            "MySQL"
        ],

        branches: ["CSE", "ECE", "IT"],
        minCgpa: 7.0,
        graduationYears: [2027],
        maxBacklogs: 0,
        deadline: "2026-12-31"
    }

];


// 1. Retrieve Jobs from Local Storage

function loadJobs() {

    const storedJobs = localStorage.getItem("campusConnectJobs");

    if (storedJobs === null) {

        return defaultJobs;

    }

    return JSON.parse(storedJobs);

}


// 2. Initialize Jobs

let jobs = loadJobs();


// 3. Save Jobs to Local Storage

function saveJobs() {

    localStorage.setItem(
        "campusConnectJobs",
        JSON.stringify(jobs)
    );

}


// 4. Generate Unique Job ID

function generateJobId() {

    if (jobs.length === 0) {

        return 101;

    }

    const jobIds = jobs.map(function (job) {

        return job.id;

    });

    return Math.max(...jobIds) + 1;

}


// 5. Initialize Local Storage

saveJobs();
// Convert special HTML characters into safe text

function escapeHtml(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

}
// Check whether a job is accepting applications

function isJobOpen(job) {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const closingDate =
        new Date(job.deadline + "T00:00:00");

    return job.status === "ACTIVE" &&
           closingDate >= today;

}