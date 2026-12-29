// Shared by the dashboard and Lessons page, so both read the same saved data
const XP_PER_LESSON = 25;
const SAVE_KEY = "guitarlyProgress";

// Everything else is worked out from the number of completed lessons,
// so XP and level can never disagree with each other
function buildProgress(count) {
    count = Math.min(Math.max(Math.floor(Number(count)) || 0, 0), LESSONS.length);
    const xp = count * XP_PER_LESSON;
    return {
        completedLessons: Array.from({ length: count }, (_, i) => i + 1),
        currentLesson: count < LESSONS.length ? count + 1 : null, // null = all done
        xp: xp,
        level: Math.floor(xp / 100) + 1
    };
}

function getCompleted() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
        // "lessonsCompleted" is what the earlier version saved
        const count = saved ? saved.completedLessons.length : localStorage.getItem("lessonsCompleted");
        return buildProgress(count).completedLessons.length;
    } catch {
        return 0; // storage blocked or data damaged
    }
}

function setCompleted(count) {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(buildProgress(count)));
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