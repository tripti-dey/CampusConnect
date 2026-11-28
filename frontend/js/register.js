// Student Registration Validation

const registrationForm =
    document.getElementById("registration-form");

const registerMessage =
    document.getElementById("registerMessage");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const dob = document.getElementById("dob");

const rollNumber = document.getElementById("rollNumber");
const college = document.getElementById("college");
const branch = document.getElementById("branch");
const cgpa = document.getElementById("cgpa");
const graduationYear = document.getElementById("graduationYear");
const backlogs = document.getElementById("backlogs");

const skills = document.getElementById("skills");
const github = document.getElementById("github");
const linkedin = document.getElementById("linkedin");

const password = document.getElementById("password");
const confirmPassword =
    document.getElementById("confirmPassword");

const terms = document.getElementById("terms");
function showError(input, message) {
    input.classList.add("input-error");
    input.setAttribute("aria-invalid", "true");

    const error = document.createElement("small");

    error.className = "error-message";
    error.id = input.id + "Error";
    error.textContent = message;

    input.setAttribute("aria-describedby", error.id);

    const container =
        input.closest(".password-container") ||
        input.closest(".checkbox-label") ||
        input;

    container.insertAdjacentElement("afterend", error);
}
function clearErrors() {

    registrationForm.querySelectorAll(".error-message")
        .forEach(function (error) {
            error.remove();
        });

    registrationForm.querySelectorAll(".input-error")
        .forEach(function (input) {
            input.classList.remove("input-error");
            input.removeAttribute("aria-invalid");
            input.removeAttribute("aria-describedby");
        });

    registerMessage.textContent = "";

    registerMessage.classList.remove(
        "success-message",
        "failure-message"
    );
}
registrationForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearErrors();

    let isValid = true;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\d{10}$/;

    // Personal Information

    if (fullName.value.trim().length < 2) {
        showError(fullName, "Enter your full name.");
        isValid = false;
    }

    if (!emailPattern.test(email.value.trim())) {
        showError(email, "Enter a valid email address.");
        isValid = false;
    }

    if (!phonePattern.test(phone.value.trim())) {
        showError(phone, "Enter a valid 10-digit phone number.");
        isValid = false;
    }

    if (dob.value &&
        new Date(dob.value + "T00:00:00") > new Date()) {
        showError(dob, "Date of birth cannot be in the future.");
        isValid = false;
    }

    // Academic Information

    if (rollNumber.value.trim() === "") {
        showError(rollNumber, "Enter your roll number.");
        isValid = false;
    }

    if (college.value.trim() === "") {
        showError(college, "Enter your college name.");
        isValid = false;
    }

    if (branch.value === "") {
        showError(branch, "Select your branch.");
        isValid = false;
    }

    const cgpaValue = Number(cgpa.value);

    if (cgpa.value.trim() === "" ||
        !Number.isFinite(cgpaValue) ||
        cgpaValue < 0 ||
        cgpaValue > 10) {

        showError(cgpa, "CGPA must be between 0 and 10.");
        isValid = false;
    }

    if (graduationYear.value === "") {
        showError(graduationYear, "Select your graduation year.");
        isValid = false;
    }

    const backlogValue = Number(backlogs.value);

    if (backlogs.value.trim() === "" ||
        !Number.isInteger(backlogValue) ||
        backlogValue < 0) {

        showError(backlogs, "Enter a valid number of backlogs.");
        isValid = false;
    }

    // Technical Information

    if (skills.value.trim() === "") {
        showError(skills, "Enter your technical skills.");
        isValid = false;
    }

    if (github.value.trim() !== "" &&
        github.validity.typeMismatch) {

        showError(github, "Enter a valid GitHub URL.");
        isValid = false;
    }

    if (linkedin.value.trim() !== "" &&
        linkedin.validity.typeMismatch) {

        showError(linkedin, "Enter a valid LinkedIn URL.");
        isValid = false;
    }

    // Password Validation

    if (password.value.length < 8) {
        showError(password, "Password must contain at least 8 characters.");
        isValid = false;
    }

    if (confirmPassword.value === "" ||
        confirmPassword.value !== password.value) {

        showError(confirmPassword, "Passwords do not match.");
        isValid = false;
    }

    // Terms and Conditions

    if (!terms.checked) {
        showError(terms, "You must accept the terms and conditions.");
        isValid = false;
    }

    // Final Result

    if (isValid) {

        registerMessage.textContent =
            "Validation successful! Backend integration is pending.";

        registerMessage.classList.add("success-message");

    } else {

        registerMessage.textContent =
            "Please correct the errors above.";

        registerMessage.classList.add("failure-message");

        registrationForm.querySelector(".input-error")?.focus();
    }
});
registrationForm.addEventListener("reset", function () {
    clearErrors();
});