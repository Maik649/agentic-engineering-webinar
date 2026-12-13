import { COUNTDOWN_ENABLED, SIMULATED_DATE } from "./config.js";

export function isSilvesterSeason(date) {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day === 31) || (month === 0 && day === 1);
}

export function isBatteryUnlocked() {
  if (!COUNTDOWN_ENABLED) {
    return true;
  }
  return isSilvesterSeason(SIMULATED_DATE ?? new Date());
}
