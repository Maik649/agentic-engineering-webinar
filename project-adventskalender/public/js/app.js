import { fetchQuestions } from "./api.js";
import { playCorrect, playOpen, playWrong, setMuted } from "./audio.js";
import { loadState, resetState, saveState } from "./storage.js";

const ACCENT_DAYS = new Set([1, 13, 18]);
const BIG_DAY = 24;
const SNOWFLAKE_COUNT = 36;

const elements = {
  calendar: document.querySelector("#calendar"),
  progress: document.querySelector("#progress"),
  status: document.querySelector("#status-message"),
  muteToggle: document.querySelector("#mute-toggle"),
  resetButton: document.querySelector("#reset-button"),
  taskDialog: document.querySelector("#task-dialog"),
  taskDay: document.querySelector("#task-day"),
  taskTitle: document.querySelector("#task-title"),
  taskBody: document.querySelector("#task-body"),
  taskFeedback: document.querySelector("#task-feedback"),
  taskClose: document.querySelector("#task-close"),
  rewardDialog: document.querySelector("#reward-dialog"),
  rewardEmoji: document.querySelector("#reward-emoji"),
  rewardTitle: document.querySelector("#reward-title"),
  rewardText: document.querySelector("#reward-text"),
  rewardClose: document.querySelector("#reward-close"),
  resetDialog: document.querySelector("#reset-dialog"),
  resetCancel: document.querySelector("#reset-cancel"),
  resetConfirm: document.querySelector("#reset-confirm"),
  snow: document.querySelector("#snow"),
};

let questions = [];
let questionByDay = new Map();
let state = null;

function initSnow() {
  for (let i = 0; i < SNOWFLAKE_COUNT; i += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${0.4 + Math.random() * 0.7}rem`;
    flake.style.animationDuration = `${9 + Math.random() * 12}s`;
    flake.style.animationDelay = `${-Math.random() * 20}s`;
    flake.style.opacity = `${0.25 + Math.random() * 0.5}`;
    elements.snow.appendChild(flake);
  }
}

function closeOtherDialogs(except) {
  for (const dialog of document.querySelectorAll("dialog[open]")) {
    if (dialog !== except) {
      dialog.close();
    }
  }
}

function updateMuteButton() {
  const label = state.muted ? "Ton einschalten" : "Ton ausschalten";
  elements.muteToggle.textContent = state.muted ? "🔇" : "🔊";
  elements.muteToggle.setAttribute("aria-pressed", String(state.muted));
  elements.muteToggle.setAttribute("aria-label", label);
  elements.muteToggle.title = label;
  setMuted(state.muted);
}

function currentDay() {
  const solved = new Set(state.solved);
  for (const question of questions) {
    if (!solved.has(question.day)) {
      return question.day;
    }
  }
  return null;
}

function doorState(day) {
  if (state.solved.includes(day)) {
    return "solved";
  }
  if (day === currentDay()) {
    return "playable";
  }
  return "locked";
}

function updateProgress() {
  const total = questions.length;
  const solved = state.solved.length;
  elements.progress.textContent = `${solved} von ${total} Türchen gelöst`;

  if (solved === total) {
    elements.status.textContent = "Alle Türchen gelöst — das Finale wartet ...";
  } else if (solved === 0) {
    elements.status.textContent = "Beginne mit Türchen 1.";
  } else {
    elements.status.textContent = `Weiter geht es mit Türchen ${currentDay()}.`;
  }
}

function renderCalendar() {
  elements.calendar.replaceChildren();

  for (const day of state.order) {
    const status = doorState(day);
    const door = document.createElement("button");
    door.type = "button";
    door.className = "door";
    door.dataset.day = String(day);
    door.dataset.state = status;

    if (day === BIG_DAY) {
      door.classList.add("door--big");
    }
    if (ACCENT_DAYS.has(day)) {
      door.classList.add("door--accent");
    }

    const number = document.createElement("span");
    number.className = "door__number";
    number.textContent = String(day);

    const badge = document.createElement("span");
    badge.className = "door__badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = status === "solved" ? "✓" : status === "locked" ? "🔒" : "✦";

    const statusLabel =
      status === "solved" ? "gelöst" : status === "playable" ? "spielbar" : "verriegelt";
    door.setAttribute("aria-label", `Türchen ${day}, ${statusLabel}`);
    if (status === "locked") {
      door.setAttribute("aria-disabled", "true");
    }

    door.append(number, badge);
    door.addEventListener("click", () => handleDoorClick(day, status));
    elements.calendar.appendChild(door);
  }

  updateProgress();
}

function handleDoorClick(day, status) {
  if (status === "locked") {
    elements.status.textContent = `Türchen ${day} ist noch verriegelt. Löse zuerst Türchen ${currentDay()}.`;
    return;
  }

  const question = questionByDay.get(day);
  if (!question) {
    return;
  }

  if (status === "solved") {
    showReward(question, `Türchen ${day} ist bereits gelöst`);
    return;
  }

  openTask(question);
}

function openTask(question) {
  elements.taskDay.textContent = `Türchen ${question.day}`;
  elements.taskTitle.textContent = question.question;
  elements.taskFeedback.textContent = "";
  elements.taskFeedback.removeAttribute("data-tone");
  elements.taskBody.replaceChildren();

  if (question.type === "mc") {
    renderMcTask(question);
  } else {
    elements.taskBody.textContent = "Dieser Aufgabentyp folgt in einem späteren Epic.";
  }

  closeOtherDialogs(elements.taskDialog);
  elements.taskDialog.showModal();
  playOpen();

  const firstOption = elements.taskBody.querySelector("input");
  if (firstOption) {
    firstOption.focus();
  }
}

function renderMcTask(question) {
  const form = document.createElement("form");
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMcAnswer(question);
  });

  const fieldset = document.createElement("fieldset");
  fieldset.className = "option-list";

  const legend = document.createElement("legend");
  legend.textContent = "Wähle die richtige Antwort:";
  fieldset.appendChild(legend);

  question.options.forEach((optionText, index) => {
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = String(index);

    const text = document.createElement("span");
    text.textContent = optionText;

    label.append(input, text);
    fieldset.appendChild(label);
  });

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "primary-button";
  submit.textContent = "Antwort prüfen";

  form.append(fieldset, submit);
  elements.taskBody.appendChild(form);
}

function setFeedback(message, tone) {
  elements.taskFeedback.textContent = message;
  if (tone) {
    elements.taskFeedback.dataset.tone = tone;
  } else {
    elements.taskFeedback.removeAttribute("data-tone");
  }
}

function submitMcAnswer(question) {
  const selected = elements.taskBody.querySelector('input[name="answer"]:checked');
  if (!selected) {
    setFeedback("Bitte wähle eine Antwort aus.", "wrong");
    return;
  }

  if (Number(selected.value) !== question.correctIndex) {
    playWrong();
    setFeedback("Das ist leider nicht richtig. Versuch es noch einmal!", "wrong");
    return;
  }

  playCorrect();
  solveDoor(question);
}

function solveDoor(question) {
  if (!state.solved.includes(question.day)) {
    state.solved.push(question.day);
    state.solved.sort((a, b) => a - b);
    saveState(state);
  }

  elements.taskDialog.close();
  renderCalendar();
  showReward(question);
}

function showReward(question, title = `Türchen ${question.day} geschafft!`) {
  elements.rewardEmoji.textContent = question.rewardEmoji || "🎁";
  elements.rewardTitle.textContent = title;
  elements.rewardText.textContent = question.reward || "";

  closeOtherDialogs(elements.rewardDialog);
  elements.rewardDialog.showModal();
  elements.rewardClose.focus();
}

function wireEvents() {
  elements.taskClose.addEventListener("click", () => elements.taskDialog.close());
  elements.rewardClose.addEventListener("click", () => elements.rewardDialog.close());

  elements.muteToggle.addEventListener("click", () => {
    if (!state) {
      return;
    }

    state.muted = !state.muted;
    saveState(state);
    updateMuteButton();
    if (!state.muted) {
      playOpen();
    }
  });

  elements.resetButton.addEventListener("click", () => {
    closeOtherDialogs(elements.resetDialog);
    elements.resetDialog.showModal();
  });

  elements.resetCancel.addEventListener("click", () => elements.resetDialog.close());

  elements.resetConfirm.addEventListener("click", () => {
    if (!state) {
      return;
    }

    state = resetState(state);
    saveState(state);
    elements.resetDialog.close();
    renderCalendar();
    elements.status.textContent = "Fortschritt zurückgesetzt — Türchen neu gemischt.";
  });
}

async function boot() {
  initSnow();
  wireEvents();

  try {
    questions = await fetchQuestions();
    questions.sort((a, b) => a.day - b.day);
    questionByDay = new Map(questions.map((question) => [question.day, question]));

    state = loadState(questions.map((question) => question.day));
    saveState(state);
    updateMuteButton();
    renderCalendar();
  } catch (error) {
    elements.progress.textContent = "Aufgaben nicht verfügbar";
    elements.status.textContent = `${error.message} Starte den Kalender über "npm run adventskalender".`;
  }
}

boot();
