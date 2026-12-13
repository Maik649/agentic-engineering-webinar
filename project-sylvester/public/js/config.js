const params = new URLSearchParams(window.location.search);

function readBooleanParam(name, fallback) {
  if (!params.has(name)) {
    return fallback;
  }
  return params.get(name) === "1";
}

/**
 * Datums-Freischaltung: false = frei spielbar (Workshop-Standard).
 * Mit ?countdown=1 gilt der echte Silvester-Betrieb (31.12. und 1.1.).
 */
export const COUNTDOWN_ENABLED = readBooleanParam("countdown", false);

const todayParam = params.get("today");
export const SIMULATED_DATE =
  todayParam && /^\d{4}-\d{2}-\d{2}$/.test(todayParam)
    ? new Date(`${todayParam}T12:00:00`)
    : null;
