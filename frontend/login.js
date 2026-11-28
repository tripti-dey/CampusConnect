// Password Visibility Toggle

const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.textContent = "Hide";

    } else {

        passwordInput.type = "password";

        togglePassword.textContent = "Show";

    }

});
// Login Form Validation

const loginForm = document.getElementById("login-form");

const emailInput = document.getElementById("email");

const emailError = document.getElementById("emailError");

const passwordError = document.getElementById("passwordError");

const loginMessage = document.getElementById("loginMessage");


// Handle form submission

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = emailInput.value.trim();

    const password = passwordInput.value;

    let isValid = true;


    // Clear previous error messages

    emailError.textContent = "";

    passwordError.textContent = "";

    loginMessage.textContent = "";

    emailInput.classList.remove("input-error");

    passwordInput.classList.remove("input-error");

    loginMessage.classList.remove(
        "success-message",
        "failure-message"
    );

    emailInput.removeAttribute("aria-invalid");

    passwordInput.removeAttribute("aria-invalid");


    // Email validation

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {

        emailError.textContent = "Email is required.";

        emailInput.classList.add("input-error");

        emailInput.setAttribute("aria-invalid", "true");

        isValid = false;

    } else if (!emailPattern.test(email)) {

        emailError.textContent = "Enter a valid email address.";

        emailInput.classList.add("input-error");

        emailInput.setAttribute("aria-invalid", "true");

        isValid = false;
    }


    // Password validation

    if (password === "") {

        passwordError.textContent = "Password is required.";

        passwordInput.classList.add("input-error");

        passwordInput.setAttribute("aria-invalid", "true");

        isValid = false;

    } else if (password.length < 8) {

        passwordError.textContent =
            "Password must contain at least 8 characters.";

        passwordInput.classList.add("input-error");

        passwordInput.setAttribute("aria-invalid", "true");

        isValid = false;
    }


    // Final validation result

    if (isValid) {

        loginMessage.textContent =
            "Validation successful! Backend integration is pending.";

        loginMessage.classList.add("success-message");

    } else {

        loginMessage.textContent =
            "Please correct the errors above.";

        loginMessage.classList.add("failure-message");
    }

});