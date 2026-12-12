/**
 * Pure helpers for the date-based unlocking logic.
 * `allowedDay` is the highest door number that may be played today (0 = none).
 */
export function getAllowedDay(now, dateLockEnabled, simulatedToday = null) {
  if (!dateLockEnabled) {
    return 24;
  }

  if (simulatedToday !== null) {
    return simulatedToday;
  }

  if (now.getMonth() !== 11) {
    return 0;
  }

  return Math.min(Math.max(now.getDate(), 0), 24);
}

/**
 * The next door is always the smallest unsolved day, as long as it is
 * already allowed by the date. Doors beyond `allowedDay` stay locked.
 */
export function getCurrentDay(sortedDays, solvedDays, allowedDay) {
  const solved = new Set(solvedDays);
  for (const day of sortedDays) {
    if (!solved.has(day)) {
      return day <= allowedDay ? day : null;
    }
  }
  return null;
}
