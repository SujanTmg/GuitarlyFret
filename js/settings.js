const nameText = document.getElementById("username");
const form = document.getElementById("username-form");
const input = document.getElementById("username-input");
const editButton = document.getElementById("edit-button");
const message = document.getElementById("username-message");

// Save to localStorage. Returns false if the browser blocks it
function save(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}

// Show the saved username, if there is one
try {
    nameText.textContent = localStorage.getItem("username") || "Guitarist";
} catch {
    // keep the default
}

function showForm(show) {
    form.hidden = !show;
    editButton.hidden = show;
}

editButton.addEventListener("click", () => {
    input.value = nameText.textContent;
    message.textContent = "";
    showForm(true);
    input.focus();
});

document.getElementById("cancel-button").addEventListener("click", () => showForm(false));

form.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading
    const name = input.value.trim();
    if (!name) {
        message.textContent = "Please enter a username.";
        return;
    }
    nameText.textContent = name;
    message.textContent = save("username", name) ? "Username saved." : "Changed, but your browser blocked saving it.";
    showForm(false);
});

// Theme buttons: check the saved one, then save and apply any new choice
document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.checked = radio.value === savedTheme();
    radio.addEventListener("change", () => {
        save("theme", radio.value);
        applyTheme(radio.value);
    });
});