const STORAGE_KEY = "adventskalender-state-v1";
const STATE_VERSION = 1;

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialState(days) {
  return {
    version: STATE_VERSION,
    order: shuffle(days),
    solved: [],
    muted: false,
  };
}

export function loadState(days) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState(days);
    }

    const parsed = JSON.parse(raw);
    const hasValidShape =
      parsed &&
      parsed.version === STATE_VERSION &&
      Array.isArray(parsed.order) &&
      Array.isArray(parsed.solved) &&
      parsed.order.length === days.length &&
      days.every((day) => parsed.order.includes(day));

    if (!hasValidShape) {
      return createInitialState(days);
    }

    return {
      version: STATE_VERSION,
      order: parsed.order,
      solved: [...new Set(parsed.solved.filter((day) => typeof day === "number" && days.includes(day)))],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createInitialState(days);
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode, quota). The game stays playable.
  }
}

export function resetState(state) {
  return {
    ...state,
    order: shuffle(state.order),
    solved: [],
  };
}
