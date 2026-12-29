function showDashboard() {
    const completed = getCompleted();
    const { xp, level, currentLesson } = buildProgress(completed);
    const set = (id, text) => (document.getElementById(id).textContent = text);

    set("xp", xp);
    set("level", level);
    set("completed", `${completed} / ${LESSONS.length}`);
    set("current-lesson-text", currentLesson
        ? `Current lesson: Lesson ${currentLesson}, ${LESSONS[currentLesson - 1].title}`
        : "🎉 You completed all lessons! Review any of them below.");
    set("overall", Math.round(completed / LESSONS.length * 100) + "%");
    set("level-label", `${xp % 100} / 100 XP · ${100 - xp % 100} XP to reach Level ${level + 1}`);
    document.getElementById("level-bar").value = xp % 100;
    set("welcome-text", completed === 0 ? "Your first lesson is ready when you are."
        : completed === LESSONS.length ? "All lessons complete. Great work!"
        : `Lesson ${completed + 1} is ready for you.`);

    // Update the four lesson cards
    document.querySelectorAll(".lesson-grid .lesson").forEach((card, index) => {
        const state = lessonState(index);
        card.classList.toggle("available", state === "open");
        card.classList.toggle("locked", state === "locked");
        card.querySelector(".status").textContent =
            { done: "✓ Completed", open: "Available", locked: "🔒 Locked" }[state];
        card.querySelector("h3").textContent = `Lesson ${index + 1}: ${LESSONS[index].title}`;
        card.querySelector("h3 + p").textContent = LESSONS[index].description;

        const button = card.querySelector("button");
        button.disabled = state === "locked";
        button.className = state === "open" ? "button button-orange" : "button";
        button.textContent = { done: "Review Lesson", open: "▶ Start Lesson", locked: "🔒 Locked" }[state];
        button.onclick = () => (location.href = `lessons.html?lesson=${index + 1}`);
    });
}

showDashboard();
// Refresh the numbers after using the Back button, or a change in another tab
window.addEventListener("pageshow", showDashboard);
window.addEventListener("storage", showDashboard);
