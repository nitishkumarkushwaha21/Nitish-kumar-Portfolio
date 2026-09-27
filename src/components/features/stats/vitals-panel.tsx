"use client";

import { useSyncExternalStore } from "react";
import { getServerVitals, getVitals, subscribeVitals, type VitalName, type VitalRecord } from "@/lib/vitals-store";
import { cn } from "@/lib/utils";

const SPEC: { name: VitalName; label: string; good: string; format: (v: number) => string; finalizes: string }[] = [
  { name: "LCP", label: "Largest Contentful Paint", good: "≤ 2.5 s", format: (v) => `${(v / 1000).toFixed(2)} s`, finalizes: "after your first click or key press" },
  { name: "INP", label: "Interaction to Next Paint", good: "≤ 200 ms", format: (v) => `${Math.round(v)} ms`, finalizes: "after you interact with the page" },
  { name: "CLS", label: "Cumulative Layout Shift", good: "≤ 0.1", format: (v) => v.toFixed(3), finalizes: "when the tab is hidden or closed" },
  { name: "FCP", label: "First Contentful Paint", good: "≤ 1.8 s", format: (v) => `${(v / 1000).toFixed(2)} s`, finalizes: "on first paint" },
  { name: "TTFB", label: "Time to First Byte", good: "≤ 0.8 s", format: (v) => `${Math.round(v)} ms`, finalizes: "on load" },
];

const tone = {
  good: "bg-ok-soft text-ok",
  "needs-improvement": "bg-surface-2 text-warn",
  poor: "bg-err-soft text-err",
} as const;
const toneLabel = { good: "good", "needs-improvement": "needs work", poor: "poor" } as const;

export function VitalsPanel() {
  const vitals = useSyncExternalStore(subscribeVitals, getVitals, getServerVitals);
  const latest = (name: VitalName): VitalRecord | undefined =>
    [...vitals].reverse().find((v) => v.name === name);
  const routes = [...new Set(vitals.map((v) => v.route))];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
        {SPEC.map((s) => {
          const v = latest(s.name);
          return (
            <div key={s.name} className="flex flex-col gap-2 bg-surface p-5">
              <p className="font-mono text-[11px] tracking-wide text-fg-muted uppercase">
                <abbr title={s.label} className="no-underline">{s.name}</abbr>
              </p>
              <p className="font-mono text-2xl font-medium">{v ? s.format(v.value) : <span className="text-fg-subtle">—</span>}</p>
              {v ? (
                <p className={cn("w-fit rounded-full px-2 py-0.5 font-mono text-[10px]", tone[v.rating])}>
                  {toneLabel[v.rating]} · {v.route}
                </p>
              ) : (
                <p className="text-xs text-fg-subtle">pending — reported {s.finalizes}</p>
              )}
              <p className="mt-auto font-mono text-[10px] text-fg-subtle">good {s.good}</p>
            </div>
          );
        })}
      </div>

      {/* Always rendered (with a placeholder row) so hydration doesn't shift the page. */}
      <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Web vitals recorded this session, by route</caption>
            <thead className="bg-surface font-mono text-[11px] text-fg-muted">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-normal">route</th>
                {SPEC.map((s) => (
                  <th key={s.name} scope="col" className="px-4 py-2.5 text-right font-normal">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {routes.length === 0 && (
                <tr className="border-t border-border">
                  <td colSpan={SPEC.length + 1} className="px-4 py-2.5 text-fg-subtle">
                    waiting for the first report…
                  </td>
                </tr>
              )}
              {routes.map((route) => (
                <tr key={route} className="border-t border-border">
                  <th scope="row" className="px-4 py-2.5 font-normal text-fg">
                    {route}
                  </th>
                  {SPEC.map((s) => {
                    const v = vitals.find((x) => x.route === route && x.name === s.name);
                    return (
                      <td key={s.name} className={cn("px-4 py-2.5 text-right", v ? (v.rating === "good" ? "text-ok" : v.rating === "poor" ? "text-err" : "text-warn") : "text-fg-subtle")}>
                        {v ? s.format(v.value) : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
      </div>
      <p className="text-xs text-fg-muted">
        Measured in your browser for this visit only (only the page you first landed on is a full page load; later navigations are client-side). Nothing is sent anywhere.
      </p>
    </div>
  );
}
