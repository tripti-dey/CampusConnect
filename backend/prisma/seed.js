import prisma from "../src/config/database.js";
import bcrypt from "bcryptjs";
import { readFile } from "node:fs/promises";

async function main() {
    if (process.env.NODE_ENV !== "development") {
        throw new Error("Demo seeding is only allowed in development.");
    }

    const passwordHash = await bcrypt.hash("Demo@123", 12);

    const jobs = JSON.parse(
        (await readFile(
            new URL("../../frontend-react/public/data/jobs.json", import.meta.url),
            "utf8"
        )).replace(/^\uFEFF/, "")
    );

    await prisma.$transaction(async (db) => {

        // 1. Create student account

        const student = await db.user.upsert({
            where: { email: "student@campusconnect.com" },
            update: {},
            create: {
                fullName: "Demo Student",
                email: "student@campusconnect.com",
                passwordHash,
                role: "STUDENT",
                accountStatus: "ACTIVE"
            }
        });

        await db.student.upsert({
            where: { userId: student.id },
            update: {},
            create: {
                userId: student.id,
                rollNumber: "ECE001",
                college: "Example Engineering College",
                degree: "B.Tech",
                branch: "ECE",
                cgpa: 8.25,
                graduationYear: 2027,
                backlogs: 0,
                skills: ["Java", "MySQL", "JavaScript"]
            }
        });

        // 2. Create administrator

        const admin = await db.user.upsert({
            where: { email: "admin@campusconnect.com" },
            update: {},
            create: {
                fullName: "Placement Administrator",
                email: "admin@campusconnect.com",
                passwordHash,
                role: "ADMIN",
                accountStatus: "ACTIVE"
            }
        });

        // 3. Create companies, recruiters and jobs

        for (const job of jobs) {

            const company = await db.company.upsert({
                where: { name: job.company },
                update: {},
                create: {
                    name: job.company,
                    location: job.location
                }
            });

            const email = job.recruiterId === 1
                ? "recruiter@campusconnect.com"
                : `recruiter${job.recruiterId}@campusconnect.com`;

            const user = await db.user.upsert({
                where: { email },
                update: {},
                create: {
                    fullName: `Demo Recruiter ${job.recruiterId}`,
                    email,
                    passwordHash,
                    role: "RECRUITER",
                    accountStatus: "APPROVED"
                }
            });

            const recruiter = await db.recruiter.upsert({
                where: { userId: user.id },
                update: {},
                create: {
                    userId: user.id,
                    companyId: company.id,
                    designation: "HR Manager"
                }
            });

            await db.job.upsert({
                where: { id: job.id },
                update: {},
                create: {
                    id: job.id,
                    recruiterId: recruiter.id,
                    companyId: company.id,
                    title: job.title,
                    type: job.type,
                    location: job.location,
                    salary: job.salary,
                    vacancies: job.vacancies,
                    description: job.description,
                    skills: job.skills,
                    branches: job.branches,
                    minCgpa: job.minCgpa,
                    graduationYears: job.graduationYears,
                    maxBacklogs: job.maxBacklogs,
                    deadline: new Date(job.deadline + "T00:00:00Z"),
                    status: job.status
                }
            });

            console.log("Prepared job:", job.title);
        }

        // 4. Create announcements

        const announcements = [
            {
                title: "Welcome to CampusConnect",
                message: "Students can explore placement opportunities and apply for eligible jobs."
            },
            {
                title: "Placement Registration Open",
                message: "Complete your academic profile and keep your skills updated."
            }
        ];

        for (const announcement of announcements) {
            const existing = await db.announcement.findFirst({
                where: {
                    title: announcement.title,
                    authorId: admin.id
                }
            });

            if (!existing) {
                await db.announcement.create({
                    data: {
                        ...announcement,
                        authorId: admin.id
                    }
                });
            }
        }

    }, { timeout: 30000 });

    console.log("Database seeding completed successfully");
}

main()
    .catch(error => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
