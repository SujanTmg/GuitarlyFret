// Put this only on pages that require login
document.documentElement.style.visibility = "hidden"; // hide until checked

let loggingOut = false;
const goToLogin = () => location.replace("login.html");

async function requireLogin() {
    try {
        const { data, error } = await supabaseClient.auth.getSession();
        if (error || !data.session) return goToLogin();
        document.documentElement.style.visibility = "";
    } catch {
        goToLogin(); // connection not set up or library failed to load
    }
}

requireLogin();
// Check again when someone returns with the Back button
window.addEventListener("pageshow", (event) => {
    if (event.persisted) requireLogin();
});

document.addEventListener("DOMContentLoaded", () => {
    // Also covers logging out in another tab
    supabaseClient.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT" && !loggingOut) goToLogin();
    });

    const button = document.getElementById("logout-button");
    if (!button) return; // only Settings has one
    button.addEventListener("click", async (click) => {
        click.preventDefault();
        loggingOut = true;
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            loggingOut = false;
            alert("Could not log out: " + error.message);
            return;
        }
        location.replace("index.html");
    });
});