export function isDriveRegistrationOpen(drive, now = new Date()) {
    if (!drive) {
        return true;
    }

    if (drive.status !== "UPCOMING") {
        return false;
    }

    const start = new Date(drive.registrationStart);
    const end = new Date(drive.registrationEnd);

    return now >= start && now <= end;
}

export function canReopenDriveJob(drive, now = new Date()) {
    if (!drive) {
        return true;
    }

    return (
        drive.status === "UPCOMING" &&
        now <= new Date(drive.registrationEnd)
    );
}

export function getDriveRegistrationError(drive, now = new Date()) {
    if (!drive) {
        return null;
    }

    if (drive.status !== "UPCOMING") {
        return "Recruitment drive is not accepting applications";
    }

    if (now < new Date(drive.registrationStart)) {
        return "Drive registration has not started";
    }

    if (now > new Date(drive.registrationEnd)) {
        return "Drive registration has closed";
    }

    return null;
}