/*
 * Christmas and New Year seasonal layer — date rules only (no React, no DOM).
 *
 * The season follows the Colombo calendar (UTC+5:30, no daylight saving):
 *   1 Dec – 26 Dec  → "christmas"
 *   27 Dec – 7 Jan  → "newyear"
 * Outside those dates the site shows no seasonal decoration at all, so nothing
 * needs to be removed by hand in January.
 */
export type FestivePhase = "christmas" | "newyear";

const COLOMBO_OFFSET_MINUTES = 330;

/** Delay until the next date change, even when the browser uses another zone. */
export function untilColomboMidnight(now: number): number {
  const day = 86_400_000;
  return day - (now + COLOMBO_OFFSET_MINUTES * 60_000) % day;
}

function colomboDate(now: Date) {
  const local = new Date(now.getTime() + COLOMBO_OFFSET_MINUTES * 60_000);
  return { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() };
}

export function festivePhase(now: Date): FestivePhase | null {
  const { month, day } = colomboDate(now);
  if (month === 12) return day <= 26 ? "christmas" : "newyear";
  if (month === 1 && day <= 7) return "newyear";
  return null;
}

/** The year being welcomed: next year during December, the current year in January. */
export function festiveNewYear(now: Date): number {
  const { year, month } = colomboDate(now);
  return month === 12 ? year + 1 : year;
}

export function festiveGreeting(phase: FestivePhase, newYear: number): string {
  return phase === "christmas"
    ? `Merry Christmas & a Happy New Year ${newYear}`
    : `Happy New Year ${newYear}`;
}
