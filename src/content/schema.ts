/**
 * Content schemas — the contract between `src/content/*` and every component.
 *
 * Data files import only the *types* from here (`import type`), so Zod never
 * ships to the browser. `src/content/index.ts` runs the actual validation on the
 * server / at build time, where cross-file references are also checked.
 *
 * Rule: no `.default()` / `.transform()` — the raw data must already be the
 * parsed shape, which is what lets client components import it directly.
 */
import { z } from "zod";

/* ----------------------------------------------------------------- primitives */

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be kebab-case: lowercase letters, digits and dashes");

const nonEmpty = z.string().trim().min(1, "cannot be empty");

const href = z
  .string()
  .refine(
    (v) => v.startsWith("/") || v.startsWith("mailto:") || /^https?:\/\//.test(v),
    "must be an absolute http(s) URL, a mailto: link, or a site-relative path starting with /",
  );

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'must be "YYYY-MM"');

export const iconKeys = [
  "github",
  "linkedin",
  "mail",
  "globe",
  "file",
  "code",
  "terminal",
  "layout",
  "server",
  "database",
  "cloud",
  "cpu",
  "sparkles",
  "shield",
  "chart",
  "trophy",
  "x",
] as const;
export const iconKey = z.enum(iconKeys);

export const imageSchema = z.object({
  src: z.string().startsWith("/", "local images must live in /public and start with /"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: nonEmpty,
});

/* -------------------------------------------------------------------- profile */

export const linkSchema = z.object({
  id: slug,
  label: nonEmpty,
  href,
  icon: iconKey,
  /** Short display form, e.g. "github.com/you". */
  handle: nonEmpty,
});

export const profileSchema = z.object({
  /** When true a slim banner reminds you the site is showing sample content. */
  isSample: z.boolean(),
  name: nonEmpty,
  /** 1–3 chars shown in the header mark. */
  initials: z.string().min(1).max(3),
  role: nonEmpty,
  tagline: nonEmpty,
  location: nonEmpty,
  availability: z.string().optional(),
  email: z.email(),
  phone: z.string().optional(),
  avatar: imageSchema.optional(),
  resume: z.object({ href, filename: nonEmpty }).optional(),
  links: z.array(linkSchema).min(1),
  integrations: z.object({
    leetcode: z.object({ username: nonEmpty }).optional(),
    github: z.object({ username: nonEmpty }).optional(),
  }),
  hero: z.object({
    eyebrow: nonEmpty,
    /** Slug of the project whose architecture diagram animates behind the hero. */
    diagramProject: slug,
    /** Short lines narrating the request as it travels; one per scroll "beat". */
    traceLabel: nonEmpty,
  }),
  seo: z.object({
    title: nonEmpty,
    description: z.string().min(50, "aim for 50–160 chars").max(160, "aim for 50–160 chars"),
    keywords: z.array(nonEmpty),
  }),
  about: z.array(nonEmpty).min(1),
});

/* --------------------------------------------------------------------- skills */

export const skillGroupSchema = z.object({
  id: slug,
  label: nonEmpty,
  icon: iconKey,
  description: nonEmpty,
  skills: z
    .array(
      z.object({
        name: nonEmpty,
        /** 1 = familiar … 5 = expert. Rendered as a 5-segment meter. */
        proficiency: z.number().int().min(1).max(5),
        note: z.string().optional(),
      }),
    )
    .min(1),
});

/* ----------------------------------------------------------------- experience */

export const experienceSchema = z
  .object({
    id: slug,
    kind: z.enum(["work", "education"]),
    organization: nonEmpty,
    title: nonEmpty,
    location: nonEmpty,
    start: yearMonth,
    end: z.union([yearMonth, z.literal("present")]),
    url: href.optional(),
    summary: nonEmpty,
    highlights: z.array(nonEmpty),
    /** Page-only grouping. The résumé keeps the flat `highlights` list. */
    groups: z.array(z.object({ label: nonEmpty, highlights: z.array(nonEmpty).min(1) })).min(1).optional(),
    /**
     * Page-only: phrases the homepage sets in full contrast, so a skimmer catches every outcome.
     * Outcomes only (not constraints or timings). Each must appear verbatim in `summary` or a highlight;
     * the text itself stays plain for the résumé and the Ask agent.
     */
    results: z.array(nonEmpty).optional(),
    stack: z.array(nonEmpty),
  })
  .refine((e) => e.end === "present" || e.start <= e.end, {
    message: "start must be on or before end",
    path: ["end"],
  });

/* -------------------------------------------------------------------- metrics */

export const metricSchema = z.object({
  id: slug,
  label: nonEmpty,
  value: z.number().finite(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(4).optional(),
  /** BCP-47 locale for digit grouping, e.g. "en-US", "en-IN" (lakh grouping). */
  locale: z.string().optional(),
  /** Compact formatting, e.g. 128400 → 128.4K. */
  compact: z.boolean().optional(),
  trend: z.array(z.number().finite()).min(2).optional(),
  trendLabel: z.string().optional(),
  status: z
    .object({ tone: z.enum(["ok", "warn", "error", "neutral"]), label: nonEmpty })
    .optional(),
  description: z.string().optional(),
});

const flowStageSchema = z.object({
  id: slug,
  label: nonEmpty,
  detail: z.string().optional(),
  tone: z.enum(["neutral", "ok", "error"]).optional(),
  /** For branch alternatives: relative frequency the animation lands here. */
  weight: z.number().int().positive().optional(),
});

/** A stage, or an array of alternative stages (a branch, e.g. completed | failed). */
export const flowSchema = z.object({
  title: nonEmpty,
  description: z.string().optional(),
  /** Show a pulsing "live" connection indicator (e.g. a socket stream). */
  live: z.boolean(),
  liveLabel: z.string().optional(),
  stages: z.array(z.union([flowStageSchema, z.array(flowStageSchema).min(2)])).min(2),
});

export const dashboardSchema = z.object({
  title: nonEmpty,
  window: nonEmpty,
  metricIds: z.array(slug).min(1),
  flow: flowSchema.optional(),
});

/* -------------------------------------------------------------------- diagram */

export const diagramNodeKinds = [
  "client",
  "gateway",
  "service",
  "worker",
  "database",
  "cache",
  "queue",
  "external",
] as const;

export const diagramSchema = z
  .object({
    nodes: z
      .array(
        z.object({
          id: slug,
          label: nonEmpty.max(18, "node labels are capped at 18 chars so they fit the node box"),
          sublabel: z.string().max(20, "node sublabels are capped at 20 chars so they fit the node box").optional(),
          kind: z.enum(diagramNodeKinds),
          /** Grid position; fractional values are fine. */
          col: z.number().min(0),
          row: z.number().min(0),
          /** The request fails on arrival: the node shakes once and glows red. */
          fails: z.boolean().optional(),
        }),
      )
      .min(2),
    edges: z.array(
      z.object({
        from: slug,
        to: slug,
        label: z.string().optional(),
        dashed: z.boolean().optional(),
        /** Bow the connector so a packet swings across instead of travelling flat. */
        arc: z.boolean().optional(),
      }),
    ),
    groups: z
      .array(
        z.object({
          id: slug,
          label: nonEmpty,
          kind: z.enum(["container", "cloud", "boundary"]),
          /** Node ids or ids of other (nested) groups. */
          contains: z.array(slug).min(1),
        }),
      )
      .optional(),
    /** Node ids visited by one request, in order — including the way back. */
    request: z.array(slug).min(2),
    caption: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    const ids = new Set<string>();
    d.nodes.forEach((n, i) => {
      if (ids.has(n.id)) ctx.addIssue({ code: "custom", message: `duplicate node id "${n.id}"`, path: ["nodes", i, "id"] });
      ids.add(n.id);
    });
    const hasEdge = (a: string, b: string) =>
      d.edges.some((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
    d.edges.forEach((e, i) => {
      for (const end of ["from", "to"] as const)
        if (!ids.has(e[end]))
          ctx.addIssue({ code: "custom", message: `unknown node "${e[end]}"`, path: ["edges", i, end] });
    });
    d.request.forEach((id, i) => {
      if (!ids.has(id)) ctx.addIssue({ code: "custom", message: `unknown node "${id}"`, path: ["request", i] });
      const prev = d.request[i - 1];
      if (prev && !hasEdge(prev, id))
        ctx.addIssue({ code: "custom", message: `no edge between "${prev}" and "${id}"`, path: ["request", i] });
    });
    const groupIds = new Set(d.groups?.map((g) => g.id));
    d.groups?.forEach((g, gi) =>
      g.contains.forEach((m, mi) => {
        if (!ids.has(m) && !groupIds.has(m))
          ctx.addIssue({ code: "custom", message: `unknown node or group "${m}"`, path: ["groups", gi, "contains", mi] });
        if (m === g.id) ctx.addIssue({ code: "custom", message: "a group cannot contain itself", path: ["groups", gi] });
      }),
    );
  });

/* ------------------------------------------------------------------- projects */

const placement = z.enum(["architecture", "decision", "outcome"]);

export const blockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("flow"), placement, flow: flowSchema }),
  z.object({
    type: z.literal("metrics"),
    placement,
    title: nonEmpty,
    metricIds: z.array(slug).min(1),
  }),
]);

export const projectSchema = z.object({
  slug,
  title: nonEmpty,
  tagline: nonEmpty,
  summary: nonEmpty,
  year: z.number().int().min(1990).max(2100),
  role: nonEmpty,
  featured: z.boolean(),
  stack: z.array(nonEmpty).min(1),
  tags: z.array(nonEmpty).min(1).max(4, "cards show up to 4 tags"),
  cover: imageSchema,
  links: z.array(z.object({ kind: z.enum(["live", "source", "writeup"]), label: nonEmpty, href })),
  caseStudy: z.object({
    problem: nonEmpty,
    constraints: z.array(nonEmpty).min(1),
    architecture: diagramSchema,
    decision: z.object({ title: nonEmpty, body: nonEmpty }),
    tradeoff: z.object({ title: nonEmpty, body: nonEmpty }),
    outcome: z.object({ body: nonEmpty, metricIds: z.array(slug).optional() }),
    blocks: z.array(blockSchema),
  }),
});

/* ----------------------------------------------------------------------- site */

const sectionCopy = z.object({
  /** Short label for the header nav and section rail. */
  nav: nonEmpty,
  eyebrow: nonEmpty,
  title: nonEmpty,
  description: z.string().optional(),
  /** Header target. A page path, or a homepage anchor such as `/#work`. */
  href: href,
});

export const toolSchema = z.object({
  slug,
  title: nonEmpty,
  summary: nonEmpty,
  /** What changed for the person using it. */
  outcome: nonEmpty,
  stack: z.array(nonEmpty),
  links: z.array(z.object({ label: nonEmpty, href })),
});

/* -------------------------------------------------------------------- stories */

/**
 * Intents the /ask agent recognises. A story listing an intent is the first
 * answer for questions with that intent.
 */
export const storyIntents = ["why-fde", "strengths", "customer", "ai", "working-style"] as const;

/** Longer answers in my own words, for the /ask agent. Written from data/info.md. */
export const storySchema = z.object({
  id: slug,
  title: nonEmpty,
  intents: z.array(z.enum(storyIntents)),
  /** Extra search terms that don't appear in the answer text. */
  tags: z.array(nonEmpty),
  /** One sentence or short paragraph per entry; the first one is the lead. */
  answer: z.array(nonEmpty).min(1),
  links: z.array(z.object({ label: nonEmpty, href })),
});

export const siteSchema = z.object({
  sections: z.object({
    ask: sectionCopy,
    work: sectionCopy,
    tools: sectionCopy,
    metrics: sectionCopy,
    experience: sectionCopy,
    skills: sectionCopy,
    live: sectionCopy,
    resume: sectionCopy,
    contact: sectionCopy,
  }),
  footer: z.object({ note: nonEmpty }),
});

/* ---------------------------------------------------------------------- types */

export type IconKey = z.infer<typeof iconKey>;
export type ImageAsset = z.infer<typeof imageSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Metric = z.infer<typeof metricSchema>;
export type Flow = z.infer<typeof flowSchema>;
export type FlowStage = z.infer<typeof flowStageSchema>;
export type Dashboard = z.infer<typeof dashboardSchema>;
export type Diagram = z.infer<typeof diagramSchema>;
export type DiagramNode = Diagram["nodes"][number];
export type Block = z.infer<typeof blockSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type Story = z.infer<typeof storySchema>;
export type StoryIntent = (typeof storyIntents)[number];
export type Site = z.infer<typeof siteSchema>;
