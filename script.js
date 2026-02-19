const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const currentStreakEl = document.getElementById("currentStreak");
const bestStreakEl = document.getElementById("bestStreak");
const habitModal = document.getElementById("habitModal");
const habitText = document.getElementById("habitText");
const selectedDateEl = document.getElementById("selectedDate");

let habitData = JSON.parse(localStorage.getItem("habitData")) || {};
let bestStreak = Number(localStorage.getItem("bestStreak")) || 0;
let selectedDay = null;
let selectedIntensity = 2;

function generateCalendar() {
    calendar.innerHTML = "";
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();

    monthYear.innerText = date.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
        const div = document.createElement("div");
        div.classList.add("day");
        div.innerText = day;

        if (habitData[day]) {
            div.classList.add(`level-${habitData[day].intensity}`);
        }

        div.addEventListener("click", () => toggleHabit(day, div));
        calendar.appendChild(div);
    }

    updateStreaks();
}

function toggleHabit(day, element) {
    selectedDay = day;
    selectedIntensity = habitData[day]?.intensity || 2;
    selectedDateEl.innerText = `${new Date().toLocaleString("default", { month: "short" })} ${day}`;
    habitText.value = habitData[day]?.habits || "";
    
    // Update intensity button highlights
    document.querySelectorAll(".intensity-btn").forEach((btn, idx) => {
        btn.classList.remove("active");
        if (idx + 1 === selectedIntensity) {
            btn.classList.add("active");
        }
    });
    
    habitModal.style.display = "block";
}

function closeHabitModal() {
    habitModal.style.display = "none";
    selectedDay = null;
    habitText.value = "";
}

function setIntensity(level) {
    selectedIntensity = level;
    document.querySelectorAll(".intensity-btn").forEach((btn, idx) => {
        btn.classList.remove("active");
        if (idx + 1 === level) {
            btn.classList.add("active");
        }
    });
}

function saveHabit() {
    if (!selectedDay) return;
    
    habitData[selectedDay] = {
        habits: habitText.value || "No habits logged",
        intensity: selectedIntensity
    };
    
    localStorage.setItem("habitData", JSON.stringify(habitData));
    generateCalendar();
    closeHabitModal();
    updateStreaks();
}

function updateStreaks() {
    const days = Object.keys(habitData).map(Number).sort((a, b) => a - b);
    let streak = 0;
    let current = 0;

    for (let i = 0; i < days.length; i++) {
        if ((i === 0 || days[i] === days[i - 1] + 1) && habitData[days[i]].intensity > 0) {
            current++;
            streak = Math.max(streak, current);
        } else if (habitData[days[i]].intensity > 0) {
            current = 1;
        }
    }

    bestStreak = Math.max(bestStreak, streak);

    currentStreakEl.innerText = current;
    bestStreakEl.innerText = bestStreak;

    localStorage.setItem("bestStreak", bestStreak);
}

function resetHabits() {
    if (!confirm("Reset all habit data?")) return;

    habitData = {};
    bestStreak = 0;
    localStorage.clear();
    generateCalendar();
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target == habitModal) {
        closeHabitModal();
    }
}

generateCalendar();
