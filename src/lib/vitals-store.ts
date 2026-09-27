/**
 * Session store for Core Web Vitals reported by useReportWebVitals.
 * Kept in sessionStorage so metrics from the page you landed on are still
 * there after you navigate to /stats.
 */
export type VitalName = "LCP" | "INP" | "CLS" | "FCP" | "TTFB" | "FID";
export type VitalRecord = {
  name: VitalName;
  value: number;
  rating: "good" | "needs-improvement" | "poor";
  route: string;
  navigationType: string;
  at: number;
};

const KEY = "web-vitals";
const EVENT = "web-vitals:update";
let cache: VitalRecord[] | null = null;

function read(): VitalRecord[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as VitalRecord[];
  } catch {
    cache = [];
  }
  return cache;
}

export function recordVital(v: VitalRecord) {
  // One record per metric per route (later reports supersede earlier ones, e.g. CLS growing).
  const next = [...read().filter((r) => !(r.name === v.name && r.route === v.route)), v].slice(-60);
  cache = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — keep in memory */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const getVitals = () => read();
export const getServerVitals = (): VitalRecord[] => [];
export function subscribeVitals(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
