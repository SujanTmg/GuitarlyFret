const $ = (id) => document.getElementById(id);
const form = $("reset-form");
const message = $("form-message");
const button = $("submit-button");
function showExpired() {
    $("reset-title").textContent = "Reset Link Expired";
    message.textContent = "";
    form.hidden = true;
    $("expired").hidden = false;
}

async function checkLink() {
    // initialize() is Supabase reading the emailed link: it returns an error for a bad one
    const { error } = await supabaseClient.auth.initialize();
    // A good link leaves a temporary signed-in session
    const { data } = await supabaseClient.auth.getSession();
    if (error || !data.session) return showExpired();
    message.textContent = "";
    form.hidden = false;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if ($("password").value !== $("confirm").value) {
        message.textContent = "Passwords don't match.";
        return;
    }
    button.disabled = true;
    message.textContent = "Saving...";
    try {
        const { error } = await supabaseClient.auth.updateUser({ password: $("password").value });
        // The temporary session can run out while the page is open
        if (error && (error.name === "AuthSessionMissingError" || error.code === "session_not_found")) {
            return showExpired();
        }
        if (error) throw error;
        // Log out so the new password is needed to get back in
        const { error: logoutError } = await supabaseClient.auth.signOut();
        if (logoutError) {
            form.hidden = true;
            message.textContent = "Password updated, but logout failed. Log out from Settings.";
            return;
        }
        location.replace("login.html?reset=success");
    } catch (error) {
        message.textContent = error.message || "Couldn't update the password. Try again.";
        button.disabled = false;
    }
});

checkLink().catch(() => {
    message.textContent = "Couldn't connect. Check your internet and try again.";
});