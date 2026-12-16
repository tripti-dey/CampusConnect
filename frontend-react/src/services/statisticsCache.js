const CACHE_KEY = "campusconnect_statistics_v1";

const MAX_CACHE_AGE = 24 * 60 * 60 * 1000;

function isValidStatistics(data) {

    return data && [
        data.activeOpportunities,
        data.recruitingCompanies,
        data.totalApplications
    ].every(value =>
        Number.isInteger(value) && value >= 0
    );
}

export function getCachedStatistics() {

    try {

        const stored = localStorage.getItem(CACHE_KEY);

        if (!stored) return null;

        const cache = JSON.parse(stored);

        const age = Date.now() - cache.timestamp;

        if (
            !Number.isFinite(age) ||
            age < 0 ||
            age > MAX_CACHE_AGE ||
            !isValidStatistics(cache.data)
        ) {
            localStorage.removeItem(CACHE_KEY);
            return null;
        }

        return cache.data;

    } catch {
        return null;
    }
}

export function saveCachedStatistics(data) {

    if (!isValidStatistics(data)) return;

    try {

        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                data,
                timestamp: Date.now()
            })
        );

    } catch {
        // Website continues working if storage is unavailable.
    }
}