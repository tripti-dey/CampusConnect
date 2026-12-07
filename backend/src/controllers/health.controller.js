import { getHealthStatus } from "../services/health.service.js";

export function healthCheck(req, res) {
    res.status(200).json(getHealthStatus());
}
