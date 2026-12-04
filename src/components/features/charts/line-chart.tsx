"use client";

import { m } from "framer-motion";
import { useId, useMemo, useState } from "react";
import { easeOutExpo } from "@/lib/motion";
import { ChartTooltip, useChartTooltip } from "./tooltip";

type Point = { date: string; value: number; label: string };

const W = 560;
const H = 180;
const PAD = { top: 16, right: 44, bottom: 22, left: 8 };
const nf = new Intl.NumberFormat("en-US");
const df = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });

/** Single-series line (rating over time): draws on scroll-in, crosshair + tooltip on hover, table for screen readers. */
export function LineChart({ points, label, valueLabel }: { points: readonly Point[]; label: string; valueLabel: string }) {
  const id = useId().replace(/:/g, "");
  const { containerRef, tip, show, hide } = useChartTooltip();
  const [hover, setHover] = useState<number | null>(null);

  const geo = useMemo(() => {
    const vals = points.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max(20, (max - min) * 0.12);
    const lo = Math.floor((min - pad) / 50) * 50;
    const hi = Math.ceil((max + pad) / 50) * 50;
    const x = (i: number) => PAD.left + (i / Math.max(1, points.length - 1)) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * (H - PAD.top - PAD.bottom);
    const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ");
    const area = `${line} L${x(points.length - 1)} ${H - PAD.bottom} L${x(0)} ${H - PAD.bottom} Z`;
    const ticks = [lo, Math.round((lo + hi) / 2 / 50) * 50, hi];
    const peak = vals.indexOf(max);
    return { x, y, line, area, ticks, peak, max };
  }, [points]);

  if (points.length < 2) return <p className="text-sm text-fg-muted">Not enough contest history to chart yet.</p>;
  const last = points.length - 1;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.max(0, Math.min(last, Math.round(((px - PAD.left) / (W - PAD.left - PAD.right)) * last)));
    const p = points[i]!;
    setHover(i);
    const sx = box.left + (geo.x(i) / W) * box.width;
    const sy = box.top + (geo.y(p.value) / H) * box.height;
    show(
      sx,
      sy,
      <>
        <span className="text-fg">{nf.format(p.value)}</span>
        <span className="text-fg-muted"> · {p.label}</span>
      </>,
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="block w-full shrink-0 touch-pan-y"
        style={{ aspectRatio: `${W} / ${H}` }}
        role="img"
        aria-label={label}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setHover(null);
          hide();
        }}
      >
        <defs>
          <linearGradient id={`${id}-a`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.2" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {geo.ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={geo.y(t)} y2={geo.y(t)} className="stroke-border" strokeDasharray="2 4" />
            <text x={W - PAD.right + 8} y={geo.y(t) + 3.5} className="fill-fg-subtle font-mono text-[10px]">
              {nf.format(t)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 4} className="fill-fg-subtle font-mono text-[10px]">
          {df.format(new Date(`${points[0]!.date}T00:00:00Z`))}
        </text>
        <text x={W - PAD.right} y={H - 4} textAnchor="end" className="fill-fg-subtle font-mono text-[10px]">
          {df.format(new Date(`${points[last]!.date}T00:00:00Z`))}
        </text>
        <m.path d={geo.area} fill={`url(#${id}-a)`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.4 }} />
        <m.path
          d={geo.line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: easeOutExpo }}
        />
        {/* Peak: a direct label, the one number worth calling out. */}
        <g>
          <circle cx={geo.x(geo.peak)} cy={geo.y(geo.max)} r={4} className="fill-bg" stroke="var(--accent)" strokeWidth={2} />
          <text
            x={geo.x(geo.peak)}
            y={geo.y(geo.max) - 9}
            textAnchor={geo.peak > points.length * 0.8 ? "end" : geo.peak < points.length * 0.2 ? "start" : "middle"}
            className="fill-fg font-mono text-[10px]"
          >
            peak {nf.format(geo.max)}
          </text>
        </g>
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={geo.x(hover)} x2={geo.x(hover)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-border-strong" />
            <circle cx={geo.x(hover)} cy={geo.y(points[hover]!.value)} r={4.5} fill="var(--accent)" className="stroke-bg" strokeWidth={2} />
          </g>
        )}
      </svg>
      <ChartTooltip tip={tip} />
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Event</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={`${p.date}-${p.label}`}>
              <td>{p.date}</td>
              <td>{p.label}</td>
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
