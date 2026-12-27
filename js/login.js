const form = document.getElementById("auth-form");
const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");
const confirmInput = document.getElementById("confirm");
const passwordInput = document.getElementById("password");
const message = document.getElementById("form-message");
let isSignup = false;

// Updates the text and fields to match the chosen mode
function setMode(signup) {
    isSignup = signup;
    loginTab.setAttribute("aria-pressed", !signup);
    signupTab.setAttribute("aria-pressed", signup);

    document.getElementById("auth-title").textContent = signup ? "Join GuitarlyFret!" : "Welcome Back!";
    document.getElementById("auth-subtitle").textContent = signup ? "Start your guitar learning journey." : "Continue your guitar learning journey.";
    document.getElementById("submit-button").textContent = signup ? "Create account" : "Log in";
    document.getElementById("switch-text").textContent = signup ? "Already have an account?" : "Don't have an account?";
    document.getElementById("switch-button").textContent = signup ? "Log in" : "Create one";

    // A disabled input is skipped by the browser's "required" check
    document.getElementById("confirm-field").hidden = !signup;
    confirmInput.disabled = !signup;
    passwordInput.autocomplete = signup ? "new-password" : "current-password";
    message.textContent = "";
}

loginTab.addEventListener("click", () => setMode(false));
signupTab.addEventListener("click", () => setMode(true));
document.getElementById("switch-button").addEventListener("click", () => setMode(!isSignup));

// form.addEventListener("submit", (event) => {
//     event.preventDefault(); // stay on the page

//     if (isSignup && passwordInput.value !== confirmInput.value) {
//         message.textContent = "Passwords don't match.";
//         return;
//     }
//     message.textContent = "Accounts aren't available yet. Check back soon!";
// });

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (isSignup && passwordInput.value !== confirmInput.value) {
        message.textContent = "Passwords don't match.";
        return;
    }

    if (!isSignup) {
        window.location.href = "dashboard.html";
    } else {
        message.textContent = "Accounts aren't available yet. Check back soon!";
    }
});