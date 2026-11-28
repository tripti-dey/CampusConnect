// Recruiter Registration Validation

const recruiterForm =
    document.getElementById("recruiter-registration-form");

const recruiterMessage =
    document.getElementById("recruiterMessage");

const fullName = document.getElementById("fullName");

const email = document.getElementById("email");

const phone = document.getElementById("phone");

const designation = document.getElementById("designation");

const companyName = document.getElementById("companyName");

const industry = document.getElementById("industry");

const companyWebsite =
    document.getElementById("companyWebsite");

const companyLocation =
    document.getElementById("companyLocation");

const companyDescription =
    document.getElementById("companyDescription");

const password = document.getElementById("password");

const confirmPassword =
    document.getElementById("confirmPassword");

const terms = document.getElementById("terms");
// Display error message

function showError(input, message) {

    input.classList.add("input-error");

    input.setAttribute("aria-invalid", "true");

    const error = document.createElement("small");

    error.className = "error-message";

    error.textContent = message;

    error.id = input.id + "Error";

    input.setAttribute("aria-describedby", error.id);

    const container =
        input.closest(".password-container") ||
        input.closest(".checkbox-label") ||
        input;

    container.insertAdjacentElement("afterend", error);
}


// Clear previous errors

function clearErrors() {

    const errors =
        recruiterForm.querySelectorAll(".error-message");

    errors.forEach(function (error) {

        error.remove();

    });

    const invalidInputs =
        recruiterForm.querySelectorAll(".input-error");

    invalidInputs.forEach(function (input) {

        input.classList.remove("input-error");

        input.removeAttribute("aria-invalid");

        input.removeAttribute("aria-describedby");

    });

    recruiterMessage.textContent = "";

    recruiterMessage.classList.remove(
        "success-message",
        "failure-message"
    );
}


// Validate website URL

function isValidWebsite(value) {

    try {

        const website = new URL(value);

        return website.protocol === "https:" ||
               website.protocol === "http:";

    } catch (error) {

        return false;
    }
}
recruiterForm.addEventListener("submit", function (event) {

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

    if (designation.value.trim() === "") {

        showError(designation, "Designation is required.");

        isValid = false;
    }


    // Company Information

    if (companyName.value.trim() === "") {

        showError(companyName, "Company name is required.");

        isValid = false;
    }

    if (industry.value === "") {

        showError(industry, "Please select an industry.");

        isValid = false;
    }

    if (!isValidWebsite(companyWebsite.value.trim())) {

        showError(companyWebsite, "Enter a valid website URL.");

        isValid = false;
    }

    if (companyLocation.value.trim() === "") {

        showError(companyLocation, "Company location is required.");

        isValid = false;
    }

    if (companyDescription.value.trim() === "") {

        showError(companyDescription, "Enter company description.");

        isValid = false;

    } else if (companyDescription.value.length > 1000) {

        showError(companyDescription,
            "Description cannot exceed 1000 characters.");

        isValid = false;
    }


    // Account Information

    if (password.value.length < 8) {

        showError(password,
            "Password must contain at least 8 characters.");

        isValid = false;
    }

    if (confirmPassword.value === "") {

        showError(confirmPassword,
            "Please confirm your password.");

        isValid = false;

    } else if (password.value !== confirmPassword.value) {

        showError(confirmPassword, "Passwords do not match.");

        isValid = false;
    }


    // Terms and Conditions

    if (!terms.checked) {

        showError(terms,
            "Please accept the terms and conditions.");

        isValid = false;
    }


    // Final Result

    if (isValid) {

        recruiterMessage.textContent =
            "Validation successful! Backend integration is pending.";

        recruiterMessage.classList.add("success-message");

    } else {

        recruiterMessage.textContent =
            "Please correct the errors above.";

        recruiterMessage.classList.add("failure-message");

        const firstInvalidInput =
            recruiterForm.querySelector(".input-error");

        firstInvalidInput.focus();
    }

});
recruiterForm.addEventListener("reset", function () {

    clearErrors();

});