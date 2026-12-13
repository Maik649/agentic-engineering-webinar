import { fetchStages } from "./api.js";
import {
  playCorrect,
  playFinale,
  playOpen,
  playTick,
  playWrong,
  setMuted,
} from "./audio.js";
import { isBatteryUnlocked } from "./dateLock.js";
import { loadState, resetProgress, saveState, shuffle } from "./storage.js";

const STAR_COUNT = 70;
const REWARD_VISIBLE_MS = 2500;
const SPEEDCLICK_PENALTY_MS = 2000;
const FINALE_DURATION_MS = 15000;
const DATE_LOCK_MESSAGE =
  "Zu früh dran — das Silvester-Feuerwerk startet erst am 31.12./1.1.!";

const elements = {
  battery: document.querySelector("#battery"),
  progress: document.querySelector("#progress"),
  status: document.querySelector("#status-message"),
  batteryNotice: document.querySelector("#battery-notice"),
  liveStatus: document.querySelector("#live-status"),
  muteToggle: document.querySelector("#mute-toggle"),
  resetButton: document.querySelector("#reset-button"),
  taskDialog: document.querySelector("#task-dialog"),
  taskEyebrow: document.querySelector("#task-eyebrow"),
  taskTitle: document.querySelector("#task-title"),
  taskBody: document.querySelector("#task-body"),
  taskFeedback: document.querySelector("#task-feedback"),
  taskClose: document.querySelector("#task-close"),
  resetDialog: document.querySelector("#reset-dialog"),
  resetCancel: document.querySelector("#reset-cancel"),
  resetConfirm: document.querySelector("#reset-confirm"),
  rewardToast: document.querySelector("#reward-toast"),
  rewardEmoji: document.querySelector("#reward-emoji"),
  rewardTitle: document.querySelector("#reward-title"),
  rewardText: document.querySelector("#reward-text"),
  stars: document.querySelector("#stars"),
  endState: document.querySelector("#end-state"),
  endStateText: document.querySelector("#end-state-text"),
  finaleReplayEnd: document.querySelector("#finale-replay-end"),
  newGameButton: document.querySelector("#new-game"),
  finaleDialog: document.querySelector("#finale-dialog"),
  finaleCanvas: document.querySelector("#finale-canvas"),
  finaleText: document.querySelector("#finale-text"),
  finaleReplay: document.querySelector("#finale-replay"),
  finaleClose: document.querySelector("#finale-close"),
};

let stages = [];
let state = null;
let rewardTimer = null;
let batteryUnlocked = true;
let activeSpeedclick = null;
let finaleAnimation = null;

const STATE_LABELS = {
  ignited: "gezündet",
  ready: "bereit zum Zünden",
  locked: "verriegelt",
};

const STATE_ICONS = {
  ignited: "✓",
  ready: "✦",
  locked: "🔒",
};

const SYMBOL_LABELS = {
  "🎆": "Feuerwerk",
  "🥂": "Sektglas",
  "🎉": "Konfetti",
  "🕛": "Mitternacht",
  "🎇": "Wunderkerze",
  "🎊": "Party-Popper",
  "✨": "Funken",
};

const FIREWORK_PALETTES = [
  ["#ffd98a", "#ffb347", "#fff3cf", "#ff7a3d"],
  ["#ff6f91", "#ff9f43", "#ffd166", "#ff4d6d"],
  ["#7ae7ff", "#9b8cff", "#c8f7ff", "#6fe3ff"],
];

const FINALE_BURSTS = [
  { at: 300, x: 0.22, y: 0.34, palette: 0 },
  { at: 650, x: 0.5, y: 0.24, palette: 0 },
  { at: 1000, x: 0.78, y: 0.36, palette: 0 },
  { at: 3000, x: 0.3, y: 0.28, palette: 1 },
  { at: 3350, x: 0.62, y: 0.2, palette: 1 },
  { at: 3700, x: 0.85, y: 0.4, palette: 1 },
  { at: 6000, x: 0.18, y: 0.4, palette: 2 },
  { at: 6350, x: 0.48, y: 0.18, palette: 2 },
  { at: 6700, x: 0.78, y: 0.32, palette: 2 },
  { at: 9500, x: 0.35, y: 0.3, palette: 0 },
  { at: 9850, x: 0.65, y: 0.26, palette: 1 },
  { at: 12000, x: 0.5, y: 0.22, palette: 2, count: 120 },
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function symbolLabel(symbol) {
  return SYMBOL_LABELS[symbol] || symbol;
}

function maxStageNumber() {
  return stages.length ? stages[stages.length - 1].stage : null;
}

function finaleStage() {
  const finaleNumber = maxStageNumber();
  return stages.find((stage) => stage.stage === finaleNumber) || null;
}

function initStars() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < STAR_COUNT; index += 1) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;

    const size = 1 + Math.random() * 2.2;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.animationDuration = `${2.5 + Math.random() * 4}s`;
    star.style.animationDelay = `${-Math.random() * 6}s`;

    if (index % 9 === 0) {
      star.classList.add("star--gold");
    }

    fragment.appendChild(star);
  }

  elements.stars.appendChild(fragment);
}

function nextStageNumber() {
  const next = stages.find((stage) => !state.ignited.includes(stage.stage));
  return next ? next.stage : null;
}

function stageState(stageNumber) {
  if (!batteryUnlocked) {
    return "locked";
  }
  if (state.ignited.includes(stageNumber)) {
    return "ignited";
  }
  if (stageNumber === nextStageNumber()) {
    return "ready";
  }
  return "locked";
}

function updateMuteButton() {
  const label = state.muted ? "Ton einschalten" : "Ton ausschalten";
  elements.muteToggle.textContent = state.muted ? "🔇" : "🔊";
  elements.muteToggle.setAttribute("aria-pressed", String(state.muted));
  elements.muteToggle.setAttribute("aria-label", label);
  elements.muteToggle.title = label;
  setMuted(state.muted);
}

function updateProgress() {
  const total = stages.length;
  const ignited = state.ignited.length;

  elements.progress.textContent = batteryUnlocked
    ? `${ignited} von ${total} Lunten gezündet`
    : "Batterie verriegelt";

  if (!batteryUnlocked) {
    elements.batteryNotice.hidden = false;
    elements.batteryNotice.textContent = DATE_LOCK_MESSAGE;
    elements.status.textContent = DATE_LOCK_MESSAGE;
    return;
  }

  elements.batteryNotice.hidden = true;

  if (ignited === total) {
    elements.status.textContent = "Alle Lunten gezündet — frohes neues Jahr!";
    return;
  }

  if (ignited === 0) {
    elements.status.textContent = "Zünde die erste Lunte, um die Batterie zu starten.";
    return;
  }

  const next = nextStageNumber();
  elements.status.textContent = next !== null ? `Weiter geht es mit Lunte ${next}.` : "";
}

function createStageButton(stage) {
  const status = stageState(stage.stage);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "stage";
  button.dataset.stage = String(stage.stage);
  button.dataset.state = status;

  if (stage.stage === maxStageNumber()) {
    button.classList.add("stage--finale");
  }

  if (status === "locked") {
    button.setAttribute("aria-disabled", "true");
  }
  if (status === "ready") {
    button.setAttribute("aria-current", "step");
  }

  button.setAttribute(
    "aria-label",
    `${stage.fuseLabel}, ${STATE_LABELS[status]}`,
  );
  button.title = stage.fuseLabel;

  const tube = document.createElement("span");
  tube.className = "stage__tube";
  tube.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.className = "stage__label";
  label.textContent = stage.fuseLabel;

  const fuse = document.createElement("span");
  fuse.className = "stage__fuse";
  fuse.setAttribute("aria-hidden", "true");
  const tip = document.createElement("span");
  tip.className = "stage__tip";
  fuse.appendChild(tip);

  const icon = document.createElement("span");
  icon.className = "stage__icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = STATE_ICONS[status];

  button.append(tube, label, fuse, icon);
  button.addEventListener("click", () => handleStageClick(stage, status));

  return button;
}

function renderBattery() {
  elements.battery.replaceChildren();

  for (const stage of stages) {
    elements.battery.appendChild(createStageButton(stage));
  }

  const complete = state.ignited.length === stages.length;
  const showEndState = complete && batteryUnlocked;
  elements.battery.classList.toggle("battery--complete", showEndState);
  elements.endState.hidden = !showEndState;
  if (complete) {
    elements.endStateText.textContent = `Alle ${stages.length} Lunten sind gezündet.`;
  }

  updateProgress();
}

function lockedMessage(stageNumber) {
  if (!batteryUnlocked) {
    return DATE_LOCK_MESSAGE;
  }

  const next = nextStageNumber();

  if (next === null) {
    return "Alle Lunten sind bereits gezündet.";
  }
  if (next === stageNumber) {
    return `Lunte ${stageNumber} ist bereit — zünde sie!`;
  }

  return `Lunte ${stageNumber} ist noch verriegelt. Zünde zuerst Lunte ${next}.`;
}

function handleStageClick(stage, status) {
  if (status === "locked") {
    const message = lockedMessage(stage.stage);
    elements.status.textContent = message;
    showHint(message, batteryUnlocked ? "Noch verriegelt" : "Zu früh dran");
    return;
  }

  if (status === "ignited") {
    if (stage.stage === maxStageNumber()) {
      showFinale(stage);
    } else {
      showReward(stage, `${stage.fuseLabel} ist bereits gezündet`);
      playOpen();
    }
    return;
  }

  openTask(stage);
}

function openTask(stage) {
  elements.taskEyebrow.textContent = stage.fuseLabel;
  elements.taskTitle.textContent = stage.question;
  elements.taskBody.replaceChildren();
  setFeedback("", null);
  stopSpeedclick();

  if (stage.type === "mc") {
    renderMcTask(stage);
  } else if (stage.type === "text") {
    renderTextTask(stage);
  } else if (stage.type === "speedclick") {
    renderSpeedclickTask(stage);
  } else {
    const message = document.createElement("p");
    message.textContent = "Dieser Aufgabentyp wird noch nicht unterstützt.";
    elements.taskBody.appendChild(message);
  }

  elements.taskDialog.classList.remove("is-shaking");
  elements.taskDialog.showModal();
  playOpen();

  const focusTarget =
    elements.taskBody.querySelector('input[name="answer"]') ||
    elements.taskBody.querySelector(".text-answer input") ||
    elements.taskBody.querySelector(".speedclick-tile");

  if (focusTarget) {
    focusTarget.focus();
  }
}

function renderMcTask(stage) {
  const form = document.createElement("form");
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMcAnswer(stage);
  });

  const fieldset = document.createElement("fieldset");
  fieldset.className = "option-list";

  const legend = document.createElement("legend");
  legend.textContent = "Wähle die richtige Antwort:";
  fieldset.appendChild(legend);

  stage.options.forEach((optionText, index) => {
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
  submit.textContent = "Lunte zünden";

  form.append(fieldset, submit);
  elements.taskBody.appendChild(form);
}

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

function renderTextTask(stage) {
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
  submit.textContent = "Lunte zünden";

  form.append(label, submit);

  let wrongAttempts = 0;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const normalized = normalizeAnswer(input.value);
    if (!normalized) {
      setFeedback("Bitte gib eine Antwort ein.", "wrong");
      input.focus();
      return;
    }

    const accepted = (stage.answers || []).map(normalizeAnswer);
    if (accepted.includes(normalized)) {
      playCorrect();
      igniteStage(stage);
      return;
    }

    wrongAttempts += 1;
    playWrong();

    const hint = wrongAttempts >= 2 && stage.hint ? `\nTipp: ${stage.hint}` : "";
    setFeedback(
      `Blindgänger! Das war nicht richtig — versuch's noch mal.${hint}`,
      "wrong",
    );
    shakeTaskDialog();
    input.focus();
  });

  elements.taskBody.appendChild(form);
}

function startSpeedclickTimer(game, stage) {
  if (game.finished || game.untimed || game.timerId) {
    return;
  }

  game.timerId = window.setInterval(() => {
    game.remainingMs = Math.max(0, game.remainingMs - 100);
    renderSpeedclickProgress(game);

    if (game.remainingMs <= 0) {
      endSpeedclick(game, stage, false);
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

function handleSpeedclickTile(game, stage, symbol) {
  if (game.finished) {
    return;
  }

  if (symbol === game.sequence[game.index]) {
    playTick();
    game.index += 1;
    setFeedback(`${game.index} von ${game.sequence.length} Symbolen`, "correct");

    if (game.index >= game.sequence.length) {
      endSpeedclick(game, stage, true);
      return;
    }
  } else {
    playWrong();
    if (!game.untimed) {
      game.remainingMs = Math.max(0, game.remainingMs - SPEEDCLICK_PENALTY_MS);
      setFeedback("Falsches Symbol — 2 Sekunden abgezogen.", "wrong");
      renderSpeedclickProgress(game);

      if (game.remainingMs <= 0) {
        endSpeedclick(game, stage, false);
        return;
      }
    } else {
      setFeedback("Falsches Symbol — versuch's noch mal.", "wrong");
    }
  }

  renderSpeedclickProgress(game);
}

function endSpeedclick(game, stage, success) {
  if (game.finished) {
    return;
  }

  game.finished = true;
  window.clearInterval(game.timerId);
  game.timerId = null;

  for (const tile of game.tiles) {
    tile.disabled = true;
  }
  game.untimedInput.disabled = true;

  if (success) {
    playCorrect();
    igniteStage(stage);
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

function renderSpeedclickTask(stage) {
  stopSpeedclick();
  elements.taskBody.replaceChildren();
  setFeedback("", null);

  const sequence = Array.isArray(stage.sequence) ? stage.sequence : [];
  const timeLimitMs = Math.max(5, Number(stage.timeLimitSeconds) || 20) * 1000;

  const intro = document.createElement("p");
  intro.className = "speedclick-intro";
  intro.textContent = "Klicke die Symbole in der angezeigten Reihenfolge an.";

  const target = document.createElement("p");
  target.className = "speedclick-target";
  target.setAttribute("aria-label", `Reihenfolge: ${sequence.map(symbolLabel).join(", ")}`);

  const targetSymbols = sequence.map((symbol) => {
    const span = document.createElement("span");
    span.className = "speedclick-target-symbol";
    span.textContent = symbol;
    span.setAttribute("aria-hidden", "true");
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

  const untimedLabel = document.createElement("label");
  untimedLabel.className = "speedclick-untimed";
  const untimedInput = document.createElement("input");
  untimedInput.type = "checkbox";
  untimedInput.name = "untimed";
  const untimedText = document.createElement("span");
  untimedText.textContent = "Ohne Zeitlimit spielen";
  untimedLabel.append(untimedInput, untimedText);

  const grid = document.createElement("div");
  grid.className = "speedclick-grid";

  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "ghost-button speedclick-retry";
  retry.textContent = "Nochmal versuchen";
  retry.hidden = true;
  retry.addEventListener("click", () => {
    renderSpeedclickTask(stage);
    elements.taskBody.querySelector(".speedclick-tile")?.focus();
  });

  const game = {
    sequence,
    timeLimitMs,
    remainingMs: timeLimitMs,
    index: 0,
    finished: false,
    untimed: false,
    timerId: null,
    targetSymbols,
    timerContainer: timer,
    timerFill,
    timerText,
    untimedInput,
    tiles: [],
    retry,
  };

  for (const symbol of shuffle(sequence)) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "speedclick-tile";
    tile.textContent = symbol;
    tile.setAttribute("aria-label", symbolLabel(symbol));
    tile.addEventListener("click", () => handleSpeedclickTile(game, stage, symbol));
    game.tiles.push(tile);
    grid.appendChild(tile);
  }

  untimedInput.addEventListener("change", () => {
    if (game.finished) {
      return;
    }

    game.untimed = untimedInput.checked;
    timer.hidden = game.untimed;

    if (game.untimed) {
      window.clearInterval(game.timerId);
      game.timerId = null;
      setFeedback("Ohne Zeitlimit — nimm dir Zeit.", null);
    } else {
      setFeedback("", null);
      startSpeedclickTimer(game, stage);
    }
  });

  elements.taskBody.append(intro, target, timer, untimedLabel, grid, retry);

  activeSpeedclick = game;
  renderSpeedclickProgress(game);
  startSpeedclickTimer(game, stage);
}

function setFeedback(message, tone) {
  elements.taskFeedback.textContent = message;
  if (tone) {
    elements.taskFeedback.dataset.tone = tone;
  } else {
    elements.taskFeedback.removeAttribute("data-tone");
  }
}

function shakeTaskDialog() {
  elements.taskDialog.classList.remove("is-shaking");
  void elements.taskDialog.offsetWidth;
  elements.taskDialog.classList.add("is-shaking");
}

function submitMcAnswer(stage) {
  const selected = elements.taskBody.querySelector('input[name="answer"]:checked');
  if (!selected) {
    setFeedback("Bitte wähle eine Antwort aus.", "wrong");
    return;
  }

  if (Number(selected.value) !== stage.correctIndex) {
    playWrong();
    setFeedback("Blindgänger! Das war nicht richtig — versuch's noch mal.", "wrong");
    shakeTaskDialog();
    return;
  }

  playCorrect();
  igniteStage(stage);
}

function igniteStage(stage) {
  if (!batteryUnlocked) {
    stopSpeedclick();
    elements.taskDialog.close();
    elements.status.textContent = DATE_LOCK_MESSAGE;
    showHint(DATE_LOCK_MESSAGE, "Zu früh dran");
    return;
  }

  if (!state.ignited.includes(stage.stage)) {
    state.ignited.push(stage.stage);
    state.ignited.sort((a, b) => a - b);
    saveState(state);
  }

  stopSpeedclick();
  elements.taskDialog.close();
  renderBattery();
  hideReward();

  if (stage.stage === maxStageNumber()) {
    showFinale(stage);
    return;
  }

  showReward(stage, `${stage.fuseLabel} gezündet!`);

  const next = nextStageNumber();
  if (next !== null && batteryUnlocked) {
    requestAnimationFrame(() => focusStage(next));
  }
}

function showToast({ emoji, title, text, hint = false }) {
  elements.rewardEmoji.textContent = emoji;
  elements.rewardTitle.textContent = title;
  elements.rewardText.textContent = text;
  elements.liveStatus.textContent = `${title} ${text}`.trim();

  elements.rewardToast.classList.toggle("reward-toast--hint", hint);
  elements.rewardToast.classList.add("is-visible");
  window.clearTimeout(rewardTimer);
  rewardTimer = window.setTimeout(hideReward, REWARD_VISIBLE_MS);
}

function showReward(stage, title) {
  showToast({
    emoji: stage.rewardEmoji || "✨",
    title,
    text: stage.reward || "",
  });
}

function showHint(message, title = "Noch verriegelt") {
  showToast({
    emoji: "🔒",
    title,
    text: message,
    hint: true,
  });
}

function hideReward() {
  window.clearTimeout(rewardTimer);
  rewardTimer = null;
  elements.rewardToast.classList.remove("is-visible");
}

function scrollStageIntoView(stageNumber) {
  const button = elements.battery.querySelector(`.stage[data-stage="${stageNumber}"]`);
  if (!button) {
    return;
  }

  button.scrollIntoView({
    block: "nearest",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

function focusStage(stageNumber) {
  const button = elements.battery.querySelector(`.stage[data-stage="${stageNumber}"]`);
  if (!button) {
    return;
  }

  button.focus({ preventScroll: true });
  scrollStageIntoView(stageNumber);
}

function resizeFinaleCanvas(canvas) {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  const context = canvas.getContext("2d");
  if (context) {
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  return { width, height };
}

function spawnBurst(particles, canvas, burst) {
  const palette = FIREWORK_PALETTES[burst.palette] || FIREWORK_PALETTES[0];
  const count = burst.count || 70;
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const originX = burst.x * width;
  const originY = burst.y * height;

  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 70 + Math.random() * 200;
    const life = 1.2 + Math.random() * 1.2;

    particles.push({
      x: originX,
      y: originY,
      px: originX,
      py: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: 1.6 + Math.random() * 2.2,
    });
  }
}

function drawStaticFinale(canvas, context) {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  context.clearRect(0, 0, width, height);
  context.globalCompositeOperation = "lighter";

  const bursts = [
    { x: 0.25, y: 0.32, palette: 0 },
    { x: 0.5, y: 0.22, palette: 1 },
    { x: 0.75, y: 0.34, palette: 2 },
  ];

  bursts.forEach((burst) => {
    const palette = FIREWORK_PALETTES[burst.palette];
    for (let index = 0; index < 48; index += 1) {
      const angle = (index / 48) * Math.PI * 2;
      const radius = 26 + (index % 6) * 13;
      context.globalAlpha = 0.55;
      context.fillStyle = palette[index % palette.length];
      context.beginPath();
      context.arc(
        burst.x * width + Math.cos(angle) * radius,
        burst.y * height + Math.sin(angle) * radius,
        1.8,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  });

  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}

function stopFinale() {
  if (finaleAnimation) {
    finaleAnimation.cancel();
    finaleAnimation = null;
  }

  const canvas = elements.finaleCanvas;
  const context = canvas.getContext("2d");
  if (context) {
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  }
}

function startFinale() {
  stopFinale();

  const canvas = elements.finaleCanvas;
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  resizeFinaleCanvas(canvas);

  if (prefersReducedMotion()) {
    drawStaticFinale(canvas, context);

    const handleStaticResize = () => {
      resizeFinaleCanvas(canvas);
      drawStaticFinale(canvas, context);
    };
    window.addEventListener("resize", handleStaticResize);
    finaleAnimation = {
      cancel: () => window.removeEventListener("resize", handleStaticResize),
    };
    return;
  }

  const start = performance.now();
  const particles = [];
  let last = start;
  let nextBurst = 0;
  let frameId = 0;

  const handleResize = () => {
    resizeFinaleCanvas(canvas);
  };
  window.addEventListener("resize", handleResize);

  const loop = (now) => {
    const elapsed = now - start;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;

    while (nextBurst < FINALE_BURSTS.length && elapsed >= FINALE_BURSTS[nextBurst].at) {
      spawnBurst(particles, canvas, FINALE_BURSTS[nextBurst]);
      nextBurst += 1;
    }

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= delta;

      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }

      particle.px = particle.x;
      particle.py = particle.y;
      particle.vy += 190 * delta;
      particle.vx *= Math.pow(0.5, delta);
      particle.vy *= Math.pow(0.8, delta);
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      const alpha = Math.max(0, particle.life / particle.maxLife);
      context.globalAlpha = alpha;
      context.strokeStyle = particle.color;
      context.lineWidth = particle.size * 0.7;
      context.beginPath();
      context.moveTo(particle.px, particle.py);
      context.lineTo(particle.x, particle.y);
      context.stroke();

      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * 0.55, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";

    if (elapsed < FINALE_DURATION_MS || particles.length > 0) {
      frameId = requestAnimationFrame(loop);
    }
  };

  frameId = requestAnimationFrame(loop);
  finaleAnimation = {
    cancel: () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
    },
  };
}

function showFinale(stage) {
  elements.finaleText.textContent = stage.reward || "Alle Lunten sind gezündet.";

  if (!elements.finaleDialog.open) {
    elements.finaleDialog.showModal();
  }

  hideReward();
  playFinale();
  startFinale();
  elements.finaleClose.focus();
}

function wireEvents() {
  elements.taskClose.addEventListener("click", () => elements.taskDialog.close());
  elements.taskDialog.addEventListener("close", () => {
    setFeedback("", null);
    stopSpeedclick();
  });
  elements.rewardToast.addEventListener("click", hideReward);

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

  const openResetDialog = () => elements.resetDialog.showModal();
  elements.resetButton.addEventListener("click", openResetDialog);
  elements.newGameButton.addEventListener("click", openResetDialog);
  elements.resetCancel.addEventListener("click", () => elements.resetDialog.close());

  elements.resetConfirm.addEventListener("click", () => {
    if (!state) {
      elements.resetDialog.close();
      elements.status.textContent = "Die Batterie ist noch nicht geladen.";
      return;
    }

    state = resetProgress(state);
    saveState(state);
    hideReward();
    elements.resetDialog.close();
    renderBattery();

    if (batteryUnlocked) {
      elements.status.textContent = "Fortschritt zurückgesetzt — Lunte 1 ist bereit.";
      requestAnimationFrame(() => focusStage(1));
    }
  });

  elements.finaleClose.addEventListener("click", () => elements.finaleDialog.close());
  elements.finaleDialog.addEventListener("close", () => {
    stopFinale();

    if (state && state.ignited.length === stages.length) {
      requestAnimationFrame(() => {
        elements.finaleReplayEnd.focus({ preventScroll: true });
        elements.endState.scrollIntoView({
          block: "nearest",
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      });
    }
  });

  const replayFinale = () => {
    const stage = finaleStage();
    if (!stage) {
      return;
    }
    playFinale();
    startFinale();
  };
  elements.finaleReplay.addEventListener("click", replayFinale);
  elements.finaleReplayEnd.addEventListener("click", () => {
    const stage = finaleStage();
    if (stage) {
      showFinale(stage);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !state) {
      return;
    }

    const unlocked = isBatteryUnlocked();
    if (unlocked !== batteryUnlocked) {
      batteryUnlocked = unlocked;
      renderBattery();
    }
  });
}

function isValidStage(stage) {
  const hasCommonFields =
    stage &&
    Number.isInteger(stage.stage) &&
    stage.stage > 0 &&
    typeof stage.question === "string" &&
    stage.question.length > 0 &&
    typeof stage.type === "string";

  if (!hasCommonFields) {
    return false;
  }

  if (stage.type === "mc") {
    return (
      Array.isArray(stage.options) &&
      stage.options.length > 1 &&
      Number.isInteger(stage.correctIndex) &&
      stage.correctIndex >= 0 &&
      stage.correctIndex < stage.options.length
    );
  }

  if (stage.type === "text") {
    return Array.isArray(stage.answers) && stage.answers.length > 0;
  }

  if (stage.type === "speedclick") {
    return Array.isArray(stage.sequence) && stage.sequence.length > 1;
  }

  return false;
}

async function boot() {
  initStars();
  wireEvents();

  try {
    stages = await fetchStages();

    if (!stages.every(isValidStage)) {
      throw new Error("Die Stufendaten sind unvollständig.");
    }

    stages.sort((a, b) => a.stage - b.stage);
    batteryUnlocked = isBatteryUnlocked();

    state = loadState(stages.map((stage) => stage.stage));
    saveState(state);
    updateMuteButton();
    renderBattery();

    const next = nextStageNumber();
    if (next !== null && batteryUnlocked) {
      requestAnimationFrame(() => scrollStageIntoView(next));
    }
  } catch (error) {
    elements.progress.textContent = "Batterie nicht verfügbar";
    elements.status.textContent = `${error.message} Starte das Spiel über "npm run sylvester".`;
    elements.liveStatus.textContent = error.message;
    elements.muteToggle.disabled = true;
    elements.resetButton.disabled = true;
    elements.battery.setAttribute("aria-label", "Batterie konnte nicht geladen werden");
  }
}

boot();
