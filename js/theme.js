// Loaded in <head> on every page, so the theme is applied before the page shows
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function savedTheme() {
    try {
        return localStorage.getItem("theme") || "light";
    } catch {
        return "light"; // storage can be blocked
    }
}

function applyTheme(choice) {
    const dark = choice === "dark" || (choice === "auto" && systemDark.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
}

applyTheme(savedTheme());

// In Auto mode, follow the device if its appearance changes
systemDark.addEventListener("change", () => applyTheme(savedTheme()));

// Update this page if the theme changes in another tab, or after using Back
window.addEventListener("storage", () => applyTheme(savedTheme()));
window.addEventListener("pageshow", () => applyTheme(savedTheme()));