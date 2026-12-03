export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone) {
    return /^[6-9]\d{9}$/.test(phone);
}

export function isValidPassword(password) {
    return typeof password === "string" &&
        password.length >= 8;
}

export function isValidCgpa(cgpa) {

    if (String(cgpa).trim() === "") {
        return false;
    }

    const value = Number(cgpa);

    return Number.isFinite(value) &&
        value >= 0 &&
        value <= 10;
}

export function isValidUrl(url) {

    if (!url) return true;

    try {
        const parsed = new URL(url);

        return ["http:", "https:"].includes(
            parsed.protocol
        );

    } catch {
        return false;
    }
}

export function validateLogin(data) {

    const errors = {};

    if (!isValidEmail(data.email)) {
        errors.email = "Enter a valid email address.";
    }

    if (!isValidPassword(data.password)) {
        errors.password =
            "Password must contain at least 8 characters.";
    }

    return errors;
}

export function validateStudent(data) {

    const errors = {};

    if (!data.fullName?.trim()) {
        errors.fullName = "Full name is required.";
    }

    if (!isValidEmail(data.email)) {
        errors.email = "Invalid email address.";
    }

    if (!isValidPhone(data.phone)) {
        errors.phone = "Enter a valid Indian mobile number.";
    }

    if (!data.rollNumber?.trim()) {
        errors.rollNumber = "Roll number is required.";
    }

    if (!data.college?.trim()) {
        errors.college = "College name is required.";
    }

    if (!data.branch) {
        errors.branch = "Select your branch.";
    }

    if (!isValidCgpa(data.cgpa)) {
        errors.cgpa = "CGPA must be between 0 and 10.";
    }

    if (!data.graduationYear) {
        errors.graduationYear =
            "Select graduation year.";
    }

    if (
        String(data.backlogs ?? "").trim() === "" ||
        !Number.isInteger(Number(data.backlogs)) ||
        Number(data.backlogs) < 0
    ) {
        errors.backlogs = "Enter a valid backlog count.";
    }

    if (!isValidUrl(data.github)) {
        errors.github = "Invalid GitHub URL.";
    }

    if (!isValidUrl(data.linkedin)) {
        errors.linkedin = "Invalid LinkedIn URL.";
    }

    if (!isValidPassword(data.password)) {
        errors.password =
            "Password must contain at least 8 characters.";
    }

    if (data.password !== data.confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
    }

    if (!data.terms) {
        errors.terms = "Accept the terms and conditions.";
    }

    return errors;
}

export function validateRecruiter(data) {

    const errors = {};

    if (!data.fullName?.trim()) {
        errors.fullName = "Full name is required.";
    }

    if (!isValidEmail(data.email)) {
        errors.email = "Invalid email address.";
    }

    if (!isValidPhone(data.phone)) {
        errors.phone = "Invalid phone number.";
    }

    if (!data.designation?.trim()) {
        errors.designation = "Designation is required.";
    }

    if (!data.companyName?.trim()) {
        errors.companyName = "Company name is required.";
    }

    if (!data.industry?.trim()) {
        errors.industry = "Industry is required.";
    }

    if (!data.companyLocation?.trim()) {
        errors.companyLocation = "Location is required.";
    }

    if (!isValidUrl(data.companyWebsite)) {
        errors.companyWebsite = "Invalid website URL.";
    }

    if (!data.companyDescription?.trim()) {
        errors.companyDescription =
            "Company description is required.";
    }

    if (!isValidPassword(data.password)) {
        errors.password =
            "Password must contain at least 8 characters.";
    }

    if (data.password !== data.confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
    }

    if (!data.terms) {
        errors.terms = "Accept the terms and conditions.";
    }

    return errors;
}
