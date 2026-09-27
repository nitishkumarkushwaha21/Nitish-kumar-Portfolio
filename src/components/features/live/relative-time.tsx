"use client";

import { useSyncExternalStore } from "react";

// One shared minute-tick for every relative timestamp on the page.
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(cb: () => void) {
  listeners.add(cb);
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((l) => l());
  }, 30_000);
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const abs = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

function relative(iso: string, at: number) {
  const s = Math.round((new Date(iso).getTime() - at) / 1000);
  const a = Math.abs(s);
  if (a < 45) return "just now";
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
  return rtf.format(Math.round(s / 86400), "day");
}

/** "updated 12 minutes ago" — the server renders an absolute UTC time; the client swaps in relative after hydration. */
export function RelativeTime({ iso }: { iso: string }) {
  const at = useSyncExternalStore(subscribe, () => now, () => null);
  return (
    <time dateTime={iso} title={abs.format(new Date(iso)) + " UTC"}>
      {at === null ? `${abs.format(new Date(iso))} UTC` : relative(iso, at)}
    </time>
  );
}
