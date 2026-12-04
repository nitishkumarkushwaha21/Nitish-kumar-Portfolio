import type { Tool } from "./schema";

/**
 * Tools are not projects. A project is a product or a production system.
 * A tool is something I built to make a workflow shorter. Add the next one here.
 */
export const tools: Tool[] = [
  {
    slug: "notes-extension",
    title: "Notes extension",
    summary: "A notes extension with version history, built to speed up repetitive form filling.",
    outcome: "Form filling went from about 10 minutes to about 1 minute.",
    stack: [],
    links: [],
  },
  {
    slug: "video-editor",
    title: "Chat-based video editor",
    summary: "A chat-based video editing tool shipped on the job, so editing no longer starts from a blank timeline.",
    outcome: "Internal video editing went from 6–8 hours to 2–3 hours.",
    stack: [],
    links: [],
  },
  {
    slug: "vantage-patterns",
    title: "Vantage pattern skill",
    summary: "A reusable skill for Claude Code and Cursor while building Vantage, a US real-estate product on PostgreSQL.",
    outcome: "Later changes stay consistent with the React, Python, Docker, and PostgreSQL codebase.",
    stack: ["Claude Code", "Cursor", "React", "Python", "PostgreSQL", "Docker"],
    links: [],
  },
  {
    slug: "rag-email",
    title: "Knowledge-base email assistant",
    summary: "An AI workflow that answers email from a knowledge base using RAG.",
    outcome: "Replies are drawn from the knowledge base.",
    stack: ["RAG"],
    links: [],
  },
  {
    slug: "spec-skill",
    title: "Spec-before-plan skill",
    summary: "A skill that creates a specification folder and asks clarifying questions before any implementation plan.",
    outcome: "Requirements get settled before the plan, instead of during it.",
    stack: ["Claude Code", "Cursor"],
    links: [],
  },
];
