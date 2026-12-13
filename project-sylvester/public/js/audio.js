let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
}

function getContext() {
  if (muted) {
    return null;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {
      // Autoplay policy may block audio; the game stays playable without sound.
    });
  }

  return audioContext;
}

function playNote(context, { frequency, delay, duration, peak, type }) {
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playSequence(notes) {
  const context = getContext();
  if (!context) {
    return;
  }

  for (const note of notes) {
    playNote(context, {
      type: "sine",
      peak: 0.05,
      ...note,
    });
  }
}

export function playOpen() {
  playSequence([
    { frequency: 523.25, delay: 0, duration: 0.18 },
    { frequency: 783.99, delay: 0.07, duration: 0.22, peak: 0.045 },
  ]);
}

export function playCorrect() {
  playSequence([
    { frequency: 659.25, delay: 0, duration: 0.24 },
    { frequency: 880, delay: 0.08, duration: 0.26 },
    { frequency: 1046.5, delay: 0.17, duration: 0.3 },
    { frequency: 1318.51, delay: 0.28, duration: 0.45, peak: 0.06 },
  ]);
}

export function playWrong() {
  const context = getContext();
  if (!context) {
    return;
  }

  playNote(context, {
    frequency: 220,
    delay: 0,
    duration: 0.2,
    peak: 0.035,
    type: "triangle",
  });
  playNote(context, {
    frequency: 174.61,
    delay: 0.1,
    duration: 0.28,
    peak: 0.03,
    type: "triangle",
  });
}

export function playTick() {
  playSequence([
    { frequency: 1046.5, delay: 0, duration: 0.06, peak: 0.025, type: "triangle" },
  ]);
}

export function playFinale() {
  playSequence([
    { frequency: 523.25, delay: 0, duration: 0.4 },
    { frequency: 659.25, delay: 0.12, duration: 0.4 },
    { frequency: 783.99, delay: 0.24, duration: 0.45 },
    { frequency: 1046.5, delay: 0.4, duration: 0.55 },
    { frequency: 1318.51, delay: 0.62, duration: 0.6, peak: 0.055 },
    { frequency: 1567.98, delay: 0.86, duration: 0.7, peak: 0.05 },
    { frequency: 1046.5, delay: 1.2, duration: 0.9, peak: 0.045 },
  ]);

  const context = getContext();
  if (!context) {
    return;
  }

  playNote(context, {
    frequency: 110,
    delay: 0,
    duration: 1.1,
    peak: 0.04,
    type: "sine",
  });
  playNote(context, {
    frequency: 55,
    delay: 0.02,
    duration: 1.3,
    peak: 0.05,
    type: "sine",
  });
}
