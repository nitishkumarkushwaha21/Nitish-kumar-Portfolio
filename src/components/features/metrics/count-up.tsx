"use client";

import { animate, useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import type { Metric } from "@/content/schema";
import { formatMetric } from "@/lib/format";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { easeOutExpo } from "@/lib/motion";

type Props = { metric: Pick<Metric, "value" | "prefix" | "suffix" | "decimals" | "locale" | "compact">; className?: string };

/**
 * Counts from 0 to the value once scrolled into view, then writes the exact
 * final string — so it never ends on 127,998.6 when the answer is 128,400.
 *
 * - SSR/no-JS/reduced-motion: the final value, as plain text.
 * - Frames are written to textContent directly (no React render per frame).
 * - An invisible copy of the final value reserves the width: zero layout shift.
 * - Screen readers get only the final value, never the ticking.
 */
export function CountUp({ metric, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduced = useReducedMotion();
  const final = formatMetric(metric, metric.value);
  const started = useRef(false);

  // Before it's seen, park the visible digits at zero (after hydration, so SSR stays final).
  useEffect(() => {
    if (reduced || started.current || !ref.current) return;
    if (!inView) ref.current.textContent = formatMetric(metric, 0);
  }, [reduced, inView, metric]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduced || started.current) return;
    started.current = true;
    const factor = 10 ** (metric.decimals ?? 0);
    const controls = animate(0, metric.value, {
      duration: 0.6,
      ease: easeOutExpo,
      onUpdate: (v) => {
        el.textContent = formatMetric(metric, Math.round(v * factor) / factor);
      },
      onComplete: () => {
        el.textContent = final;
      },
    });
    return () => {
      controls.stop();
      el.textContent = final;
    };
  }, [inView, reduced, metric, final]);

  return (
    <span className={`inline-grid font-mono tabular-nums ${className ?? ""}`}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
        {final}
      </span>
      <span ref={ref} aria-hidden="true" className="col-start-1 row-start-1 whitespace-nowrap">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
