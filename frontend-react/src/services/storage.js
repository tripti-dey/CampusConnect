const PREFIX = "campusconnect_react_";

export function getStorage(key, fallback = null) {
    try {
        const value = localStorage.getItem(PREFIX + key);

        return value === null
            ? fallback
            : JSON.parse(value);

    } catch (error) {
        console.error("Storage read failed:", error);
        return fallback;
    }
}

export function setStorage(key, value) {
    try {
        localStorage.setItem(
            PREFIX + key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {
        console.error("Storage write failed:", error);
        return false;
    }
}

export function removeStorage(key) {
    localStorage.removeItem(PREFIX + key);
}

export function clearStorage() {
    Object.keys(localStorage)
        .filter(key => key.startsWith(PREFIX))
        .forEach(key => localStorage.removeItem(key));
}
