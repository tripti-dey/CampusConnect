import { Router } from "express";
import prisma from "../config/database.js";
import { getAllJobs } from "../services/job.service.js";

const router = Router();

router.get("/", async (req, res, next) => {

    try {

        const [jobs, totalApplications] = await Promise.all([
            getAllJobs({}),
            prisma.application.count()
        ]);

        const recruitingCompanies = new Set(
            jobs.map(job => job.companyId)
        ).size;

        res.setHeader("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            data: {
                activeOpportunities: jobs.length,
                recruitingCompanies,
                totalApplications
            }
        });

    } catch (error) {
        next(error);
    }
});

export default router;
