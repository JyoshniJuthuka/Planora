let subjects = [];

let completed = 0;
let totalTasks = 0;

// Message
function showMessage(text, type = "error") {
  const box = document.getElementById("messageBox");
  box.textContent = text;
  box.style.color = type === "error" ? "red" : "green";

  setTimeout(() => {
    box.textContent = "";
  }, 2000);
}

// Add Subject
function addSubject() {
  const name = document.getElementById("subject").value.trim();
  const units = parseInt(document.getElementById("units").value);
  const priority = document.getElementById("priority").value;

  if (!name) return showMessage("Enter subject name");
  if (!units || units <= 0) return showMessage("Enter valid units");

  subjects.push({ name, units, priority });

  displaySubjects();
  showMessage("Added!", "success");

  document.getElementById("subject").value = "";
  document.getElementById("units").value = "";
  console.log("Subjects after add:", subjects);
}

// Display
function displaySubjects() {
  const list = document.getElementById("subjects");
  list.innerHTML = "";

  subjects.forEach((s, i) => {
    const li = document.createElement("li");
    li.innerHTML = `${s.name} (${s.units}) - ${s.priority}`;
    list.appendChild(li);
  });
}

// Time helpers
function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(m) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

// MAIN
function generateTimetable() {
  const hours = parseInt(document.getElementById("hours").value);
  const days = parseInt(document.getElementById("days").value);
  const start = document.getElementById("startTime").value;
  const end = document.getElementById("endTime").value;

  console.log("Subjects:", subjects); // DEBUG

  if (subjects.length === 0) {
    showMessage("Add subject first");
    return;
  }

  if (!hours || !days || !start || !end) {
    showMessage("Fill all fields");
    return;
  }

  if (timeToMinutes(end) <= timeToMinutes(start)) {
    showMessage("Invalid time");
    return;
  }

  // 🔥 FORCE SINGLE SUBJECT MODE (even if duplicates exist)
  if (subjects.length <= 1) {
    generateSingle(hours, days, start, end);
  } else {
    generateMulti(hours, days, start, end);
  }
}

// SINGLE SUBJECT
function generateSingle(hours, days, start, end) {
  const table = document.getElementById("timetable");
  table.innerHTML = "";

  let sub = subjects[0];
  let unit = 1;
  let totalHours = hours * days;
  let used = 0;

  completed = 0;
  totalTasks = 0;

  for (let d = 1; d <= days; d++) {
    let div = document.createElement("div");
    div.classList.add("day-card");

    let current = timeToMinutes(start);
    let limit = timeToMinutes(end);

    div.innerHTML = `<h3>Day ${d}</h3>`;

    while (used < totalHours && current < limit) {
      let next = current + 60;
      if (next > limit) break;

      totalTasks++;

      div.innerHTML += `
        <p>
          <input type="checkbox" onchange="markComplete()">
          <strong>${sub.name}</strong> Unit ${unit}
          (${minutesToTime(current)} - ${minutesToTime(next)})
        </p>
      `;

      unit = unit < sub.units ? unit + 1 : 1;

      current = next;
      used++;

      if (current + 10 < limit) {
        div.innerHTML += `<p style="color:green;">Break</p>`;
        current += 10;
      }
    }

    table.appendChild(div);
  }

  showMessage("Single subject done!", "success");
}

// MULTI SUBJECT
function generateMulti(hours, days, start, end) {
  const table = document.getElementById("timetable");
  table.innerHTML = "";

  completed = 0;
  totalTasks = 0;

  let index = 0;

  for (let d = 1; d <= days; d++) {
    let div = document.createElement("div");
    div.classList.add("day-card");

    let current = timeToMinutes(start);
    let limit = timeToMinutes(end);

    div.innerHTML = `<h3>Day ${d}</h3>`;

    let h = hours;

    while (h > 0 && current < limit) {
      let s = subjects[index % subjects.length];

      let next = current + 60;
      if (next > limit) break;

      totalTasks++;

      div.innerHTML += `
        <p>
          <input type="checkbox" onchange="markComplete()">
          <strong>${s.name}</strong>
          (${minutesToTime(current)} - ${minutesToTime(next)})
        </p>
      `;

      current = next;
      h--;
      index++;

      if (current + 10 < limit) {
        div.innerHTML += `<p style="color:green;">Break</p>`;
        current += 10;
      }
    }

    table.appendChild(div);
  }

  showMessage("Multi subject done!", "success");
}
function markComplete() {
  completed++;

  const percent = totalTasks === 0 ? 0 : (completed / totalTasks) * 100;

  document.getElementById("progress").style.width = percent + "%";
}
// Dark mode
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}