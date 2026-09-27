import type { DayCount } from "./types";

/** Deterministic PRNG so fallback data is identical on every build and render. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A plausible year of daily activity ending on `endIso` (weekday-heavy, with streaks and gaps). */
export function sampleCalendar(endIso: string, seed: number, intensity = 1): DayCount[] {
  const rand = seeded(seed);
  const end = new Date(`${endIso}T00:00:00Z`);
  const days: DayCount[] = [];
  let momentum = 0.5;
  for (let i = 364; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    momentum = Math.min(1, Math.max(0.05, momentum + (rand() - 0.5) * 0.35));
    const active = rand() < momentum * (weekend ? 0.55 : 0.9);
    const count = active ? Math.max(1, Math.round(rand() * 6 * momentum * intensity)) : 0;
    days.push({ date: d.toISOString().slice(0, 10), count });
  }
  return days;
}

/** Local-day key for a UTC timestamp (seconds). */
export const dayKey = (unixSeconds: number) => new Date(unixSeconds * 1000).toISOString().slice(0, 10);

/** Longest run of consecutive non-zero days. */
export function longestStreak(days: readonly DayCount[]) {
  let best = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}
