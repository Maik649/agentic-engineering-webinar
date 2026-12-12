import { fetchQuestions } from "./api.js";
import { playCorrect, playFinale, playOpen, playTick, playWrong, setMuted } from "./audio.js";
import { DATE_LOCK_ENABLED, SIMULATED_TODAY } from "./config.js";
import { getAllowedDay, getCurrentDay } from "./dateLock.js";
import { loadState, resetState, saveState, shuffle } from "./storage.js";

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
  finaleDialog: document.querySelector("#finale-dialog"),
  finaleScene: document.querySelector("#finale-scene"),
  finaleSnow: document.querySelector("#finale-snow"),
  finaleOrnaments: document.querySelector("#finale-ornaments"),
  finaleText: document.querySelector("#finale-text"),
  finaleReplay: document.querySelector("#finale-replay"),
  finaleClose: document.querySelector("#finale-close"),
  snow: document.querySelector("#snow"),
};

let questions = [];
let questionByDay = new Map();
let state = null;
let allowedDay = 24;
let activeSpeedclick = null;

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
  const days = questions.map((question) => question.day);
  return getCurrentDay(days, state.solved, allowedDay);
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
  const next = currentDay();
  elements.progress.textContent = `${solved} von ${total} Türchen gelöst`;

  if (solved === total) {
    elements.status.textContent = "Alle Türchen gelöst — frohe Weihnachten!";
  } else if (solved === 0 && next !== null) {
    elements.status.textContent = "Beginne mit Türchen 1.";
  } else if (next !== null) {
    elements.status.textContent = `Weiter geht es mit Türchen ${next}.`;
  } else if (DATE_LOCK_ENABLED && allowedDay === 0) {
    elements.status.textContent =
      "Die Datums-Freischaltung ist aktiv — das erste Türchen öffnet am 1. Dezember.";
  } else if (DATE_LOCK_ENABLED) {
    elements.status.textContent = "Heute ist kein weiteres Türchen freigeschaltet. Schau morgen wieder vorbei.";
  } else {
    elements.status.textContent = "";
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

function lockedMessage(day) {
  if (DATE_LOCK_ENABLED && allowedDay === 0) {
    return "Die Datums-Freischaltung ist aktiv — das erste Türchen öffnet am 1. Dezember.";
  }

  if (DATE_LOCK_ENABLED && day > allowedDay) {
    return `Türchen ${day} wird erst am ${day}. Dezember freigeschaltet.`;
  }

  const next = currentDay();
  if (next !== null) {
    return `Türchen ${day} ist noch verriegelt. Löse zuerst Türchen ${next}.`;
  }

  return "Heute ist kein weiteres Türchen verfügbar. Schau morgen wieder vorbei.";
}

function handleDoorClick(day, status) {
  if (status === "locked") {
    elements.status.textContent = lockedMessage(day);
    return;
  }

  const question = questionByDay.get(day);
  if (!question) {
    return;
  }

  if (status === "solved") {
    if (day === BIG_DAY) {
      showFinale(question);
    } else {
      showReward(question, `Türchen ${day} ist bereits gelöst`);
    }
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

  stopSpeedclick();

  if (question.type === "mc") {
    renderMcTask(question);
  } else if (question.type === "text") {
    renderTextTask(question);
  } else if (question.type === "speedclick") {
    renderSpeedclickTask(question);
  } else {
    elements.taskBody.textContent = "Dieser Aufgabentyp wird noch nicht unterstützt.";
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

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/[.!?,;:]+$/g, "");
}

function renderTextTask(question) {
  const form = document.createElement("form");
  form.noValidate = true;

  const label = document.createElement("label");
  label.className = "text-answer";
  label.textContent = "Deine Antwort";

  const input = document.createElement("input");
  input.type = "text";
  input.name = "answer";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.maxLength = 60;
  label.appendChild(input);

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "primary-button";
  submit.textContent = "Antwort prüfen";

  form.append(label, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const value = normalizeAnswer(input.value);
    if (!value) {
      setFeedback("Bitte gib eine Antwort ein.", "wrong");
      input.focus();
      return;
    }

    const accepted = (question.answers || []).map(normalizeAnswer);
    if (accepted.includes(value)) {
      playCorrect();
      solveDoor(question);
    } else {
      playWrong();
      setFeedback("Das passt noch nicht. Versuch es noch einmal!", "wrong");
    }
  });

  elements.taskBody.appendChild(form);
}

const SPEEDCLICK_PENALTY_MS = 2000;
const SYMBOL_LABELS = {
  "🎁": "Geschenk",
  "⭐": "Stern",
  "🔔": "Glocke",
  "🎄": "Weihnachtsbaum",
  "❄️": "Schneeflocke",
  "🕯️": "Kerze",
  "🍪": "Plätzchen",
  "🦌": "Rentier",
};

function symbolLabel(symbol) {
  return SYMBOL_LABELS[symbol] || symbol;
}

function renderSpeedclickTask(question) {
  stopSpeedclick();
  elements.taskBody.replaceChildren();
  setFeedback("", null);

  const sequence = Array.isArray(question.sequence) ? question.sequence : [];
  const timeLimitMs = Math.max(5, Number(question.timeLimitSeconds) || 20) * 1000;

  const target = document.createElement("p");
  target.className = "speedclick-target";
  target.setAttribute("aria-label", `Reihenfolge: ${sequence.map(symbolLabel).join(", ")}`);

  const targetSymbols = sequence.map((symbol) => {
    const span = document.createElement("span");
    span.className = "speedclick-target-symbol";
    span.textContent = symbol;
    target.appendChild(span);
    return span;
  });

  const timer = document.createElement("div");
  timer.className = "speedclick-timer";
  const timerBar = document.createElement("div");
  timerBar.className = "speedclick-timer-bar";
  const timerFill = document.createElement("span");
  timerBar.appendChild(timerFill);
  const timerText = document.createElement("p");
  timerText.className = "speedclick-time";
  timerText.setAttribute("role", "timer");
  timerText.setAttribute("aria-live", "off");
  timer.append(timerBar, timerText);

  const grid = document.createElement("div");
  grid.className = "speedclick-grid";

  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "ghost-button speedclick-retry";
  retry.textContent = "Nochmal versuchen";
  retry.hidden = true;
  retry.addEventListener("click", () => renderSpeedclickTask(question));

  const game = {
    sequence,
    timeLimitMs,
    remainingMs: timeLimitMs,
    index: 0,
    finished: false,
    timerId: null,
    targetSymbols,
    timerFill,
    timerText,
    tiles: [],
    retry,
  };

  for (const symbol of shuffle(sequence)) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "speedclick-tile";
    tile.textContent = symbol;
    tile.setAttribute("aria-label", symbolLabel(symbol));
    tile.addEventListener("click", () => handleSpeedclickTile(game, question, symbol));
    game.tiles.push(tile);
    grid.appendChild(tile);
  }

  elements.taskBody.append(target, timer, grid, retry);

  activeSpeedclick = game;
  renderSpeedclickProgress(game);
  game.timerId = window.setInterval(() => {
    game.remainingMs = Math.max(0, game.remainingMs - 100);
    renderSpeedclickProgress(game);

    if (game.remainingMs <= 0) {
      endSpeedclick(game, question, false);
    }
  }, 100);
}

function renderSpeedclickProgress(game) {
  game.timerText.textContent = `${Math.ceil(game.remainingMs / 1000)} Sekunden`;
  const ratio = Math.max(0, game.remainingMs / game.timeLimitMs);
  game.timerFill.style.width = `${ratio * 100}%`;
  game.timerFill.dataset.low = ratio <= 0.25 ? "true" : "false";

  game.targetSymbols.forEach((span, index) => {
    span.dataset.done = index < game.index ? "true" : "false";
  });
}

function handleSpeedclickTile(game, question, symbol) {
  if (game.finished) {
    return;
  }

  if (symbol === game.sequence[game.index]) {
    playTick();
    game.index += 1;
    setFeedback(`${game.index} von ${game.sequence.length} Symbolen`, "correct");

    if (game.index >= game.sequence.length) {
      endSpeedclick(game, question, true);
      return;
    }
  } else {
    playWrong();
    game.remainingMs = Math.max(0, game.remainingMs - SPEEDCLICK_PENALTY_MS);
    setFeedback("Falsches Symbol — 2 Sekunden abgezogen.", "wrong");
    renderSpeedclickProgress(game);

    if (game.remainingMs <= 0) {
      endSpeedclick(game, question, false);
      return;
    }
  }

  renderSpeedclickProgress(game);
}

function endSpeedclick(game, question, success) {
  if (game.finished) {
    return;
  }

  game.finished = true;
  window.clearInterval(game.timerId);
  game.timerId = null;

  for (const tile of game.tiles) {
    tile.disabled = true;
  }

  if (success) {
    playCorrect();
    solveDoor(question);
    return;
  }

  setFeedback("Die Zeit ist abgelaufen. Versuch es noch einmal!", "wrong");
  game.retry.hidden = false;
  game.retry.focus();
}

function stopSpeedclick() {
  if (activeSpeedclick) {
    window.clearInterval(activeSpeedclick.timerId);
    activeSpeedclick = null;
  }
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

  if (question.day === BIG_DAY) {
    showFinale(question);
  } else {
    showReward(question);
  }
}

function showReward(question, title = `Türchen ${question.day} geschafft!`) {
  elements.rewardEmoji.textContent = question.rewardEmoji || "🎁";
  elements.rewardTitle.textContent = title;
  elements.rewardText.textContent = question.reward || "";

  closeOtherDialogs(elements.rewardDialog);
  elements.rewardDialog.showModal();
  elements.rewardClose.focus();
}

const ORNAMENT_COLORS = ["#d8b45a", "#b8323f", "#ece7d8", "#7fae92"];

function showFinale(question) {
  elements.finaleText.textContent = question?.reward || "Alle 24 Türchen sind gelöst.";
  closeOtherDialogs(elements.finaleDialog);
  elements.finaleDialog.showModal();
  playFinale();
  startFinaleAnimation();
  elements.finaleClose.focus();
}

function startFinaleAnimation() {
  elements.finaleScene.classList.remove("is-playing");
  void elements.finaleScene.offsetWidth;
  elements.finaleScene.classList.add("is-playing");
  spawnOrnaments();
  spawnFinaleSnow();
}

function spawnOrnaments() {
  elements.finaleOrnaments.replaceChildren();

  for (let index = 0; index < 22; index += 1) {
    const ornament = document.createElement("span");
    const size = 8 + Math.random() * 9;
    ornament.className = "ornament";
    ornament.style.left = `${Math.random() * 100}%`;
    ornament.style.width = `${size}px`;
    ornament.style.height = `${size}px`;
    ornament.style.backgroundColor = ORNAMENT_COLORS[index % ORNAMENT_COLORS.length];
    ornament.style.animationDelay = `${1 + Math.random() * 4}s`;
    ornament.style.animationDuration = `${2.8 + Math.random() * 2.4}s`;
    elements.finaleOrnaments.appendChild(ornament);
  }
}

function spawnFinaleSnow() {
  elements.finaleSnow.replaceChildren();

  for (let index = 0; index < 40; index += 1) {
    const flake = document.createElement("span");
    flake.className = "finale-flake";
    flake.textContent = "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${0.4 + Math.random() * 0.8}rem`;
    flake.style.animationDelay = `${Math.random() * 6}s`;
    flake.style.animationDuration = `${6 + Math.random() * 6}s`;
    flake.style.opacity = `${0.3 + Math.random() * 0.5}`;
    elements.finaleSnow.appendChild(flake);
  }
}

function wireEvents() {
  elements.taskClose.addEventListener("click", () => elements.taskDialog.close());
  elements.taskDialog.addEventListener("close", stopSpeedclick);
  elements.rewardClose.addEventListener("click", () => elements.rewardDialog.close());

  elements.finaleClose.addEventListener("click", () => elements.finaleDialog.close());
  elements.finaleReplay.addEventListener("click", () => {
    playFinale();
    startFinaleAnimation();
  });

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
    allowedDay = getAllowedDay(new Date(), DATE_LOCK_ENABLED, SIMULATED_TODAY);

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
