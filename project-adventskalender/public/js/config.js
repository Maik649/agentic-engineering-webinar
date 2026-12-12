const params = new URLSearchParams(window.location.search);

function readBooleanParam(name, fallback) {
  if (!params.has(name)) {
    return fallback;
  }
  return params.get(name) === "1";
}

/**
 * Datums-Freischaltung: false = rein sequenziell (Workshop-Demo),
 * true = Türchen D ab dem D. Dezember. Ohne Code-Änderung umschaltbar
 * über ?dateLock=1. Mit ?today=8 lässt sich ein Tag simulieren.
 */
export const DATE_LOCK_ENABLED = readBooleanParam("dateLock", false);

const simulatedToday = Number(params.get("today"));
export const SIMULATED_TODAY =
  Number.isInteger(simulatedToday) && simulatedToday >= 1 && simulatedToday <= 24
    ? simulatedToday
    : null;
