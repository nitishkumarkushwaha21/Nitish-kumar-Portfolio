export type ResumeRoleId = "sde" | "fde";

type ResumeSkillGroup = {
  label: string;
  items: string[];
};

export type ResumeRole = {
  id: ResumeRoleId;
  label: string;
  headline: string;
  summary: string;
  pdf: { href: string; filename: string };
  proofPoints: { value: string; label: string }[];
  /** Experience highlight indexes keyed by experience id. */
  experienceHighlights: Record<string, number[]>;
  projectSlugs: string[];
  skillGroups: ResumeSkillGroup[];
};

/** Role-specific views over the shared experience and project record. */
export const resumeRoles: Record<ResumeRoleId, ResumeRole> = {
  sde: {
    id: "sde",
    label: "SDE",
    headline: "Full-stack AI Engineer",
    summary:
      "Builds production web platforms and applied AI workflows across frontend, backend, and integrations—and owns the release and production debugging.",
    pdf: { href: "/nitish-kushwaha-sde-resume.pdf", filename: "nitish-kushwaha-sde-resume.pdf" },
    proofPoints: [
      { value: "4,000+", label: "workers across 200+ companies" },
      { value: "₹10L+", label: "processed through production checkout" },
      { value: "33", label: "REST endpoints across 3 services" },
    ],
    experienceHighlights: {
      bigintsolutions: [0, 1, 4, 7],
      nexisparkx: [0],
      reelife: [0],
    },
    projectSlugs: ["algonote", "veda-ai"],
    skillGroups: [
      { label: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL"] },
      { label: "Full stack", items: ["React", "Next.js", "Node.js", "Express"] },
      { label: "Backend & data", items: ["REST APIs", "PostgreSQL", "MongoDB", "Redis", "BullMQ"] },
      { label: "Applied AI", items: ["Claude API", "RAG", "MCP", "OpenRouter"] },
      { label: "Production", items: ["Docker", "AWS EC2", "Datadog", "PostHog"] },
    ],
  },
  fde: {
    id: "fde",
    label: "FDE",
    headline: "Forward Deployed Engineer",
    summary:
      "Turns customer requirements into production integrations and AI workflows—from scoping and rapid proof-of-concepts through deployment and debugging.",
    pdf: { href: "/nitish-kushwaha-fde-resume.pdf", filename: "nitish-kushwaha-fde-resume.pdf" },
    proofPoints: [
      { value: "₹10L+", label: "processed through integrated checkout" },
      { value: "1 day", label: "to ship a payment gateway integration" },
      { value: "6–8h → 2–3h", label: "internal video-editing time" },
    ],
    experienceHighlights: {
      bigintsolutions: [0, 1, 2, 3, 4, 5, 6],
      nexisparkx: [0],
      reelife: [0],
    },
    projectSlugs: ["payments", "ai-onboarding", "job-search"],
    skillGroups: [
      { label: "Customer integrations", items: ["REST APIs", "Webhooks", "Razorpay", "Cashfree", "Zoho Books", "n8n"] },
      { label: "Applied AI", items: ["Claude API", "OpenAI APIs", "RAG", "MCP", "Transcription evaluation"] },
      { label: "Full stack", items: ["TypeScript", "React", "Next.js", "Node.js", "Express"] },
      { label: "Production", items: ["Docker", "AWS EC2", "Datadog", "PostHog", "MongoDB", "PostgreSQL"] },
    ],
  },
};
