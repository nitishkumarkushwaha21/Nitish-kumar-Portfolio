import type { SkillGroup } from "./schema";

/** SAMPLE CONTENT. `proficiency`: 1 familiar · 3 production-comfortable · 5 go-to expert. */
export const skills = [
  {
    id: "languages",
    label: "Languages",
    icon: "code",
    description: "What I think in.",
    skills: [
      { name: "TypeScript", proficiency: 5 },
      { name: "JavaScript", proficiency: 5 },
      { name: "SQL", proficiency: 4 },
      { name: "Python", proficiency: 3 },
      { name: "C++", proficiency: 3, note: "competitive programming" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    icon: "layout",
    description: "Interfaces that stay fast as they grow.",
    skills: [
      { name: "React", proficiency: 5 },
      { name: "Next.js", proficiency: 5 },
      { name: "Tailwind CSS", proficiency: 5 },
      { name: "Framer Motion", proficiency: 4 },
      { name: "Accessibility", proficiency: 4 },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    icon: "server",
    description: "APIs, queues, and the boring parts that must not break.",
    skills: [
      { name: "Node.js", proficiency: 5 },
      { name: "Express", proficiency: 5 },
      { name: "REST & API gateways", proficiency: 4 },
      { name: "BullMQ / Redis", proficiency: 4 },
      { name: "WebSockets", proficiency: 4 },
      { name: "Zod", proficiency: 5 },
    ],
  },
  {
    id: "data",
    label: "Data",
    icon: "database",
    description: "Picking the store that fits the access pattern.",
    skills: [
      { name: "PostgreSQL", proficiency: 4 },
      { name: "MongoDB", proficiency: 4 },
      { name: "Redis", proficiency: 3 },
      { name: "Prisma / Sequelize", proficiency: 4 },
    ],
  },
  {
    id: "infra",
    label: "Infra & Ops",
    icon: "cloud",
    description: "Shipping it, then knowing when it's unhappy.",
    skills: [
      { name: "Docker", proficiency: 4 },
      { name: "AWS EC2", proficiency: 3 },
      { name: "Vercel", proficiency: 5 },
      { name: "Datadog", proficiency: 4 },
      { name: "GitHub Actions", proficiency: 3 },
    ],
  },
  {
    id: "ai",
    label: "AI / LLM",
    icon: "sparkles",
    description: "LLM features with guardrails and budgets.",
    skills: [
      { name: "Tool use & agents", proficiency: 4 },
      { name: "RAG", proficiency: 3 },
      { name: "Prompt caching", proficiency: 3 },
      { name: "MCP", proficiency: 3 },
    ],
  },
] satisfies SkillGroup[];
