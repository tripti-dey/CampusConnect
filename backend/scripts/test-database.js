import prisma from "../src/config/database.js";

async function testDatabase() {
    try {
        await prisma.$connect();

        console.log("Database connected successfully");

        console.log("Total users:", await prisma.user.count());
        console.log("Total students:", await prisma.student.count());
        console.log("Total recruiters:", await prisma.recruiter.count());
        console.log("Total companies:", await prisma.company.count());
        console.log("Total jobs:", await prisma.job.count());
        console.log("Total applications:", await prisma.application.count());

        console.log("All database tests passed");
    } catch (error) {
        console.error("Database test failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase();
