const params = new URLSearchParams(window.location.search);

function readBooleanParam(name, fallback) {
  if (!params.has(name)) {
    return fallback;
  }
  return params.get(name) === "1";
}

/**
 * Datums-Freischaltung: true = Türchen D öffnet am D. Dezember (Standard).
 * Mit ?dateLock=0 lässt sich der Kalender frei durchspielen.
 * Mit ?today=8 lässt sich ein Tag simulieren.
 */
export const DATE_LOCK_ENABLED = readBooleanParam("dateLock", true);

const simulatedToday = Number(params.get("today"));
export const SIMULATED_TODAY =
  Number.isInteger(simulatedToday) && simulatedToday >= 1 && simulatedToday <= 24
    ? simulatedToday
    : null;
