"use client";

import { m } from "framer-motion";
import { easeOutExpo } from "@/lib/motion";

export type Segment = { label: string; value: number; color: string; detail?: string };

/**
 * Part-to-whole as one stacked bar (preferred over a donut: lengths compare
 * better than angles). 2px surface gaps between segments, grows in on scroll,
 * legend doubles as direct labels so identity is never colour-alone.
 */
const formatters = {
  count: (v: number) => v.toLocaleString("en-US"),
  percent: (v: number) => `${Math.round(v * 100)}%`,
};

export function SegmentedBar({ segments, label, unit = "count" }: { segments: readonly Segment[]; label: string; unit?: keyof typeof formatters }) {
  const format = formatters[unit];
  const total = segments.reduce((n, s) => n + s.value, 0) || 1;
  return (
    <div>
      <div role="img" aria-label={`${label}: ${segments.map((s) => `${s.label} ${format(s.value)}`).join(", ")}`} className="flex h-3 w-full gap-[2px]">
        {segments.map((s, i) => (
          <m.span
            key={s.label}
            title={`${s.label}: ${format(s.value)}${s.detail ? ` · ${s.detail}` : ""}`}
            className="h-full origin-left first:rounded-l-[4px] last:rounded-r-[4px]"
            style={{ width: `${(s.value / total) * 100}%`, background: s.color }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: easeOutExpo, delay: i * 0.06 }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-hidden="true">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5 text-xs text-fg-muted">
            <span className="size-2 rounded-[2px]" style={{ background: s.color }} />
            <span className="text-fg">{s.label}</span>
            <span className="font-mono">{format(s.value)}</span>
            {s.detail && (
              <>
                <span className="text-fg-subtle" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-fg-subtle">{s.detail}</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
