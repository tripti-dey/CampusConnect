// 1. Initialize Admin Dashboard

console.log("Admin Dashboard loaded successfully.");

console.log("Current Admin:", currentAdmin);


// 2. Display Admin Profile

function displayAdminProfile() {

    document.getElementById("adminWelcomeName")
        .textContent = currentAdmin.fullName;

}

displayAdminProfile();