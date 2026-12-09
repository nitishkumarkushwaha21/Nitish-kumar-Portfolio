/**
 * Validated content — import from "@/content" in Server Components.
 *
 * Validation runs once at module load, which happens during `next build`
 * (and in `npm run content:check`). Malformed content fails the build with
 * every problem listed at once, each with its file and exact path.
 *
 * Client Components import the individual data files (e.g. "@/content/projects")
 * instead, so Zod never reaches the browser.
 */
import { z } from "zod";
import { experience } from "./experience";
import { dashboard, metrics } from "./metrics";
import { profile } from "./profile";
import { projects } from "./projects";
import {
  dashboardSchema,
  experienceSchema,
  metricSchema,
  profileSchema,
  projectSchema,
  siteSchema,
  skillGroupSchema,
  storySchema,
  toolSchema,
  type Project,
} from "./schema";
import { resumeRoles } from "./resume";
import { site } from "./site";
import { skills } from "./skills";
import { stories } from "./stories";
import { tools } from "./tools";

type Issue = { file: string; path: string; message: string };

function formatPath(path: ReadonlyArray<PropertyKey>): string {
  return path.reduce<string>(
    (acc, key) => (typeof key === "number" ? `${acc}[${key}]` : acc ? `${acc}.${String(key)}` : String(key)),
    "",
  );
}

function check<T>(file: string, root: string, schema: z.ZodType<T>, data: unknown, issues: Issue[]) {
  const result = schema.safeParse(data);
  if (!result.success) {
    for (const issue of result.error.issues) {
      issues.push({ file, path: formatPath([root, ...issue.path]), message: issue.message });
    }
  }
}

function uniqueIds(file: string, root: string, items: readonly { id?: string; slug?: string }[], issues: Issue[]) {
  const seen = new Set<string>();
  items.forEach((item, i) => {
    const id = item.slug ?? item.id;
    if (!id) return;
    if (seen.has(id)) issues.push({ file, path: `${root}[${i}]`, message: `duplicate id "${id}"` });
    seen.add(id);
  });
}

export function validateContent() {
  const issues: Issue[] = [];

  check("profile.ts", "profile", profileSchema, profile, issues);
  check("site.ts", "site", siteSchema, site, issues);
  check("skills.ts", "skills", z.array(skillGroupSchema), skills, issues);
  check("experience.ts", "experience", z.array(experienceSchema), experience, issues);
  check("metrics.ts", "metrics", z.array(metricSchema), metrics, issues);
  check("metrics.ts", "dashboard", dashboardSchema, dashboard, issues);
  check("projects.ts", "projects", z.array(projectSchema).min(1), projects, issues);
  check("tools.ts", "tools", z.array(toolSchema), tools, issues);
  check("stories.ts", "stories", z.array(storySchema), stories, issues);

  uniqueIds("projects.ts", "projects", projects, issues);
  uniqueIds("tools.ts", "tools", tools, issues);
  uniqueIds("stories.ts", "stories", stories, issues);
  uniqueIds("metrics.ts", "metrics", metrics, issues);
  uniqueIds("skills.ts", "skills", skills, issues);
  uniqueIds("experience.ts", "experience", experience, issues);
  uniqueIds("profile.ts", "profile.links", profile.links, issues);
  // Experience results must quote their own entry, or the page would silently bold nothing.
  experience.forEach((e, ei) =>
    e.results?.forEach((phrase, ri) => {
      if (![e.summary, ...e.highlights].some((t) => t.includes(phrase))) {
        issues.push({ file: "experience.ts", path: `experience[${ei}].results[${ri}]`, message: `"${phrase}" is not in this entry's summary or highlights` });
      }
    }),
  );

  // Cross-file references.
  const metricIds = new Set(metrics.map((m) => m.id));
  const projectSlugs = new Set(projects.map((p) => p.slug));
  const ref = (file: string, path: string, id: string, set: Set<string>, what: string) => {
    if (!set.has(id)) issues.push({ file, path, message: `unknown ${what} "${id}" (known: ${[...set].join(", ")})` });
  };

  for (const role of Object.values(resumeRoles)) {
    if (!role.pdf.href.startsWith("/") || !role.pdf.href.endsWith(".pdf")) {
      issues.push({ file: "resume.ts", path: `resumeRoles.${role.id}.pdf.href`, message: "must be a site-relative PDF path" });
    }
    for (const [experienceId, indexes] of Object.entries(role.experienceHighlights)) {
      const entry = experience.find((item) => item.id === experienceId && item.kind === "work");
      if (!entry) {
        issues.push({
          file: "resume.ts",
          path: `resumeRoles.${role.id}.experienceHighlights.${experienceId}`,
          message: `unknown work experience "${experienceId}"`,
        });
        continue;
      }
      indexes.forEach((index, i) => {
        if (!Number.isInteger(index) || index < 0 || index >= entry.highlights.length) {
          issues.push({
            file: "resume.ts",
            path: `resumeRoles.${role.id}.experienceHighlights.${experienceId}[${i}]`,
            message: `highlight index must be between 0 and ${entry.highlights.length - 1}`,
          });
        }
      });
    }
    role.projectSlugs.forEach((slug, i) => {
      ref("resume.ts", `resumeRoles.${role.id}.projectSlugs[${i}]`, slug, projectSlugs, "project");
    });
  }

  ref("profile.ts", "profile.hero.diagramProject", profile.hero.diagramProject, projectSlugs, "project");
  stories.forEach((s, si) =>
    s.links.forEach((l, li) => {
      const slug = /^\/work\/([^/?#]+)/.exec(l.href)?.[1];
      if (slug) ref("stories.ts", `stories[${si}].links[${li}].href`, slug, projectSlugs, "project");
    }),
  );
  dashboard.metricIds.forEach((id, i) => ref("metrics.ts", `dashboard.metricIds[${i}]`, id, metricIds, "metric"));
  projects.forEach((p, pi) => {
    const cs: Project["caseStudy"] = p.caseStudy;
    cs.outcome.metricIds?.forEach((id, i) =>
      ref("projects.ts", `projects[${pi}].caseStudy.outcome.metricIds[${i}]`, id, metricIds, "metric"),
    );
    cs.blocks.forEach((b, bi) => {
      if (b.type === "metrics")
        b.metricIds.forEach((id, i) =>
          ref("projects.ts", `projects[${pi}].caseStudy.blocks[${bi}].metricIds[${i}]`, id, metricIds, "metric"),
        );
    });
  });

  if (issues.length > 0) {
    const lines = issues.map((i) => `  ✖ src/content/${i.file} → ${i.path}\n      ${i.message}`);
    throw new Error(`Invalid content (${issues.length} issue${issues.length === 1 ? "" : "s"}):\n${lines.join("\n")}`);
  }

  return { profile, site, skills, experience, metrics, dashboard, projects, tools, stories } as const;
}

export const content = validateContent();

export const getProject = (slug: string) => content.projects.find((p) => p.slug === slug);
export const getMetrics = (ids: readonly string[]) =>
  ids.flatMap((id) => content.metrics.filter((m) => m.id === id));
