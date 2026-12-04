"use client";

import { useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";

/** Base tilt is 8°. The mouse eases it by a few degrees. Touch and reduced motion stay flat. */
export function useDiagramTilt(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(enabled ? 8 : 0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 140, damping: 22, mass: 0.4 });
  const rotateY = useSpring(y, { stiffness: 140, damping: 22, mass: 0.4 });

  useEffect(() => {
    if (!enabled) {
      x.set(0);
      y.set(0);
      rotateX.set(0);
      rotateY.set(0);
      return;
    }
    x.set(8);
    const el = ref.current;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!el || !fine.matches) return;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const px = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      const py = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
      y.set((px - 0.5) * 7);
      x.set(8 + (0.5 - py) * 7);
    };
    const onLeave = () => {
      x.set(8);
      y.set(0);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y, rotateX, rotateY]);

  return { ref, rotateX, rotateY };
}
