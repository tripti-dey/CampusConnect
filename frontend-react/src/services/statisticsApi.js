import http from "./http";

export async function fetchStatistics(signal) {

    let response;

    for (let attempt = 0; attempt < 2; attempt++) {

        try {

            response = await http.get("/statistics", {
                signal,
                timeout: 90000
            });

            break;

        } catch (error) {

            const status = error.response?.status;

            const retryable =
                error.code === "ECONNABORTED" ||
                error.code === "ERR_NETWORK" ||
                [502, 503, 504].includes(status);

            if (
                signal?.aborted ||
                error.code === "ERR_CANCELED" ||
                !retryable ||
                attempt === 1
            ) {
                throw error;
            }

            await new Promise(resolve =>
                setTimeout(resolve, 2000)
            );

            signal?.throwIfAborted();

        }

    }

    const data = response.data.data;

    if (!data || ![
        data.activeOpportunities,
        data.recruitingCompanies,
        data.totalApplications
    ].every(value =>
        Number.isInteger(value) && value >= 0
    )) {
        throw new Error("Invalid statistics response");
    }

    return data;
}