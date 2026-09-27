import type { Metric } from "@/content/schema";

type Formattable = Pick<Metric, "prefix" | "suffix" | "decimals" | "locale" | "compact">;

const cache = new Map<string, Intl.NumberFormat>();

function formatter(m: Formattable): Intl.NumberFormat {
  const key = `${m.locale ?? "en-US"}|${m.decimals ?? 0}|${m.compact ? 1 : 0}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(m.locale ?? "en-US", {
      notation: m.compact ? "compact" : "standard",
      minimumFractionDigits: m.compact ? 0 : (m.decimals ?? 0),
      maximumFractionDigits: m.compact ? 1 : (m.decimals ?? 0),
    });
    cache.set(key, f);
  }
  return f;
}

/** The one place numbers become strings, so SSR, count-up frames and the final frame agree. */
export function formatMetric(m: Formattable, value: number): string {
  return `${m.prefix ?? ""}${formatter(m).format(value)}${m.suffix ?? ""}`;
}
