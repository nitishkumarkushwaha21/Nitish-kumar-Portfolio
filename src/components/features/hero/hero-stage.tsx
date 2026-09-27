"use client";

import { m, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { SystemDiagram } from "@/components/features/diagram/system-diagram";
import type { Diagram } from "@/content/schema";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

type Props = { children: ReactNode; diagram: Diagram; title: string; traceLabel: string };

/**
 * The hero pins for one extra viewport; scrolling through it drives the request
 * packet from 0 → 1 (one full round trip). A light spring on the scroll value
 * gives the packet inertia instead of 1:1 scroll jitter.
 * Under reduced motion there's no pinning and the diagram renders static.
 */
export function HeroStage({ children, diagram, title, traceLabel }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 42, mass: 0.35, restDelta: 0.0005 });
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  return (
    <section ref={ref} aria-labelledby="hero-title" className={cn("relative", !reduced && "h-[200svh]")}>
      <div className="sticky top-0 flex h-[100svh] min-h-[560px] flex-col overflow-hidden pt-14">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_60%,black,transparent)]"
        />
        <div className="container-page relative z-10 pt-[5svh]">{children}</div>
        <div className="container-page relative flex min-h-0 flex-1 flex-col pt-4 pb-10">
          <SystemDiagram
            diagram={diagram}
            title={title}
            mode="scroll"
            progress={progress}
            traceLabel={traceLabel}
            orientation="auto"
            className="min-h-0 flex-1"
            svgClassName="min-h-0 w-full flex-1"
          />
        </div>
        {!reduced && (
          <m.p
            aria-hidden="true"
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[11px] text-fg-subtle"
          >
            scroll to send a request ↓
          </m.p>
        )}
      </div>
    </section>
  );
}
