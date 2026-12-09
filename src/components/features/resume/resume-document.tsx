import Link from "next/link";
import { Button } from "@/components/ui/button";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { resumeRoles, type ResumeRoleId } from "@/content/resume";
import { site } from "@/content/site";
import { formatYearMonth } from "@/lib/utils";

export function ResumeDocument({ roleId }: { roleId: ResumeRoleId }) {
  const role = resumeRoles[roleId];
  const copy = site.sections.resume;
  const work = experience.filter((entry) => entry.kind === "work");
  const education = experience.filter((entry) => entry.kind === "education");
  const selectedProjects = role.projectSlugs.flatMap((slug) => projects.filter((project) => project.slug === slug));
  const profileLinks = profile.links.filter((link) => ["github", "linkedin", "leetcode"].includes(link.id));

  return (
    <article className="container-page py-16 sm:py-20">
      <header className="max-w-3xl">
        <p className="eyebrow">{copy.eyebrow} · {role.label}</p>
        <h1 className="mt-3 text-h1 font-semibold">{profile.name}</h1>
        <p className="mt-4 text-xl font-medium leading-snug text-fg">{role.headline}</p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">{role.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-fg-muted">
          <li>{profile.location}</li>
          <li>
            <a href={`mailto:${profile.email}`} className="hover:text-fg">
              {profile.email}
            </a>
          </li>
          {profile.phone && (
            <li>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="hover:text-fg">
                {profile.phone}
              </a>
            </li>
          )}
          {profileLinks.map((link) => (
            <li key={link.id}>
              <a href={link.href} target="_blank" rel="noreferrer" className="hover:text-fg">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <nav aria-label="Résumé version" className="flex rounded-lg border border-border bg-surface p-0.5">
            {(Object.keys(resumeRoles) as ResumeRoleId[]).map((id) => (
              <Link
                key={id}
                href={`/resume?role=${id}`}
                aria-current={id === roleId ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 font-mono text-xs ${id === roleId ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"}`}
              >
                {resumeRoles[id].label}
              </Link>
            ))}
          </nav>
          <Button asChild variant="primary">
            <a href={role.pdf.href} download={role.pdf.filename}>
              Download {role.label} résumé
            </a>
          </Button>
        </div>
      </header>

      <section aria-labelledby="resume-impact" className="mt-10 max-w-4xl">
        <h2 id="resume-impact" className="font-mono text-xs uppercase tracking-wide text-fg-muted">
          Selected impact
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          {role.proofPoints.map((point) => (
            <div key={point.label} className="rounded-lg border border-border bg-surface p-4">
              <dt className="text-xs leading-relaxed text-fg-muted">{point.label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{point.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="resume-experience" className="mt-12 max-w-4xl">
        <h2 id="resume-experience" className="text-h2 font-semibold">
          Experience
        </h2>
        <ol className="mt-6 flex flex-col gap-7">
          {work.map((job) => {
            const highlights = (role.experienceHighlights[job.id] ?? []).map((index) => job.highlights[index]);
            if (highlights.length === 0) return null;

            return (
              <li key={job.id}>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-lg font-semibold">
                    {job.title} <span className="font-normal text-fg-muted">· {job.organization}</span>
                  </h3>
                  <p className="font-mono text-xs text-fg-muted">
                    {formatYearMonth(job.start)} — {formatYearMonth(job.end)}
                  </p>
                </div>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
                  {highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="resume-projects" className="mt-12 max-w-4xl">
        <h2 id="resume-projects" className="text-h2 font-semibold">
          Selected projects
        </h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {selectedProjects.map((project) => (
            <li key={project.slug} className="rounded-lg border border-border bg-surface p-4">
              <h3 className="font-semibold">
                <Link href={`/work/${project.slug}`} className="hover:text-accent-text">
                  {project.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{project.summary}</p>
              <p className="mt-3 font-mono text-xs text-fg-subtle">{project.stack.slice(0, 5).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </section>

      {education.length > 0 && (
        <section aria-labelledby="resume-education" className="mt-12 max-w-4xl">
          <h2 id="resume-education" className="text-h2 font-semibold">
            Education
          </h2>
          <ul className="mt-5 flex flex-col gap-5">
            {education.map((school) => (
              <li key={school.id}>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="font-semibold">{school.title}</h3>
                  <p className="font-mono text-xs text-fg-muted">
                    {formatYearMonth(school.start)} — {formatYearMonth(school.end)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-fg-muted">
                  {school.organization} · {school.summary}
                </p>
                {school.highlights.filter((highlight) => highlight.startsWith("Anthropic certification:")).map((highlight) => (
                  <p key={highlight} className="mt-2 text-sm leading-relaxed text-fg-muted">
                    {highlight}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="resume-skills" className="mt-12 max-w-4xl">
        <h2 id="resume-skills" className="text-h2 font-semibold">
          Skills
        </h2>
        <ul className="mt-5 flex flex-col gap-2">
          {role.skillGroups.map((group) => (
            <li key={group.label} className="text-sm leading-relaxed">
              <span className="font-medium">{group.label}: </span>
              <span className="text-fg-muted">{group.items.join(", ")}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
