import type { Site } from "./schema";

/** Section copy. Not personal, but kept here so wording never lives in JSX. */
export const site = {
  sections: {
    work: {
      nav: "Work",
      eyebrow: "01 · Work",
      title: "Projects",
      description: "Products and production systems. Problem, what I shipped, and the constraint that shaped it.",
    },
    tools: {
      nav: "Tools",
      eyebrow: "02 · Tools",
      title: "Tools I've built",
      description: "Small tools I ship for myself and the team. Separate from the projects above. New ones get added here.",
    },
    metrics: {
      nav: "Production",
      eyebrow: "03 · Production",
      title: "Numbers from production",
      description: "Figures from the résumé. No estimated charts.",
    },
    experience: { nav: "Experience", eyebrow: "04 · Experience", title: "Where I've shipped" },
    skills: { nav: "Skills", eyebrow: "05 · Skills", title: "Skills", description: "What I use in production, and what I've shipped with." },
    live: {
      nav: "Live",
      eyebrow: "06 · Live",
      title: "GitHub and LeetCode",
      description: "Fetched from the source. If the API is down, the panel says it is showing a fallback.",
    },
    contact: { nav: "Contact", eyebrow: "07 · Contact", title: "Let's talk", description: "Full-time SDE, FDE, and product roles." },
  },
  footer: { note: "Nitish Kumar Kushwaha · SDE + AI, forward deployed engineering, and product." },
} satisfies Site;
