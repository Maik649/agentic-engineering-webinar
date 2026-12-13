import { fetchStages } from "./api.js";
import { playCorrect, playOpen, playWrong, setMuted } from "./audio.js";
import { loadState, resetProgress, saveState } from "./storage.js";

const STAR_COUNT = 70;
const REWARD_VISIBLE_MS = 2500;

const elements = {
  battery: document.querySelector("#battery"),
  progress: document.querySelector("#progress"),
  status: document.querySelector("#status-message"),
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
};

let stages = [];
let state = null;
let rewardTimer = null;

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

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  elements.progress.textContent = `${ignited} von ${total} Lunten gezündet`;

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

  if (stage.stage === stages[stages.length - 1].stage) {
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

  elements.battery.classList.toggle(
    "battery--complete",
    state.ignited.length === stages.length,
  );
  updateProgress();
}

function lockedMessage(stageNumber) {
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
    showHint(message);
    return;
  }

  if (status === "ignited") {
    showReward(stage, `${stage.fuseLabel} ist bereits gezündet`);
    playOpen();
    return;
  }

  openTask(stage);
}

function openTask(stage) {
  elements.taskEyebrow.textContent = stage.fuseLabel;
  elements.taskTitle.textContent = stage.question;
  elements.taskBody.replaceChildren();
  setFeedback("", null);

  if (stage.type === "mc") {
    renderMcTask(stage);
  } else {
    const message = document.createElement("p");
    message.textContent = "Dieser Aufgabentyp wird noch nicht unterstützt.";
    elements.taskBody.appendChild(message);
  }

  elements.taskDialog.classList.remove("is-shaking");
  elements.taskDialog.showModal();
  playOpen();

  const firstInput = elements.taskBody.querySelector("input");
  if (firstInput) {
    firstInput.focus();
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
  if (!state.ignited.includes(stage.stage)) {
    state.ignited.push(stage.stage);
    state.ignited.sort((a, b) => a - b);
    saveState(state);
  }

  elements.taskDialog.close();
  renderBattery();
  showReward(stage, `${stage.fuseLabel} gezündet!`);

  const next = nextStageNumber();
  requestAnimationFrame(() => focusStage(next ?? stage.stage));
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

function showHint(message) {
  showToast({
    emoji: "🔒",
    title: "Noch verriegelt",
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

function wireEvents() {
  elements.taskClose.addEventListener("click", () => elements.taskDialog.close());
  elements.taskDialog.addEventListener("close", () => setFeedback("", null));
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

  elements.resetButton.addEventListener("click", () => {
    elements.resetDialog.showModal();
  });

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
    elements.status.textContent = "Fortschritt zurückgesetzt — Lunte 1 ist bereit.";
    requestAnimationFrame(() => focusStage(1));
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

  // Other task types are validated by their own renderers in later epics.
  return true;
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

    state = loadState(stages.map((stage) => stage.stage));
    saveState(state);
    updateMuteButton();
    renderBattery();

    const next = nextStageNumber();
    if (next !== null) {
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
