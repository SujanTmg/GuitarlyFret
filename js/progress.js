// Shared by the dashboard and Lessons page.
// Lessons unlock in order, so we only save HOW MANY are completed (0 to 4)
const XP_PER_LESSON = 25;

function getCompleted() {
    try {
        const saved = Number(localStorage.getItem("lessonsCompleted")) || 0;
        return Math.min(Math.max(Math.floor(saved), 0), LESSONS.length);
    } catch {
        return 0; // storage can be blocked
    }
}

function setCompleted(count) {
    try {
        localStorage.setItem("lessonsCompleted", count);
        return true;
    } catch {
        return false;
    }
}

// index starts at 0 (Lesson 1 is index 0)
function lessonState(index) {
    const completed = getCompleted();
    if (index < completed) return "done";
    return index === completed ? "open" : "locked";
}