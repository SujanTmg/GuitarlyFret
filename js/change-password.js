// The outer { } keeps these names from clashing with settings.js
{
    const $ = (id) => document.getElementById(id);
    const form = $("password-change-form");
    const button = $("cp-submit");
    const inputs = [$("cp-current"), $("cp-new"), $("cp-confirm")];

    const showMessage = (text, isError) => {
        $("cp-message").textContent = text;
        $("cp-message").className = isError ? "error" : "";
    };

    $("cp-show").addEventListener("change", () => {
        inputs.forEach((input) => (input.type = $("cp-show").checked ? "text" : "password"));
    });

    async function changePassword(currentPassword, newPassword) {
        // 1. Who is logged in?
        const { data, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !data.user) return showMessage("Please log in again.", true);

        // 2. Check the current password by signing in with it
        const { error: checkError } = await supabaseClient.auth.signInWithPassword({
            email: data.user.email,
            password: currentPassword,
        });
        if (checkError) {
            return showMessage(checkError.code === "invalid_credentials"
                ? "Your current password is incorrect."
                : checkError.message, true);
        }

        // 3. Save the new one. current_password lets Supabase check it too
        const { error } = await supabaseClient.auth.updateUser({
            password: newPassword,
            current_password: currentPassword,
        });
        if (error) return showMessage(error.message, true);

        form.reset();
        inputs.forEach((input) => (input.type = "password"));
        showMessage("Password updated successfully.", false);
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const [current, next, confirm] = inputs.map((input) => input.value);
        if (next !== confirm) return showMessage("New passwords don't match.", true);
        if (next === current) return showMessage("Choose a password different from your current one.", true);

        button.disabled = true;
        showMessage("Updating...", false);
        try {
            await changePassword(current, next);
        } catch {
            showMessage("Couldn't connect. Please try again.", true);
        }
        button.disabled = false;
    });
}