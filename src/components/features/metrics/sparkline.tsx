"use client";

import { m } from "framer-motion";
import { useId, useMemo } from "react";
import { easeOutExpo } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = { data: readonly number[]; label: string; className?: string; tone?: "accent" | "ok" };

const W = 160;
const H = 40;
const PAD = 3;

/** A sparkline from a plain number[]. Draws itself (pathLength) the first time it scrolls into view. */
export function Sparkline({ data, label, className, tone = "accent" }: Props) {
  const id = useId().replace(/:/g, "");
  const { line, area, last } = useMemo(() => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pts = data.map((v, i) => ({
      x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
      y: PAD + (1 - (v - min) / span) * (H - PAD * 2),
    }));
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    return { line, area: `${line} L${W - PAD} ${H} L${PAD} ${H} Z`, last: pts[pts.length - 1]! };
  }, [data]);
  const color = tone === "ok" ? "var(--ok)" : "var(--accent)";

  // The end dot is HTML, positioned in %, so it stays round when the SVG stretches.
  return (
    <div className={cn("relative h-10 w-full", className)}>
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full overflow-visible" role="img" aria-label={label} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <m.path
        d={area}
        fill={`url(#${id}-fill)`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.25 }}
      />
      <m.path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
      />

    </svg>
      <m.span
        aria-hidden="true"
        className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: `${(last.x / W) * 100}%`, top: `${(last.y / H) * 100}%`, background: color }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
      />
    </div>
  );
}
