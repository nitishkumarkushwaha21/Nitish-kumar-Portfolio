/**
 * Turns the validated content into retrievable chunks for the /ask agent.
 * Every chunk is a fact that is on record somewhere on the site, with the link
 * to where it lives, so every answer can cite its source.
 */
import type { Experience, Metric, Profile, Project, SkillGroup, Story, Tool } from "@/content/schema";
import { normalize } from "./text";

/** The diagram node a chunk is retrieved from. */
export type Source = "projects" | "experience" | "skills" | "stories" | "profile";
export const SOURCES: readonly Source[] = ["projects", "experience", "skills", "stories", "profile"];

export type ChunkKind = "project" | "case" | "tool" | "metric" | "role" | "highlight" | "skill" | "story" | "fact";

export type SourceLink = { label: string; href: string };

export type Chunk = {
  id: string;
  kind: ChunkKind;
  source: Source;
  title: string;
  text: string;
  href: string;
  tags: string[];
  /** Project slug or experience id, so follow-ups ("what stack did it use?") can resolve "it". */
  entity?: string;
  links?: SourceLink[];
  intents?: string[];
  /** Project or role stack, for "what stack did it use?". */
  stack?: string[];
  /** A story's paragraphs, so answers keep its order. */
  parts?: string[];
};

export type SkillEntry = {
  name: string;
  /** Canonical key: normalised with spaces removed ("Node.js" → "nodejs"). */
  key: string;
  group?: string;
  groupId?: string;
  /** 1–5 from skills.ts; 0 when the name only appears in a project or role stack. */
  level: number;
  note?: string;
  usedIn: SourceLink[];
};

export type EntityEntry = { id: string; kind: "project" | "experience"; label: string; href: string; keys: string[] };

export type CorpusMeta = {
  name: string;
  firstName: string;
  role: string;
  availability: string;
  location: string;
  email: string;
  skills: SkillEntry[];
  entities: EntityEntry[];
};

export type CorpusInput = {
  profile: Profile;
  projects: readonly Project[];
  experience: readonly Experience[];
  skills: readonly SkillGroup[];
  tools: readonly Tool[];
  metrics: readonly Metric[];
  stories: readonly Story[];
};

export const skillKey = (name: string) => normalize(name).replace(/\s+/g, "");

const formatMonth = (ym: string) => {
  if (ym === "present") return "present";
  const [y, m] = ym.split("-");
  const month = new Date(Date.UTC(Number(y), Number(m) - 1, 1)).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${month} ${y}`;
};

/** Words in titles that are too generic to identify one project on their own. */
const GENERIC_TITLE_WORDS = new Set(["search", "system", "platform", "assistant", "automation", "chat", "and"]);

export function buildCorpus(input: CorpusInput): { chunks: Chunk[]; meta: CorpusMeta } {
  const { profile, projects, experience, skills, tools, metrics, stories } = input;
  const chunks: Chunk[] = [];
  const firstName = profile.name.split(" ")[0] ?? profile.name;

  /* projects and their case studies */
  for (const p of projects) {
    const href = `/work/${p.slug}`;
    const base = { source: "projects" as const, href, entity: p.slug };
    chunks.push({
      ...base,
      id: `project:${p.slug}`,
      kind: "project",
      title: p.title,
      text: `${p.title}: ${p.tagline}. ${p.summary} Built as ${p.role}, ${p.year}. Stack: ${p.stack.join(", ")}.`,
      tags: [...p.tags, ...p.stack, p.slug.replace(/-/g, " ")],
      links: [{ label: p.title, href }, ...p.links.map((l) => ({ label: `${p.title} · ${l.label}`, href: l.href }))],
      stack: p.stack,
    });
    const cs = p.caseStudy;
    chunks.push(
      { ...base, id: `case:${p.slug}:problem`, kind: "case", title: `${p.title} · problem`, text: `${cs.problem} ${cs.constraints.join(" ")}`, tags: ["problem", "constraint", ...p.tags] },
      { ...base, id: `case:${p.slug}:decision`, kind: "case", title: `${p.title} · ${cs.decision.title}`, text: cs.decision.body, tags: ["decision", "architecture", ...p.tags] },
      { ...base, id: `case:${p.slug}:tradeoff`, kind: "case", title: `${p.title} · ${cs.tradeoff.title}`, text: cs.tradeoff.body, tags: ["tradeoff", ...p.tags] },
      { ...base, id: `case:${p.slug}:outcome`, kind: "case", title: `${p.title} · outcome`, text: cs.outcome.body, tags: ["outcome", "impact", "result", ...p.tags] },
    );
  }

  /* tools and metrics live under the Projects node */
  for (const t of tools) {
    chunks.push({
      id: `tool:${t.slug}`,
      kind: "tool",
      source: "projects",
      title: t.title,
      text: `${t.title}: ${t.summary} ${t.outcome}`,
      href: "/tools",
      tags: ["tool", "built", ...t.stack],
    });
  }
  for (const m of metrics) {
    const owner = projects.find((p) => p.caseStudy.outcome.metricIds?.includes(m.id));
    chunks.push({
      id: `metric:${m.id}`,
      kind: "metric",
      source: "projects",
      title: m.label,
      text: m.description ? `${m.label}: ${m.description}` : m.label,
      href: owner ? `/work/${owner.slug}` : "/#metrics",
      tags: ["metric", "number", "impact", ...(m.status ? [m.status.label] : [])],
      entity: owner?.slug,
    });
  }

  /* experience and education */
  for (const e of experience) {
    const when = `${formatMonth(e.start)} to ${formatMonth(e.end)}`;
    chunks.push({
      id: `role:${e.id}`,
      kind: "role",
      source: "experience",
      title: `${e.title} · ${e.organization}`,
      text: `${e.title} at ${e.organization}${e.organization.includes(e.location) ? "" : `, ${e.location}`}, ${when}. ${e.summary}${e.stack.length ? ` Stack: ${e.stack.join(", ")}.` : ""}`,
      href: "/#experience",
      stack: e.stack,
      tags: [...(e.kind === "education" ? ["education", "degree", "college", "university"] : ["work", "job", "role", "experience"]), e.organization, ...e.stack],
      entity: e.id,
    });
    e.highlights.forEach((h, i) => {
      const group = e.groups?.find((g) => g.highlights.includes(h));
      chunks.push({
        id: `highlight:${e.id}:${i}`,
        kind: "highlight",
        source: "experience",
        title: `${e.organization}${group ? ` · ${group.label}` : ""}`,
        text: h,
        href: "/#experience",
        tags: [e.organization, ...(group ? [group.label] : []), e.kind === "education" ? "education" : "work"],
        entity: e.id,
      });
    });
  }

  /* skills */
  for (const g of skills) {
    chunks.push({
      id: `skill:${g.id}`,
      kind: "skill",
      source: "skills",
      title: g.label,
      text: `${g.label}: ${g.description} ${g.skills.map((s) => s.name).join(", ")}.`,
      href: "/#skills",
      tags: ["skill", "skills", "stack", "technology", ...g.skills.map((s) => s.name)],
    });
  }

  /* stories */
  for (const s of stories) {
    chunks.push({
      id: `story:${s.id}`,
      kind: "story",
      source: "stories",
      title: s.title,
      text: s.answer.join(" "),
      href: s.links[0]?.href ?? "/ask",
      tags: s.tags,
      links: s.links,
      parts: s.answer,
      intents: [...s.intents],
    });
  }

  /* profile facts */
  const resumes = profile.links.filter((l) => l.id.startsWith("resume-"));
  const social = profile.links.filter((l) => l.href.startsWith("http"));
  chunks.push(
    {
      id: "fact:availability",
      kind: "fact",
      source: "profile",
      title: "Availability",
      text: `${profile.availability}. ${firstName} is based in ${profile.location}. Currently ${profile.hero.eyebrow}.`,
      href: "/contact",
      tags: ["availability", "available", "full time", "hiring", "relocation", "relocate", "location", "remote", "notice", "join", "open"],
      intents: ["availability"],
    },
    {
      id: "fact:contact",
      kind: "fact",
      source: "profile",
      title: "Contact",
      text: `Email ${profile.email}. ${social.map((l) => `${l.label}: ${l.handle}`).join(". ")}. The contact page has a message form.`,
      href: "/contact",
      tags: ["contact", "email", "reach", "hire", "message", "get in touch", ...social.map((l) => l.label)],
      links: [{ label: "Contact page", href: "/contact" }, { label: profile.email, href: `mailto:${profile.email}` }, ...social.map((l) => ({ label: l.label, href: l.href }))],
      intents: ["contact"],
    },
    {
      id: "fact:resume",
      kind: "fact",
      source: "profile",
      title: "Résumé",
      text: `${firstName} keeps ${resumes.length === 2 ? "two" : resumes.length} résumés from the same record: ${resumes.map((r) => r.label).join(" and ")}. Both are PDFs, and the résumé page shows each one online.`,
      href: "/resume",
      tags: ["resume", "cv", "pdf", "download"],
      links: [{ label: "Résumé page", href: "/resume" }, ...resumes.map((r) => ({ label: r.label, href: r.href }))],
      intents: ["resume"],
    },
    {
      id: "fact:role",
      kind: "fact",
      source: "profile",
      title: "Current role",
      text: `${profile.name}: ${profile.role}. Currently ${profile.hero.eyebrow}.`,
      href: "/",
      tags: ["role", "current", "job", "title", "position", "who"],
    },
    ...profile.about.map((text, i) => ({
      id: `fact:about-${i}`,
      kind: "fact" as const,
      source: "profile" as const,
      title: "About",
      text,
      href: "/",
      tags: ["about", "background", "summary"],
    })),
  );

  /* skill catalog: rated skills, plus every stack item used anywhere */
  const catalog = new Map<string, SkillEntry>();
  const entry = (name: string) => {
    const key = skillKey(name);
    let s = catalog.get(key);
    if (!s) {
      s = { name, key, level: 0, usedIn: [] };
      catalog.set(key, s);
    }
    return s;
  };
  const addUsage = (name: string, link: SourceLink) => {
    const s = entry(name);
    if (!s.usedIn.some((u) => u.href === link.href && u.label === link.label)) s.usedIn.push(link);
  };
  for (const g of skills)
    for (const sk of g.skills) {
      const s = entry(sk.name);
      s.level = sk.proficiency;
      s.group = g.label;
      s.groupId = g.id;
      s.note = sk.note;
    }
  for (const p of projects) for (const name of p.stack) addUsage(name, { label: p.title, href: `/work/${p.slug}` });
  for (const e of experience) for (const name of e.stack) addUsage(name, { label: `${e.title} · ${e.organization}`, href: "/#experience" });
  for (const t of tools) for (const name of t.stack) addUsage(name, { label: `${t.title} (tool)`, href: "/tools" });

  /* entities: named projects and roles, for "tell me about X" and follow-ups */
  const titleWords = projects.map((p) => normalize(p.title).split(" "));
  const wordCount = new Map<string, number>();
  for (const ws of titleWords) for (const w of new Set(ws)) wordCount.set(w, (wordCount.get(w) ?? 0) + 1);
  const entities: EntityEntry[] = [
    ...projects.map((p, i): EntityEntry => {
      const title = normalize(p.title);
      const ws = titleWords[i] ?? [];
      const keys = new Set<string>([
        title,
        title.replace(/\s+/g, ""),
        p.slug.replace(/-/g, " "),
        p.slug.replace(/-/g, ""),
        ...p.slug.split("-").filter((part) => part.length >= 4 && !GENERIC_TITLE_WORDS.has(part)),
        ...ws.filter((w) => w.length >= 5 && wordCount.get(w) === 1 && !GENERIC_TITLE_WORDS.has(w)),
      ]);
      if (ws.length >= 2) keys.add(ws.slice(0, 2).join(" "));
      return { id: p.slug, kind: "project", label: p.title, href: `/work/${p.slug}`, keys: [...keys] };
    }),
    ...experience.map((e): EntityEntry => {
      const org = normalize(e.organization);
      const first = org.split(" ")[0] ?? org;
      return {
        id: e.id,
        kind: "experience",
        label: `${e.title} · ${e.organization}`,
        href: "/#experience",
        keys: [
          ...new Set([
            org,
            org.replace(/\s+/g, ""),
            ...(e.kind === "work" && first.length >= 4 ? [first] : []),
            e.id.replace(/-/g, " "),
            e.id.replace(/-/g, ""),
          ]),
        ],
      };
    }),
  ];

  return {
    chunks,
    meta: {
      name: profile.name,
      firstName,
      role: profile.role,
      availability: profile.availability ?? "",
      location: profile.location,
      email: profile.email,
      skills: [...catalog.values()],
      entities,
    },
  };
}
