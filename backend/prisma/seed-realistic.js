import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/database.js";

// ==========================================
// 1. DATABASE SAFETY
// ==========================================

const databaseUrl = new URL(process.env.DATABASE_URL);

if (
    databaseUrl.pathname !== "/campusconnect_test" ||
    process.env.NODE_ENV === "production"
) {
    throw new Error(
        "Realistic seeding is allowed only in campusconnect_test"
    );
}

// ==========================================
// 2. DATA CONFIGURATION
// ==========================================

const departments = [
    { branch: "CSE", count: 250 },
    { branch: "ECE", count: 200 },
    { branch: "IT", count: 150 },
    { branch: "EE", count: 150 },
    { branch: "ME", count: 150 },
    { branch: "CE", count: 100 }
];

const firstNames = [
    "Aarav", "Aditya", "Rahul", "Arjun",
    "Rohan", "Vikram", "Ankit", "Sourav",
    "Riya", "Ananya", "Priya", "Sneha",
    "Ishita", "Diya", "Neha", "Pooja",
    "Aditi", "Sayan", "Akash", "Karan",
    "Nisha", "Tanvi", "Ritika", "Rohit"
];

const lastNames = [
    "Sharma", "Das", "Roy", "Singh",
    "Kumar", "Gupta", "Patel", "Sen",
    "Ghosh", "Dey", "Verma", "Jain",
    "Mehta", "Saha", "Bose", "Mishra",
    "Chatterjee", "Banerjee"
];

const branchSkills = {
    CSE: ["Java", "Python", "SQL", "JavaScript", "DSA"],
    ECE: ["C", "Embedded Systems", "MATLAB", "IoT"],
    IT: ["JavaScript", "React", "Node.js", "MySQL"],
    EE: ["MATLAB", "PLC", "Power Systems", "C"],
    ME: ["AutoCAD", "SolidWorks", "CATIA", "Manufacturing"],
    CE: ["AutoCAD", "STAAD Pro", "Surveying", "Revit"]
};

const companyPrefixes = [
    "Nexora", "Veltrix", "Aveniq", "Corevia",
    "Noventra", "Synvanta", "Quantora", "Elevanta",
    "Techvora", "Infranova", "Zentaris", "Optivanta",
    "Codelith", "Bytevora", "Aerovanta"
];

const companySuffixes = [
    "Technologies",
    "Engineering"
];

const locations = [
    "Bengaluru", "Hyderabad", "Kolkata",
    "Pune", "Chennai", "Mumbai",
    "Noida", "Gurugram"
];

const jobProfiles = [
    {
        title: "Software Developer",
        branches: ["CSE", "IT", "ECE"],
        skills: ["Java", "SQL", "DSA"]
    },
    {
        title: "Frontend Developer",
        branches: ["CSE", "IT"],
        skills: ["HTML", "CSS", "JavaScript", "React"]
    },
    {
        title: "Backend Developer",
        branches: ["CSE", "IT", "ECE"],
        skills: ["Node.js", "MySQL", "REST API"]
    },
    {
        title: "Embedded Systems Engineer",
        branches: ["ECE", "EE"],
        skills: ["C", "Embedded Systems"]
    },
    {
        title: "Electrical Engineer",
        branches: ["EE", "ECE"],
        skills: ["MATLAB", "Power Systems"]
    },
    {
        title: "Mechanical Design Engineer",
        branches: ["ME"],
        skills: ["AutoCAD", "SolidWorks"]
    },
    {
        title: "Civil Site Engineer",
        branches: ["CE"],
        skills: ["AutoCAD", "Surveying"]
    },
    {
        title: "Graduate Engineer Trainee",
        branches: ["CSE", "ECE", "IT", "EE", "ME", "CE"],
        skills: ["Communication", "Problem Solving"]
    },
    {
        title: "Data Analyst",
        branches: ["CSE", "IT", "ECE", "EE"],
        skills: ["Python", "SQL", "Excel"]
    },
    {
        title: "Quality Assurance Engineer",
        branches: ["ME", "ECE", "EE", "CSE", "IT"],
        skills: ["Testing", "Problem Solving"]
    }
];

// Repeatable random data
let randomState = 20261208;

function random() {
    randomState =
        (Math.imul(1664525, randomState) + 1013904223) >>> 0;

    return randomState / 4294967296;
}

function randomInt(min, max) {
    return Math.floor(random() * (max - min + 1)) + min;
}

function pick(items) {
    return items[randomInt(0, items.length - 1)];
}

function fullName() {
    return `${pick(firstNames)} ${pick(lastNames)}`;
}

function dateOffset(days) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    date.setUTCHours(0, 0, 0, 0);
    return date;
}

const graduationYear = new Date().getFullYear() + 1;

const college = "CampusConnect Institute of Technology";

async function main() {

    // Confirm actual connected database
    const result = await prisma.$queryRaw`
        SELECT DATABASE() AS db
    `;

    if (result[0].db !== "campusconnect_test") {
        throw new Error("Incorrect database connection");
    }

    console.log("Database verified: campusconnect_test");

    // Prevent accidental duplicate seeding
    const existing = await Promise.all([
        prisma.user.count(),
        prisma.company.count(),
        prisma.job.count()
    ]);

    if (existing.some(count => count !== 0)) {
        throw new Error(
            "Testing database is not empty. Seeding stopped without deleting data."
        );
    }

    const passwordHash = await bcrypt.hash("Demo@123", 12);

    // One transaction prevents partial seed data
    await prisma.$transaction(async tx => {

        // ==========================================
        // 3. ADMIN
        // ==========================================

        const admin = await tx.user.create({
            data: {
                fullName: "Placement Administrator",
                email: "admin@campusconnect.com",
                passwordHash,
                role: "ADMIN",
                accountStatus: "ACTIVE"
            }
        });

        console.log("Created 1 admin");

        // ==========================================
        // 4. STUDENTS
        // ==========================================

        const studentUsers = [];
        const studentProfiles = [];

        let studentNumber = 0;

        for (const department of departments) {

            for (let i = 1; i <= department.count; i++) {

                studentNumber++;

                const number = String(studentNumber)
                    .padStart(4, "0");

                const email =
                    `student${number}@example.com`;

                studentUsers.push({
                    fullName: fullName(),
                    email,
                    passwordHash,
                    role: "STUDENT",
                    accountStatus: "ACTIVE"
                });

                studentProfiles.push({
                    email,
                    rollNumber:
                        `${department.branch}${graduationYear}${number}`,
                    college,
                    degree: "B.Tech",
                    branch: department.branch,
                    cgpa: randomInt(550, 980) / 100,
                    graduationYear,
                    backlogs: random() < 0.85
                        ? 0
                        : randomInt(1, 3),
                    skills: branchSkills[department.branch]
                });
            }
        }

        await tx.user.createMany({
            data: studentUsers
        });

        const createdUsers = await tx.user.findMany({
            where: { role: "STUDENT" },
            select: { id: true, email: true }
        });

        const studentUserMap = new Map(
            createdUsers.map(user => [user.email, user.id])
        );

        await tx.student.createMany({
            data: studentProfiles.map(profile => {
                const { email, ...data } = profile;

                return {
                    ...data,
                    userId: studentUserMap.get(email)
                };
            })
        });

        console.log("Created 1000 students");

        // ==========================================
        // 5. COMPANIES
        // ==========================================

        const companyData = [];

        for (const prefix of companyPrefixes) {
            for (const suffix of companySuffixes) {

                companyData.push({
                    name: `${prefix} ${suffix}`,
                    industry: suffix === "Technologies"
                        ? "Information Technology"
                        : "Engineering",
                    location: pick(locations),
                    size: pick([
                        "51-200",
                        "201-500",
                        "501-1000",
                        "1000+"
                    ]),
                    description:
                        "Fictional company for placement system testing."
                });
            }
        }

        await tx.company.createMany({
            data: companyData
        });

        const companies = await tx.company.findMany({
            orderBy: { id: "asc" }
        });

        console.log("Created 30 companies");

        // ==========================================
        // 6. RECRUITERS
        // ==========================================

        const recruiters = [];

        for (let i = 0; i < 40; i++) {

            const company = companies[i % companies.length];

            const recruiter = await tx.user.create({
                data: {
                    fullName: fullName(),
                    email:
                        `recruiter${String(i + 1).padStart(3, "0")}@example.com`,
                    passwordHash,
                    role: "RECRUITER",
                    accountStatus: "APPROVED",
                    recruiter: {
                        create: {
                            companyId: company.id,
                            designation: pick([
                                "HR Manager",
                                "Talent Acquisition Specialist",
                                "Recruitment Executive"
                            ])
                        }
                    }
                },
                include: { recruiter: true }
            });

            recruiters.push(recruiter.recruiter);
        }

        console.log("Created 40 recruiters");

        // ==========================================
        // 7. JOBS
        // ==========================================

        const jobData = [];

        for (let i = 0; i < 60; i++) {

            const recruiter = recruiters[i % recruiters.length];
            const profile = jobProfiles[i % jobProfiles.length];

            const type = i % 5 === 0
                ? "INTERNSHIP"
                : "FULL_TIME";

            const salary = type === "INTERNSHIP"
                ? `INR ${randomInt(10, 30) * 1000}/month`
                : `INR ${randomInt(4, 12)} LPA`;

            jobData.push({
                recruiterId: recruiter.id,
                companyId: recruiter.companyId,
                title: profile.title,
                type,
                location: pick(locations),
                salary,
                vacancies: randomInt(5, 30),
                description:
                    `Campus recruitment opportunity for ${profile.title}.`,
                skills: profile.skills,
                branches: profile.branches,
                minCgpa: pick([6, 6.5, 7, 7.5, 8]),
                graduationYears: [graduationYear],
                maxBacklogs: pick([0, 0, 1]),
                deadline: i < 45
                    ? dateOffset(randomInt(7, 60))
                    : dateOffset(-randomInt(1, 30)),
                status: i < 45 ? "ACTIVE" : "CLOSED",
                createdAt: dateOffset(-90)
            });
        }

        await tx.job.createMany({
            data: jobData
        });

        console.log("Created 60 jobs");

        // ==========================================
        // 8. APPLICATIONS
        // ==========================================

        const students = await tx.student.findMany({
            orderBy: { id: "asc" }
        });

        const jobs = await tx.job.findMany({
            orderBy: { id: "asc" }
        });

        const eligiblePairs = [];

        for (const student of students) {
            for (const job of jobs) {

                const eligible =
                    job.branches.includes(student.branch) &&
                    Number(student.cgpa) >= Number(job.minCgpa) &&
                    job.graduationYears.includes(student.graduationYear) &&
                    student.backlogs <= job.maxBacklogs;

                if (eligible) {
                    eligiblePairs.push({
                        studentId: student.id,
                        jobId: job.id
                    });
                }
            }
        }

        if (eligiblePairs.length < 2000) {
            throw new Error("Not enough eligible application pairs");
        }

        // Shuffle without duplicate student-job pairs
        for (let i = eligiblePairs.length - 1; i > 0; i--) {
            const j = randomInt(0, i);

            [eligiblePairs[i], eligiblePairs[j]] =
                [eligiblePairs[j], eligiblePairs[i]];
        }

        const jobMap = new Map(
            jobs.map(job => [job.id, job])
        );

        const selectedCounts = new Map();

        const applicationData = eligiblePairs
            .slice(0, 2000)
            .map(pair => {

                const job = jobMap.get(pair.jobId);

                let status = pick([
                    "PENDING",
                    "PENDING",
                    "SHORTLISTED",
                    "INTERVIEW",
                    "SELECTED",
                    "REJECTED",
                    "WITHDRAWN"
                ]);

                const selected =
                    selectedCounts.get(job.id) || 0;

                if (status === "SELECTED") {
                    if (selected >= job.vacancies) {
                        status = "INTERVIEW";
                    } else {
                        selectedCounts.set(
                            job.id,
                            selected + 1
                        );
                    }
                }

                return {
                    ...pair,
                    status,
                    appliedDate: dateOffset(
                        -randomInt(35, 60)
                    )
                };
            });

        await tx.application.createMany({
            data: applicationData
        });

        console.log("Created 2000 applications");

        // ==========================================
        // 9. SAVED JOBS
        // ==========================================

        const activeJobIds = new Set(
            jobs.filter(job => job.status === "ACTIVE")
                .map(job => job.id)
        );

        const appliedPairs = new Set(
            applicationData.map(
                item => `${item.studentId}:${item.jobId}`
            )
        );

        const savedJobData = eligiblePairs
            .filter(pair =>
                activeJobIds.has(pair.jobId) &&
                !appliedPairs.has(
                    `${pair.studentId}:${pair.jobId}`
                )
            )
            .slice(0, 500);

        if (savedJobData.length !== 500) {
            throw new Error("Not enough saved job pairs");
        }

        await tx.savedJob.createMany({
            data: savedJobData
        });

        console.log("Created 500 saved jobs");

        // ==========================================
        // 10. ANNOUNCEMENTS
        // ==========================================

        const announcements = [
            "Placement Registration Open",
            "Resume Submission Reminder",
            "Campus Recruitment Schedule",
            "Technical Interview Preparation",
            "Aptitude Training Session",
            "Mock Interview Registration",
            "Company Pre-Placement Talk",
            "Internship Opportunities",
            "Update Your Academic Profile",
            "Placement Cell Guidelines"
        ];

        await tx.announcement.createMany({
            data: announcements.map(title => ({
                authorId: admin.id,
                title,
                message:
                    `${title}. Please check the placement portal for further information.`
            }))
        });

        console.log("Created 10 announcements");

    }, {
        maxWait: 10000,
        timeout: 180000
    });

    // ==========================================
    // 11. FINAL VERIFICATION
    // ==========================================

    const counts = {
        users: await prisma.user.count(),
        students: await prisma.student.count(),
        companies: await prisma.company.count(),
        recruiters: await prisma.recruiter.count(),
        jobs: await prisma.job.count(),
        applications: await prisma.application.count(),
        savedJobs: await prisma.savedJob.count(),
        announcements: await prisma.announcement.count()
    };

    console.table(counts);

    console.log("REALISTIC COLLEGE DATABASE CREATED");
}

main()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });