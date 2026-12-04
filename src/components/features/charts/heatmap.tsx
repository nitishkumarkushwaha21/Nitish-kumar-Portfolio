"use client";

import { useInView } from "framer-motion";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { DayCount } from "@/lib/integrations/types";
import { cn } from "@/lib/utils";
import { ChartTooltip, useChartTooltip } from "./tooltip";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 26;
const TOP = 16;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Quantile thresholds over non-zero days → 4 levels of one hue (sequential), level 0 = none. */
function levels(days: readonly DayCount[]) {
  const nz = days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p: number) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 1;
  const t = [q(0.25), q(0.5), q(0.75)];
  return (c: number) => (c <= 0 ? 0 : c <= t[0]! ? 1 : c <= t[1]! ? 2 : c <= t[2]! ? 3 : 4);
}

export function Heatmap({ days, unit, label }: { days: readonly DayCount[]; unit: [string, string]; label: string }) {
  const { containerRef, tip, show, hide } = useChartTooltip();
  const scroller = useRef<HTMLDivElement>(null);
  const inView = useInView(scroller, { once: true, amount: 0.3 });

  const { cells, weeks, months } = useMemo(() => {
    const level = levels(days);
    const first = new Date(`${days[0]?.date ?? "2026-01-01"}T00:00:00Z`);
    const offset = first.getUTCDay(); // align columns to Sunday-start weeks
    const cells = days.map((d, i) => {
      const idx = i + offset;
      return { ...d, col: Math.floor(idx / 7), row: idx % 7, level: level(d.count) };
    });
    const weeks = Math.ceil((days.length + offset) / 7);
    const months: { col: number; label: string }[] = [];
    let last = -1;
    for (const c of cells) {
      const m = Number(c.date.slice(5, 7)) - 1;
      if (m !== last && c.row === 0) {
        if (!months.length || c.col - months[months.length - 1]!.col >= 3) months.push({ col: c.col, label: MONTHS[m]! });
        last = m;
      }
    }
    return { cells, weeks, months };
  }, [days]);

  // After layout, open on the latest weeks. A mount effect can run before the SVG has a width.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks]);

  const width = LEFT + weeks * STEP;
  const height = TOP + 7 * STEP;

  return (
    <div ref={containerRef} className="relative">
      <div ref={scroller} className="overflow-x-auto pb-1">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={label}
          className="block"
          onPointerLeave={hide}
        >
          {months.map((m) => (
            <text key={`${m.col}-${m.label}`} x={LEFT + m.col * STEP} y={10} className="fill-fg-subtle font-mono text-[10px]">
              {m.label}
            </text>
          ))}
          {[1, 3, 5].map((r) => (
            <text key={r} x={0} y={TOP + r * STEP + 9} className="fill-fg-subtle font-mono text-[9px]">
              {["", "Mon", "", "Wed", "", "Fri", ""][r]}
            </text>
          ))}
          {cells.map((c) => (
            <rect
              key={c.date}
              x={LEFT + c.col * STEP}
              y={TOP + c.row * STEP}
              width={CELL}
              height={CELL}
              rx={2.5}
              style={{
                fill: `var(--heat-${c.level})`,
                opacity: inView ? 1 : 0,
                transition: "opacity 260ms ease-out",
                transitionDelay: `${Math.round(c.col * 7)}ms`,
              }}
              className={cn("motion-reduce:!opacity-100", c.level > 0 && "hover:stroke-fg")}
              onPointerEnter={(e) =>
                show(
                  e.clientX,
                  e.clientY,
                  <>
                    <span className="text-fg">
                      {c.count} {c.count === 1 ? unit[0] : unit[1]}
                    </span>
                    <span className="text-fg-muted"> · {dateFmt.format(new Date(`${c.date}T00:00:00Z`))}</span>
                  </>,
                )
              }
            />
          ))}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 font-mono text-[10px] text-fg-subtle" aria-hidden="true">
        less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="size-2.5 rounded-[2px]" style={{ background: `var(--heat-${l})` }} />
        ))}
        more
      </div>
      <ChartTooltip tip={tip} width={width} />
    </div>
  );
}
