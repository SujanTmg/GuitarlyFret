const $ = (id) => document.getElementById(id);
const form = $("auth-form");
const usernameInput = $("username");
const emailInput = $("email");
const passwordInput = $("password");
const confirmInput = $("confirm");
const message = $("form-message");
const submitButton = $("submit-button");
let isSignup = false;
let isForgot = false; // true while asking for a reset link
let busy = false;

// Updates the text and fields to match the chosen mode
function setMode(signup, forgot = false) {
    isSignup = signup;
    isForgot = forgot;
    $("login-tab").setAttribute("aria-pressed", !signup && !forgot);
    $("signup-tab").setAttribute("aria-pressed", signup);

    $("auth-title").textContent = signup ? "Join GuitarlyFret!" : "Welcome Back!";
    $("auth-subtitle").textContent = signup ? "Start your guitar learning journey." : "Continue your guitar learning journey.";
    submitButton.textContent = signup ? "Create account" : "Log in";
    $("switch-text").textContent = signup ? "Already have an account?" : "Don't have an account?";
    $("switch-button").textContent = signup ? "Log in" : "Create one";

    // A disabled input is skipped by the browser's "required" check
    $("username-field").hidden = $("confirm-field").hidden = !signup;
    usernameInput.disabled = confirmInput.disabled = !signup;
    passwordInput.autocomplete = signup ? "new-password" : "current-password";
    message.textContent = "";

    // Forgot mode reuses this form, with only the email field
    $("password-field").hidden = passwordInput.disabled = forgot;
    $("forgot-button").hidden = forgot;
    if (forgot) {
        $("auth-title").textContent = "Reset your password";
        $("auth-subtitle").textContent = "Enter your email and we'll send a reset link.";
        submitButton.textContent = buttonText();
        $("switch-text").textContent = "Remembered it?";
        $("switch-button").textContent = "Back to log in";
    }
}

function buttonText() {
    if (isForgot) return "Send reset link";
    return isSignup ? "Create account" : "Log in";
}

// Locks the buttons while waiting for Supabase
function setBusy(value) {
    busy = value;
    [submitButton, $("login-tab"), $("signup-tab"), $("switch-button"), $("forgot-button")]
        .forEach((button) => (button.disabled = value));
    submitButton.textContent = value ? "Please wait..." : buttonText();
}

// Turns Supabase errors into friendlier messages
function friendlyError(error) {
    const messages = {
        invalid_credentials: "Incorrect email or password.",
        email_not_confirmed: "Please verify your email first. Check your inbox and spam folder.",
        user_already_exists: "We couldn't complete signup. If you already have an account, log in or use Forgot Password.",
        over_email_send_rate_limit: "Too many emails were sent. Please wait and try again.",
    };
    if (error.message.includes("Database error")) {
        return "Your account could not be created. Try a different username.";
    }
    return messages[error.code] || error.message;
}

async function signUp() {
    const { data, error } = await supabaseClient.auth.signUp({
        email: emailInput.value.trim(),
        password: passwordInput.value,
        options: {
            data: { username: usernameInput.value.trim() }, // your trigger reads this
            emailRedirectTo: new URL("login.html", location.href).href,
        },
    });
    if (error) {
        message.textContent = friendlyError(error);
        return;
    }
    passwordInput.value = confirmInput.value = "";

    if (data.session) { // email confirmation is off: already logged in
        location.replace("dashboard.html");
    } else {
        // Supabase gives this same kind of success for an email that is already registered
        message.textContent = "If this email is new, check your inbox for a verification link. "
            + "Already have an account? Log in or use Forgot Password.";
    }
}

async function logIn() {
    const { error } = await supabaseClient.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value,
    });
    if (error) {
        message.textContent = friendlyError(error);
        return;
    }
    location.replace("dashboard.html");
}

async function sendResetLink() {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(emailInput.value.trim(), {
        // Builds the address from wherever the site is running (local or Vercel)
        redirectTo: new URL("reset-password.html", location.href).href,
    });
    if (error) {
        message.textContent = error.code === "over_email_send_rate_limit"
            ? "Too many requests. Please wait and try again."
            : "We couldn't send the email right now. Please try again later.";
        return;
    }
    message.textContent = "If an account exists for that email, a reset link is on its way.";
}

$("forgot-button").addEventListener("click", () => setMode(false, true));
$("login-tab").addEventListener("click", () => setMode(false));
$("signup-tab").addEventListener("click", () => setMode(true));
$("switch-button").addEventListener("click", () => setMode(!isSignup && !isForgot));

form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stay on the page
    if (busy) return;

    if (isSignup && !usernameInput.value.trim()) {
        message.textContent = "Please enter a username.";
        return;
    }
    if (isSignup && passwordInput.value !== confirmInput.value) {
        message.textContent = "Passwords don't match.";
        return;
    }

    message.textContent = "";
    setBusy(true);
    try {
        if (isForgot) await sendResetLink();
        else await (isSignup ? signUp() : logIn());
    } catch {
        message.textContent = "Couldn't connect. Check your internet and Supabase settings.";
    }
    setBusy(false);
});

// Message after coming back from the reset page
if (new URLSearchParams(location.search).get("reset") === "success") {
    message.textContent = "Password updated. Log in with your new password.";
}

// On page load: skip the form if already logged in (including after the email link)
async function checkSession() {
    // "Request a New Reset Link" opens the email form, even if still logged in
    if (new URLSearchParams(location.search).get("mode") === "forgot") {
        setMode(false, true);
        return;
    }
    const linkError = new URLSearchParams(location.hash.slice(1)).get("error_description");
    try {
        const { data } = await supabaseClient.auth.getSession();
        if (data.session) location.replace("dashboard.html");
        else if (linkError) message.textContent = linkError;
    } catch {
        message.textContent = "Supabase isn't connected. Check js/supabase-config.js.";
    }
}
checkSession();