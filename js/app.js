// ===== GradeMate: the app =====
// Uses SCALES (scales.js) and LANGUAGES (i18n.js).

// ---------- 1. Helpers ----------
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "grademate";

// ---------- 2. State: everything the app remembers ----------
function defaultState() {
  const browserLang = (navigator.language || "en").slice(0, 2);
  return {
    lang: LANGUAGES[browserLang] ? browserLang : "en",
    theme: "dark",
    scaleId: "us4",
    step: 1,
    courses: [newCourse(getScale("us4"))],
    prevGpa: "",
    prevHours: "",
    targetGpa: "",
    nextHours: "",
  };
}

function newCourse(scale) {
  return { name: "", hours: 3, grade: scale.numeric ? "" : scale.grades[0].label };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultState(), ...saved } : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked (private mode). The app still works without it.
  }
}

let state = loadState();

// Short way to translate using the current language
function t(key, values) {
  return translate(state.lang, key, values);
}

// ---------- 3. Notifications (toasts) ----------
function toast(message) {
  const box = document.createElement("div");
  box.className = "toast";
  box.textContent = message;
  $("toasts").appendChild(box);
  setTimeout(() => box.remove(), 2500);
}

// ---------- 4. Theme (dark / light) ----------
function applyTheme() {
  const light = state.theme === "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  $("themeBtn").textContent = light ? "🌙" : "☀️";
}

$("themeBtn").addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
  saveState();
  toast(t(state.theme === "light" ? "toastLight" : "toastDark"));
});

// ---------- 5. Language ----------
function fillLanguageMenu() {
  const select = $("langSelect");
  select.innerHTML = "";
  for (const code in LANGUAGES) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = LANGUAGES[code].name;
    select.appendChild(option);
  }
  select.value = state.lang;
}

function applyLanguage() {
  const language = LANGUAGES[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dir = language.dir;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  renderAll();
}

$("langSelect").addEventListener("change", (e) => {
  state.lang = e.target.value;
  applyLanguage();
  saveState();
});

// ---------- 6. Step 1: choose a scale ----------
function renderScales() {
  const list = $("scaleList");
  list.innerHTML = "";
  for (const scale of SCALES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scale-option" + (scale.id === state.scaleId ? " selected" : "");

    const big = document.createElement("strong");
    big.textContent = `${t("outOf")} ${scale.max}`;
    const small = document.createElement("small");
    small.textContent = t("scale_" + scale.id);
    button.append(big, small);

    button.addEventListener("click", () => chooseScale(scale.id));
    list.appendChild(button);
  }
}

function chooseScale(id) {
  if (id === state.scaleId) return;
  state.scaleId = id;
  const scale = getScale(id);
  // Grades are different on each scale, so reset them
  state.courses.forEach((course) => {
    course.grade = newCourse(scale).grade;
  });
  renderAll();
  saveState();
}

// ---------- 7. Step 2: courses ----------
function renderCourses() {
  const scale = getScale(state.scaleId);
  const list = $("courseList");
  list.innerHTML = "";

  state.courses.forEach((course, index) => {
    const row = document.createElement("div");
    row.className = "course-row";

    const name = document.createElement("input");
    name.className = "name";
    name.type = "text";
    name.placeholder = t("coursePlaceholder");
    name.value = course.name;
    name.addEventListener("input", () => { course.name = name.value; saveState(); });

    const hours = document.createElement("input");
    hours.type = "number";
    hours.min = "0";
    hours.step = "1";
    hours.value = course.hours;
    hours.setAttribute("aria-label", t("hours"));
    hours.addEventListener("input", () => { course.hours = hours.value; saveState(); });

    // Letter scales get a menu, number scales (France, %) get a number box
    let grade;
    if (scale.numeric) {
      grade = document.createElement("input");
      grade.type = "number";
      grade.min = "0";
      grade.max = String(scale.max);
      grade.step = "0.01";
      grade.placeholder = `0–${scale.max}`;
      grade.value = course.grade;
      grade.addEventListener("input", () => { course.grade = grade.value; saveState(); });
    } else {
      grade = document.createElement("select");
      for (const g of scale.grades) {
        const option = document.createElement("option");
        option.value = g.label;
        option.textContent = `${g.label} (${g.points})`;
        grade.appendChild(option);
      }
      grade.value = course.grade;
      grade.addEventListener("change", () => { course.grade = grade.value; saveState(); });
    }
    grade.setAttribute("aria-label", t("grade"));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove");
    remove.addEventListener("click", () => {
      state.courses.splice(index, 1);
      renderCourses();
      saveState();
      toast(t("toastRemoved"));
    });

    row.append(name, hours, grade, remove);
    list.appendChild(row);
  });

  $("prevGpa").max = String(scale.max);
  $("targetGpa").max = String(scale.max);
}

$("addCourseBtn").addEventListener("click", () => {
  state.courses.push(newCourse(getScale(state.scaleId)));
  renderCourses();
  saveState();
  toast(t("toastAdded"));
  $("courseList").lastElementChild.querySelector(".name").focus();
});

// Simple inputs that are saved as they change
for (const id of ["prevGpa", "prevHours", "targetGpa", "nextHours"]) {
  $(id).addEventListener("input", (e) => {
    state[id] = e.target.value;
    saveState();
    if (id === "targetGpa" || id === "nextHours") renderTarget();
    if (id === "prevGpa" || id === "prevHours") renderPrevPoints();
  });
}

// Previous points = previous GPA × previous hours (calculated automatically)
function renderPrevPoints() {
  const gpa = Number(state.prevGpa);
  const hours = Number(state.prevHours);
  const out = $("prevPoints");
  if (gpa > 0 && hours > 0) out.textContent = t("previousPoints", { x: (gpa * hours).toFixed(2) });
  else if (gpa > 0) out.textContent = t("needPrevHours");
  else out.textContent = "";
}

// ---------- 8. The math ----------
function gradePoints(course, scale) {
  if (scale.numeric) {
    const value = Number(course.grade);
    return Math.min(Math.max(value, 0), scale.max);
  }
  const found = scale.grades.find((g) => g.label === course.grade);
  return found ? found.points : 0;
}

function calculate() {
  const scale = getScale(state.scaleId);
  let hours = 0;
  let points = 0;

  for (const course of state.courses) {
    const h = Number(course.hours);
    const hasGrade = course.grade !== "" && course.grade !== undefined;
    if (h > 0 && hasGrade) {
      hours += h;
      points += h * gradePoints(course, scale);
    }
  }

  const semester = hours > 0 ? points / hours : 0;

  const prevHours = Math.max(Number(state.prevHours) || 0, 0);
  const prevGpa = Math.min(Math.max(Number(state.prevGpa) || 0, 0), scale.max);
  const totalHours = hours + prevHours;
  const totalPoints = points + prevGpa * prevHours;
  const cumulative = totalHours > 0 ? totalPoints / totalHours : 0;

  return { scale, hours, semester, cumulative, hasPrevious: prevHours > 0, totalHours, totalPoints };
}

// ---------- 9. Step 3: result ----------
function renderResult() {
  const r = calculate();
  $("semGpa").textContent = r.semester.toFixed(2);
  $("scaleMax").textContent = ` / ${r.scale.max}`;
  $("rating").textContent = t(ratingKey(r.semester, r.scale));

  const wroteGpa = Number(state.prevGpa) > 0;
  $("cumBox").hidden = !r.hasPrevious && !wroteGpa;
  $("cumGpa").textContent = r.hasPrevious ? r.cumulative.toFixed(2) : "—";
  $("cumHint").hidden = r.hasPrevious || !wroteGpa;
  $("cumHint").textContent = t("needPrevHours");

  // Show the main GPA on every other scale
  const main = r.hasPrevious ? r.cumulative : r.semester;
  const box = $("conversions");
  box.innerHTML = "";
  for (const other of SCALES) {
    if (other.id === r.scale.id) continue;
    const item = document.createElement("div");
    item.className = "conv-item";
    const value = document.createElement("strong");
    value.textContent = convertGpa(main, r.scale, other).toFixed(2);
    const label = document.createElement("small");
    label.textContent = `${t("outOf")} ${other.max} · ${t("scale_" + other.id)}`;
    item.append(value, label);
    box.appendChild(item);
  }

  renderTarget();
}

function renderTarget() {
  const out = $("targetResult");
  const target = Number(state.targetGpa);
  const nextHours = Number(state.nextHours);
  if (!(target > 0) || !(nextHours > 0)) {
    out.textContent = "";
    return;
  }
  const r = calculate();
  // Points needed so that (all points + new points) / (all hours + new hours) = target
  const needed = (target * (r.totalHours + nextHours) - r.totalPoints) / nextHours;

  if (needed <= 0) out.textContent = t("targetReached");
  else if (needed > r.scale.max) out.textContent = t("targetImpossible");
  else out.textContent = t("targetNeed", { x: needed.toFixed(2) });
}

$("copyBtn").addEventListener("click", async () => {
  const r = calculate();
  const gpa = (r.hasPrevious ? r.cumulative : r.semester).toFixed(2);
  const text = t("copyText", { gpa, max: r.scale.max });
  try {
    await navigator.clipboard.writeText(text);
    toast(t("toastCopied"));
  } catch {
    toast(text); // If copying is blocked, at least show the text
  }
});

// Start over: first click asks, second click clears
let resetArmed = false;
$("resetBtn").addEventListener("click", () => {
  if (!resetArmed) {
    resetArmed = true;
    $("resetBtn").textContent = t("resetConfirm");
    return;
  }
  resetArmed = false;
  const { lang, theme } = state;
  state = { ...defaultState(), lang, theme };
  for (const id of ["prevGpa", "prevHours", "targetGpa", "nextHours"]) $(id).value = "";
  applyLanguage();
  saveState();
  toast(t("toastReset"));
});

// ---------- 10. Moving between steps ----------
function goToStep(step) {
  // Before showing the result, make sure there is at least one real course
  if (step === 3 && calculate().hours === 0) {
    toast(t("toastNeedCourse"));
    return;
  }
  state.step = step;
  if (step === 3) renderResult();
  renderSteps();
  saveState();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSteps() {
  for (let i = 1; i <= 3; i++) {
    $("step" + i).hidden = state.step !== i;
  }
  document.querySelectorAll(".step").forEach((li) => {
    const n = Number(li.dataset.step);
    li.classList.toggle("active", n === state.step);
    li.classList.toggle("done", n < state.step);
  });
  $("backBtn").style.visibility = state.step === 1 ? "hidden" : "visible";
  $("nextBtn").hidden = state.step === 3;
}

$("backBtn").addEventListener("click", () => goToStep(state.step - 1));
$("nextBtn").addEventListener("click", () => goToStep(state.step + 1));

// ---------- 11. Start ----------
function renderAll() {
  resetArmed = false;
  renderScales();
  renderCourses();
  renderPrevPoints();
  if (state.step === 3) renderResult();
  renderSteps();
}

for (const id of ["prevGpa", "prevHours", "targetGpa", "nextHours"]) $(id).value = state[id];
fillLanguageMenu();
applyTheme();
applyLanguage();

// ---------- 12. Installable app (works offline) ----------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}