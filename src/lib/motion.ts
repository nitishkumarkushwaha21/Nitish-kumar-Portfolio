import type { Transition, Variants } from "framer-motion";

/**
 * Motion presets. Springs rather than durations so movement reads as physical;
 * all of these settle in well under 600ms. Reduced motion is handled globally
 * by <MotionConfig reducedMotion="user"> plus explicit checks where a component
 * would otherwise loop or scroll-scrub.
 */
export const spring = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } satisfies Transition;
export const softSpring = { type: "spring", stiffness: 260, damping: 30, mass: 1 } satisfies Transition;
export const layoutSpring = { type: "spring", stiffness: 380, damping: 40, mass: 1 } satisfies Transition;
export const easeOutExpo = [0.16, 1, 0.3, 1] as const;

export const stagger = (step = 0.045, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});

export const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: spring },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.35, ease: easeOutExpo } },
};
