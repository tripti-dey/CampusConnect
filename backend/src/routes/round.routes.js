import {
    assignCandidateRules,
    roundResultRules
} from "../validators/round.validator.js";

import {
    authenticate
} from "../middleware/auth.middleware.js";
import {
    authorize
} from "../middleware/role.middleware.js";
import { Router } from "express";
import { validationResult } from "express-validator";

import * as controller from "../controllers/round.controller.js";

import {
    createRoundRules,
    updateRoundRules,
    roundStatusRules
} from "../validators/round.validator.js";

const router = Router();

function validate(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    next();
}

router.use(authenticate);

router.get(
    "/student/applications/:applicationId",
    authorize("STUDENT"),
    controller.getStudentRoundProgress
);

router.get(
    "/admin/overview",
    authorize("ADMIN"),
    controller.getRoundOverview
);


router.get(
    "/jobs/:jobId",
    authorize("RECRUITER", "ADMIN"),
    controller.getJobRounds
);

router.post(
    "/jobs/:jobId",
    authorize("RECRUITER"),
    createRoundRules,
    validate,
    controller.createRound
);

router.get(
    "/:roundId",
    authorize("RECRUITER", "ADMIN"),
    controller.getRoundDetails
);

router.patch(
    "/:roundId",
    authorize("RECRUITER"),
    updateRoundRules,
    validate,
    controller.updateRound
);

router.patch(
    "/:roundId/status",
    authorize("RECRUITER"),
    roundStatusRules,
    validate,
    controller.changeRoundStatus
);

router.delete(
    "/:roundId",
    authorize("RECRUITER"),
    controller.deleteRound
);


router.post(
    "/:roundId/candidates",
    authorize("RECRUITER"),
    assignCandidateRules,
    validate,
    controller.assignCandidate
);

router.get(
    "/:roundId/candidates",
    authorize("RECRUITER", "ADMIN"),
    controller.getRoundCandidates
);

router.patch(
    "/:roundId/candidates/:applicationId/result",
    authorize("RECRUITER"),
    roundResultRules,
    validate,
    controller.evaluateCandidate
);

export default router;