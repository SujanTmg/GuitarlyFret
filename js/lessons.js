const $ = (id) => document.getElementById(id);
const BADGES = { done: "✓ Completed", open: "▶ Available", locked: "🔒 Locked" };

// Which lesson to show: the one in the link (?lesson=2), otherwise the newest unlocked one
const newest = () => Math.min(getCompleted(), LESSONS.length - 1);
let selected = Number(new URLSearchParams(location.search).get("lesson")) - 1;
// A locked lesson typed into the address bar is replaced with the newest unlocked one
if (!LESSONS[selected] || lessonState(selected) === "locked") {
    if (LESSONS[selected]) $("message").textContent = `Lesson ${selected + 1} is still locked.`;
    selected = newest();
}

function showLesson() {
    const lesson = LESSONS[selected];
    const address = "https://www.youtube.com/embed/" + lesson.videoId;
    // Only reload the video when it is a different one
    if ($("video").getAttribute("src") !== address) $("video").src = address;
    $("video").title = lesson.title + " video";
    $("youtube-link").href = "https://www.youtube.com/watch?v=" + lesson.videoId;
    $("lesson-number").textContent = `Lesson ${selected + 1} · Beginner`;
    $("current-title").textContent = lesson.title;
    $("description").textContent = lesson.description;
    $("goals").replaceChildren(...lesson.goals.map((goal) => {
        const item = document.createElement("li");
        item.textContent = goal;
        return item;
    }));

    const done = lessonState(selected) === "done";
    $("complete").disabled = done;
    $("complete").textContent = done ? "✓ Completed" : "✓ Mark as Complete";
}

function showPath() {
    $("path-list").replaceChildren(...LESSONS.map((lesson, index) => {
        const state = lessonState(index);
        const item = document.createElement("li");
        item.className = `level ${state}` + (index === selected ? " selected" : "");
        item.innerHTML = `<button type="button">
            <span class="number">${index + 1}</span>
            <span><strong>${lesson.title}</strong> ${state === "locked" ? `Complete Lesson ${index} to unlock.` : lesson.description}</span>
            <span class="badge">${BADGES[state]}</span>
        </button>`;
        const button = item.querySelector("button");
        button.disabled = state === "locked";
        button.addEventListener("click", () => {
            selected = index;
            $("message").textContent = "";
            showAll();
        });
        return item;
    }));
}

function showAll() {
    showLesson();
    showPath();
}

$("complete").addEventListener("click", () => {
    // Only the newest unlocked lesson adds progress, so XP is never awarded twice
    if (lessonState(selected) !== "open") return;
    if (!setCompleted(selected + 1)) {
        $("message").textContent = "Your browser blocked saving progress.";
        return;
    }
    $("message").textContent = selected + 1 < LESSONS.length
        ? `+${XP_PER_LESSON} XP! Lesson ${selected + 2} is unlocked.`
        : `+${XP_PER_LESSON} XP! You finished every lesson.`;
    showAll();
});

$("reset-progress").addEventListener("click", () => {
    if (!confirm("Reset all lesson progress?")) return;
    setCompleted(0);
    selected = 0;
    $("message").textContent = "Progress reset.";
    showAll();
});

showAll();