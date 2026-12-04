import Link from "next/link";
import { Button } from "@/components/ui/button";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { resumeRoles, type ResumeRoleId } from "@/content/resume";
import { site } from "@/content/site";
import { skills } from "@/content/skills";
import { formatYearMonth } from "@/lib/utils";

/** One HTML résumé. The role switch changes the headline, the focus lines, and which PDF downloads. */
export function ResumeDocument({ roleId }: { roleId: ResumeRoleId }) {
  const role = resumeRoles[roleId];
  const copy = site.sections.resume;
  const work = experience.filter((entry) => entry.kind === "work");
  const education = experience.filter((entry) => entry.kind === "education");

  return (
    <article className="container-page py-16 sm:py-20">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mt-3 text-h1 font-semibold">{profile.name}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-snug text-fg">{role.headline}</p>
      {copy.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">{copy.description}</p>}

      <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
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
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Résumé" className="flex rounded-lg border border-border bg-surface p-0.5">
          {(Object.keys(resumeRoles) as ResumeRoleId[]).map((id) => (
            <Link
              key={id}
              href={`/resume?role=${id}`}
              role="radio"
              aria-checked={id === roleId}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] ${id === roleId ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"}`}
            >
              {resumeRoles[id].label}
            </Link>
          ))}
        </div>
        <Button asChild variant="primary">
          <a href={role.pdf.href} download={role.pdf.filename}>
            Download {role.label} PDF
          </a>
        </Button>
      </div>

      <section aria-labelledby="resume-focus" className="mt-12 max-w-3xl">
        <h2 id="resume-focus" className="font-mono text-xs text-fg-muted">
          For this role
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed">
          {role.focus.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="resume-experience" className="mt-14">
        <h2 id="resume-experience" className="text-h2 font-semibold">
          Experience
        </h2>
        <ol className="mt-8 flex max-w-3xl flex-col gap-10">
          {work.map((job) => (
            <li key={job.id}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-lg font-semibold">{job.title}</h3>
                <p className="font-mono text-xs text-fg-muted">
                  {formatYearMonth(job.start)} — {formatYearMonth(job.end)}
                </p>
              </div>
              <p className="mt-1 text-sm text-fg-muted">
                {job.organization}
                {job.location ? ` · ${job.location}` : ""}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{job.summary}</p>
              {job.highlights.length > 0 && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
                  {job.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </section>

      {education.length > 0 && (
        <section aria-labelledby="resume-education" className="mt-14">
          <h2 id="resume-education" className="text-h2 font-semibold">
            Education
          </h2>
          <ol className="mt-8 flex max-w-3xl flex-col gap-8">
            {education.map((school) => (
              <li key={school.id}>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-lg font-semibold">{school.title}</h3>
                  <p className="font-mono text-xs text-fg-muted">
                    {formatYearMonth(school.start)} — {formatYearMonth(school.end)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-fg-muted">
                  {school.organization}
                  {school.location ? ` · ${school.location}` : ""}
                </p>
                <p className="mt-3 text-sm leading-relaxed">{school.summary}</p>
                {school.highlights.length > 0 && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
                    {school.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="resume-skills" className="mt-14">
        <h2 id="resume-skills" className="text-h2 font-semibold">
          Skills
        </h2>
        <ul className="mt-8 flex max-w-3xl flex-col gap-4">
          {skills.map((group) => (
            <li key={group.id} className="text-sm leading-relaxed">
              <span className="font-medium">{group.label}. </span>
              <span className="text-fg-muted">
                {group.skills.map((skill) => ("note" in skill && skill.note ? `${skill.name} (${skill.note})` : skill.name)).join(", ")}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
