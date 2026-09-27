import type { Site } from "./schema";

/** Section copy. Not personal, but kept here so wording never lives in JSX. */
export const site = {
  sections: {
    work: {
      nav: "Work",
      eyebrow: "01 · Work",
      title: "Case studies",
      description: "Problem, constraints, architecture, the decision that mattered, and what it cost.",
    },
    metrics: {
      nav: "Production",
      eyebrow: "02 · Production",
      title: "Numbers from systems I've run",
      description: "The dashboard I'd want open during an incident.",
    },
    experience: { nav: "Experience", eyebrow: "03 · Experience", title: "Where I've shipped" },
    skills: { nav: "Skills", eyebrow: "04 · Toolbox", title: "Skills", description: "Grouped by where they sit in the stack." },
    live: {
      nav: "Live",
      eyebrow: "05 · Live",
      title: "Fetched, not typed",
      description: "Server-side integrations with hourly revalidation and a static fallback.",
    },
    contact: { nav: "Contact", eyebrow: "06 · Contact", title: "Let's talk", description: "Replies usually within a day." },
  },
  footer: { note: "Built with Next.js, rendered on the server, measured on /stats." },
} satisfies Site;
