/**
 * An integration is a server-side fetcher with a typed result and a static
 * fallback. `runIntegration` (./run.ts) wraps it with caching + graceful
 * degradation, so a provider file only has to describe *how to fetch*.
 */
export type Integration<Config, Data> = {
  id: string;
  label: string;
  /** Seconds between refreshes (Next data cache). */
  revalidate: number;
  /** Part of the cache key. Bump it when `Data` changes shape, so entries cached in the old shape are never served. */
  version?: number;
  /** Throw on any failure — the runner turns throws into the fallback. */
  fetch: (config: Config, signal: AbortSignal) => Promise<Data>;
  fallback: Data;
  /** When the fallback snapshot was taken (ISO date) — shown in its label. */
  fallbackAsOf: string;
};

export type IntegrationResult<Data> = {
  id: string;
  label: string;
  status: "live" | "fallback";
  /** ISO timestamp of the fetch (live) or of the snapshot (fallback). */
  updatedAt: string;
  /** Why the fallback was used — shown in the label so it's never silent. */
  reason?: string;
  data: Data;
};

export type DayCount = { date: string; count: number };

export const defineIntegration = <C, D>(i: Integration<C, D>) => i;
