import {
    getAllJobs,
    getJobById
} from "../services/job.service.js";

export async function getJobs(req, res, next) {

    try {

        const {
            branch,
            search,
            type,
            location
        } = req.query;

        const filters = {
            branch,
            search,
            type,
            location
        };

        const invalidFilter = Object.values(filters).some(
            value =>
                value !== undefined &&
                typeof value !== "string"
        );

        if (invalidFilter) {
            return res.status(400).json({
                success: false,
                message: "Invalid query parameters"
            });
        }

        const allowedTypes = [
            "FULL_TIME",
            "INTERNSHIP",
            "PART_TIME"
        ];

        if (type !== undefined && !allowedTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job type"
            });
        }

        const jobs = await getAllJobs(filters);

        return res.status(200).json({
            success: true,
            count: jobs.length,
            data: jobs
        });

    } catch (error) {
        next(error);
    }
}

export async function getSingleJob(req, res, next) {

    try {

        const id = Number(req.params.id);

        if (
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await getJobById(id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: job
        });

    } catch (error) {
        next(error);
    }
}
