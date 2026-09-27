"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The one scroll-driven sequence that uses GSAP ScrollTrigger: the rail fills
 * as you scrub through the timeline and each entry's dot lights as the fill
 * reaches it. GSAP is imported inside the effect, so it's a separate chunk
 * that never touches first-load JS — and it isn't loaded at all under
 * reduced motion (the rail simply renders filled).
 */
export function TimelineRail({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const bar = fill.current;
    if (!el || !bar) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bar.style.transform = "scaleY(1)";
      el.querySelectorAll<HTMLElement>("[data-timeline-dot]").forEach((d) => (d.dataset.active = "true"));
      return;
    }

    let cleanup = () => {};
    let cancelled = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          bar,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 70%", scrub: 0.4 },
          },
        );
        el.querySelectorAll<HTMLElement>("[data-timeline-item]").forEach((item) => {
          const dot = item.querySelector<HTMLElement>("[data-timeline-dot]");
          if (!dot) return;
          ScrollTrigger.create({
            trigger: item,
            start: "top 70%",
            onEnter: () => (dot.dataset.active = "true"),
            onLeaveBack: () => (dot.dataset.active = "false"),
          });
        });
      }, el);
      cleanup = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={root} className={cn("relative", className)}>
      <div aria-hidden="true" className="absolute top-2 bottom-0 left-0 w-px bg-border">
        <div ref={fill} className="h-full w-full origin-top scale-y-0 bg-accent" />
      </div>
      {children}
    </div>
  );
}
