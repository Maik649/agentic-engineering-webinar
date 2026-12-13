const STORAGE_KEY = "silvester-state-v1";
const STATE_VERSION = 1;

export function shuffle(list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }
  return copy;
}

export function createInitialState() {
  return {
    version: STATE_VERSION,
    ignited: [],
    muted: false,
  };
}

function normalizeIgnited(raw, stageNumbers) {
  const validNumbers = new Set(stageNumbers);
  const sorted = [...new Set(raw.filter((stage) => Number.isInteger(stage) && validNumbers.has(stage)))].sort(
    (a, b) => a - b,
  );

  // Only a contiguous prefix counts: a corrupted state with gaps must not unlock later stages.
  const orderedStageNumbers = [...stageNumbers].sort((a, b) => a - b);
  const contiguous = [];
  for (const stageNumber of orderedStageNumbers) {
    if (!sorted.includes(stageNumber)) {
      break;
    }
    contiguous.push(stageNumber);
  }

  return contiguous;
}

export function loadState(stageNumbers) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw);
    const hasValidShape =
      parsed &&
      parsed.version === STATE_VERSION &&
      Array.isArray(parsed.ignited);

    if (!hasValidShape) {
      return createInitialState();
    }

    return {
      version: STATE_VERSION,
      ignited: normalizeIgnited(parsed.ignited, stageNumbers),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode, quota). The game stays playable.
  }
}

export function resetProgress(state) {
  return {
    ...state,
    ignited: [],
  };
}
