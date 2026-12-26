// Select the form and buttons from the HTML.
const form = document.getElementById("login-form");
const switchButton = document.getElementById("switch-button");

// False means log-in mode; true means sign-up mode.
let signingUp = false;

// Switch between the two form designs.
switchButton.addEventListener("click", function () {
    signingUp = !signingUp;

    if (signingUp === true) {
        document.getElementById("form-title").textContent = "Create an account";
        document.getElementById("form-description").textContent = "Make space for your personal style.";
        document.getElementById("name-group").hidden = false;
        document.getElementById("full-name").required = true;
        document.getElementById("submit-button").textContent = "Sign up";
        document.getElementById("switch-text").textContent = "Already have an account?";
        switchButton.textContent = "Log in";
    } else {
        document.getElementById("form-title").textContent = "Welcome back";
        document.getElementById("form-description").textContent = "Log in to your Revive space.";
        document.getElementById("name-group").hidden = true;
        document.getElementById("full-name").required = false;
        document.getElementById("submit-button").textContent = "Log in";
        document.getElementById("switch-text").textContent = "Don't have an account?";
        switchButton.textContent = "Sign up";
    }
});

// When the user submits a valid demo form, open the home page.
form.addEventListener("submit", function (event) {
    event.preventDefault();

    // This is a front-end demonstration, not real authentication.
    // The browser validates the input fields.
    // We never save or transmit the email address or password.
    if (form.checkValidity()) {
        window.location.href = "home.html";
    }
});
