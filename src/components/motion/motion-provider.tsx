"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { spring } from "@/lib/motion";

const loadFeatures = () => import("./features").then((m) => m.default);

/**
 * `reducedMotion="user"` makes every transform/layout animation honour the OS
 * setting. `strict` enforces the lightweight `m.*` components everywhere, so a
 * stray `motion.div` can't silently pull the full bundle back in.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
