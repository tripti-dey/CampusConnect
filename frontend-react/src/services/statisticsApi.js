import http from "./http";

export async function fetchStatistics(signal) {

    const response = await http.get("/statistics", {
        signal
    });

    const data = response.data.data;

    if (!data || ![
        data.activeOpportunities,
        data.recruitingCompanies,
        data.totalApplications
    ].every(value => Number.isInteger(value) && value >= 0)) {
        throw new Error("Invalid statistics response");
    }

    return data;
}
