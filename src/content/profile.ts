import type { Profile } from "./schema";

/**
 * SAMPLE CONTENT — replace with your own. Every string the site renders about
 * "you" comes from this folder; components never hardcode personal details.
 */
export const profile = {
  isSample: true,
  name: "Avery Example",
  initials: "AE",
  role: "Software Engineer — full-stack & platform",
  tagline: "I build the systems behind the product, and the interfaces people use to run them.",
  location: "Remote · UTC±0",
  availability: "Open to full-time roles",
  email: "avery@example.com",
  resume: { href: "/sample-resume.pdf", filename: "avery-example-resume.pdf" },
  links: [
    { id: "github", label: "GitHub", href: "https://github.com/your-github", icon: "github", handle: "github.com/your-github" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/your-linkedin", icon: "linkedin", handle: "in/your-linkedin" },
    { id: "leetcode", label: "LeetCode", href: "https://leetcode.com/u/your-leetcode", icon: "trophy", handle: "leetcode/your-leetcode" },
    { id: "email", label: "Email", href: "mailto:avery@example.com", icon: "mail", handle: "avery@example.com" },
  ],
  // Leave a provider out (or keep the placeholder) and its panel renders the static fallback.
  integrations: {
    leetcode: { username: "your-leetcode" },
    github: { username: "your-github" },
  },
  hero: {
    eyebrow: "Sample portfolio · replace src/content",
    diagramProject: "atlas",
    traceLabel: "GET /api/notes/:id",
  },
  seo: {
    title: "Avery Example — Software Engineer",
    description:
      "Full-stack engineer building production systems: microservices, async pipelines, payments, and observability.",
    keywords: ["software engineer", "full-stack", "next.js", "node.js", "distributed systems"],
  },
  about: [
    "I like owning a feature end to end — schema, API, queue, UI, dashboard, and the alert that fires when it breaks.",
    "Most of my work sits where product meets infrastructure: payments, background jobs, and the tooling that keeps them honest.",
  ],
} satisfies Profile;
