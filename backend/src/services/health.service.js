export function getHealthStatus() {
    return {
        success: true,
        message: "CampusConnect backend is running",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    };
}
