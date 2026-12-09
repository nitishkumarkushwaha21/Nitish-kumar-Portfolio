import type { Site } from "./schema";

/** Section copy. Not personal, but kept here so wording never lives in JSX. */
export const site = {
  sections: {
    ask: {
      nav: "Ask",
      href: "/ask",
      eyebrow: "Retrieval agent",
      title: "Ask about Nitish's work",
      description:
        "A small retrieval agent over this site's content. It answers only from what's on record and links every source. It runs in your browser, with no AI model.",
    },
    work: {
      nav: "Work",
      href: "/#work",
      eyebrow: "01 · Work",
      title: "Projects",
      description: "Products and production systems. Problem, what I shipped, and the constraint that shaped it.",
    },
    tools: {
      nav: "Tools",
      href: "/tools",
      eyebrow: "Tools",
      title: "Tools I've built",
      description: "Small tools I ship for myself and the team. Separate from the projects. New ones get added here.",
    },
    metrics: {
      nav: "Production",
      href: "/#metrics",
      eyebrow: "02 · Production",
      title: "Numbers from production",
      description: "Figures from the résumé.",
    },
    experience: { nav: "Experience", href: "/#experience", eyebrow: "03 · Experience", title: "Where I've shipped" },
    skills: { nav: "Skills", href: "/#skills", eyebrow: "04 · Skills", title: "Skills", description: "What I use in production, and what I've shipped with." },
    live: {
      nav: "Live",
      href: "/#live",
      eyebrow: "05 · Live",
      title: "GitHub and LeetCode",
      description: "Fetched from the source. GitHub appears only when the live API succeeds. LeetCode says when it is showing a fallback.",
    },
    resume: {
      nav: "Résumé",
      href: "/resume",
      eyebrow: "Résumé",
      title: "Résumé",
      description: "A focused view of shipped work, selected for the role you're reviewing.",
    },
    contact: {
      nav: "Contact",
      href: "/contact",
      eyebrow: "Contact",
      title: "Let's talk",
      description: "Full-time SDE, FDE, and product roles.",
    },
  },
  footer: { note: "SDE + AI, forward deployed engineering, and product." },
} satisfies Site;
