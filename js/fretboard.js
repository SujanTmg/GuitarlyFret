// ---------- Guitar facts ----------
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Listed from top to bottom. note = position in NOTES, hz = pitch of the open string
const STRINGS = [
    { name: "E", note: 4,  hz: 329.63, width: 1.2 },
    { name: "B", note: 11, hz: 246.94, width: 1.8 },
    { name: "G", note: 7,  hz: 196.00, width: 2.4 },
    { name: "D", note: 2,  hz: 146.83, width: 3.2 },
    { name: "A", note: 9,  hz: 110.00, width: 4 },
    { name: "E", note: 4,  hz: 82.41,  width: 4.8 }
];

// Button rows. Each pair is [label, position in NOTES]; null leaves a gap.
// C# and D♭ share a number, so both count as correct
const BUTTONS = [
    ["C#", 1], ["D#", 3], null, ["F#", 6], ["G#", 8], ["A#", 10], null,
    ["C", 0], ["D", 2], ["E", 4], ["F", 5], ["G", 7], ["A", 9], ["B", 11],
    null, ["D♭", 1], ["E♭", 3], null, ["G♭", 6], ["A♭", 8], ["B♭", 10]
];

// Drawing positions inside the SVG
const LEFT = 60, FRET_WIDTH = 69, TOP = 30, GAP = 40;
const stringY = (s) => TOP + s * GAP;
const fretMiddle = (f) => LEFT + (f - 0.5) * FRET_WIDTH;

const $ = (id) => document.getElementById(id);
let current = { string: 0, fret: 0 };
let correct = 0, total = 0, streak = 0;
let nextTimer;

// ---------- Draw the fretboard (once) ----------
function drawBoard() {
    let svg = `<rect x="${LEFT}" y="12" width="${12 * FRET_WIDTH}" height="236" rx="6" fill="#6b4226"/>`;

    // Fret markers: one dot on frets 3, 5, 7, 9 and two on fret 12
    [[3, 130], [5, 130], [7, 130], [9, 130], [12, 70], [12, 190]].forEach(([f, y]) => {
        svg += `<circle cx="${fretMiddle(f)}" cy="${y}" r="8" fill="#f3e3c3"/>`;
    });

    // Nut (thick line), frets and fret numbers
    for (let f = 0; f <= 12; f++) {
        const x = LEFT + f * FRET_WIDTH;
        svg += `<path d="M${x} 12V248" stroke="${f === 0 ? "#fdf4e6" : "#c9b48f"}" stroke-width="${f === 0 ? 9 : 3}"/>`;
        if (f > 0) svg += `<text x="${fretMiddle(f)}" y="266" text-anchor="middle" fill="currentColor">${f}</text>`;
    }

    // Strings and their names
    STRINGS.forEach((string, s) => {
        const y = stringY(s);
        svg += `<path d="M${LEFT} ${y}H888" stroke="#e8e4da" stroke-width="${string.width}"/>
                <circle cx="28" cy="${y}" r="15" fill="#234128"/>
                <text x="28" y="${y + 5}" text-anchor="middle" fill="white">${string.name}</text>`;
    });

    svg += `<circle id="dot" r="14" fill="#e3261b" stroke="white" stroke-width="3"/>`;
    $("fretboard").innerHTML = svg;
}

// ---------- Game ----------
function currentNote() {
    return (STRINGS[current.string].note + current.fret) % 12;
}

function newQuestion() {
    let string, fret;
    do {
        string = Math.floor(Math.random() * 6);
        fret = Math.floor(Math.random() * 12) + 1;
    } while (string === current.string && fret === current.fret); // never repeat
    current = { string, fret };

    $("dot").setAttribute("cx", fretMiddle(fret));
    $("dot").setAttribute("cy", stringY(string));
    $("fretboard").setAttribute("aria-label", `Red dot on string ${string + 1} from the top, fret ${fret}`);

    // On small screens, scroll so the dot is visible
    const box = $("board-scroll");
    box.scrollLeft = fretMiddle(fret) / 900 * box.scrollWidth - box.clientWidth / 2;

    $("feedback").textContent = "";
    $("feedback").className = "";
    document.querySelectorAll(".note").forEach((button) => {
        button.disabled = false;
        button.classList.remove("correct", "wrong");
    });

    stopSound();
    if ($("autoplay").checked && audio) playNote();
}

function updateScore() {
    $("score").textContent = `${correct}/${total}`;
    $("percent").textContent = total ? `${Math.round(correct / total * 100)}%` : "0%";
    $("streak").textContent = streak;
}

function answer(button) {
    const note = currentNote();
    const isRight = Number(button.dataset.note) === note;
    total++;
    if (isRight) {
        correct++;
        streak++;
    } else {
        streak = 0;
        button.classList.add("wrong");
    }
    updateScore();

    getAudio(); // this click lets later notes play
    if ($("effects").checked) playEffect(isRight);
    else stopSound();

    // Lock the buttons and turn the right answer(s) green
    document.querySelectorAll(".note").forEach((other) => {
        other.disabled = true;
        if (Number(other.dataset.note) === note) other.classList.add("correct");
    });

    const names = BUTTONS.filter((b) => b && b[1] === note).map((b) => b[0]).join(" / ");
    $("feedback").textContent = isRight ? `✓ Correct! It is ${names}.` : `✗ Not quite. The note was ${names}.`;
    $("feedback").className = isRight ? "correct" : "wrong";

    // Move on after a short pause (longer when there is something to learn)
    nextTimer = setTimeout(newQuestion, isRight ? 1200 : 2500);
}

// ---------- Sound (Web Audio API) ----------
let audio;
let playing = []; // sounds that may still be ringing

// Browsers only allow sound after a click, so this is first called from one
function getAudio() {
    audio = audio || new AudioContext();
    audio.resume();
    return audio;
}

function stopSound() {
    playing.forEach((tone) => tone.stop());
    playing = [];
}

// One tone: pitch in Hz, shape of the wave, delay and length in seconds
function beep(hz, type, delay, length) {
    const context = getAudio();
    const start = context.currentTime + delay;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = type;
    tone.frequency.value = hz;
    volume.gain.setValueAtTime(type === "sawtooth" ? 0.15 : 0.35, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + length); // fade out
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + length);
    playing.push(tone);
}

function playNote() {
    stopSound();
    beep(STRINGS[current.string].hz * 2 ** (current.fret / 12), "triangle", 0, 1.5);
}

function playEffect(isRight) {
    stopSound();
    if (isRight) {
        beep(659, "sine", 0, 0.35);    // two rising notes: a chime
        beep(988, "sine", 0.12, 0.45);
    } else {
        beep(130, "sawtooth", 0, 0.3); // one low, rough note: a buzzer
    }
}

// ---------- Audio switches ----------
// Each switch is saved under its own name, so they stay independent
["autoplay", "effects"].forEach((id) => {
    try {
        $(id).checked = localStorage.getItem(id) === "on";
    } catch {
        // storage blocked: the switch starts off
    }
    $(id).addEventListener("change", () => {
        try {
            localStorage.setItem(id, $(id).checked ? "on" : "off");
        } catch {
            // the switch still works until the page closes
        }
    });
});

// Turning auto-play on plays the current note straight away
$("autoplay").addEventListener("change", () => {
    if ($("autoplay").checked) playNote();
    else stopSound();
});

// ---------- Start ----------
BUTTONS.forEach((item) => {
    const element = document.createElement(item ? "button" : "span");
    if (item) {
        element.type = "button";
        element.className = "note";
        element.textContent = item[0];
        element.dataset.note = item[1];
        element.addEventListener("click", () => answer(element));
    }
    $("notes").append(element);
});

$("play").addEventListener("click", playNote);
$("reset").addEventListener("click", () => {
    clearTimeout(nextTimer);
    correct = total = streak = 0;
    updateScore();
    newQuestion();
});

drawBoard();
newQuestion();