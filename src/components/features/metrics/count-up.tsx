"use client";

import { animate, useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import type { Metric } from "@/content/schema";
import { formatMetric } from "@/lib/format";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { easeOutExpo } from "@/lib/motion";

type Props = { metric: Pick<Metric, "value" | "prefix" | "suffix" | "decimals" | "locale" | "compact">; className?: string };

/**
 * The readable text is always the final value. A separate aria-hidden node
 * ticks once the metric is in view, so screen readers, link previews, and
 * no-JS see the answer rather than 0.
 *
 * - The readable node is never rewritten.
 * - Frames go to the visual node's textContent (no React render per frame).
 * - An invisible copy of the final value reserves the width.
 * - Reduced motion leaves the final string in place.
 */
export function CountUp({ metric, className }: Props) {
  const visualRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(visualRef, { once: true, amount: 0.8 });
  const reduced = useReducedMotion();
  const final = formatMetric(metric, metric.value);
  const started = useRef(false);

  useEffect(() => {
    const el = visualRef.current;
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
      <span ref={visualRef} aria-hidden="true" className="col-start-1 row-start-1 whitespace-nowrap">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
