"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";

export type TipState = { x: number; y: number; content: ReactNode } | null;

/** A tooltip positioned inside a `relative` chart container, flipped to stay in bounds. */
export function useChartTooltip() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<TipState>(null);
  const show = useCallback((clientX: number, clientY: number, content: ReactNode) => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    setTip({ x: clientX - box.left, y: clientY - box.top, content });
  }, []);
  const hide = useCallback(() => setTip(null), []);
  return { containerRef, tip, show, hide };
}

export function ChartTooltip({ tip, width }: { tip: TipState; width?: number }) {
  if (!tip) return null;
  const flip = width !== undefined && tip.x > width * 0.62;
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 rounded-md border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-fg shadow-panel"
      style={{ left: tip.x, top: tip.y, transform: `translate(${flip ? "calc(-100% - 12px)" : "12px"}, -110%)` }}
    >
      {tip.content}
    </div>
  );
}
