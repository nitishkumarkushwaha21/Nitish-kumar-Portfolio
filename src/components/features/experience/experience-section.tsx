import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { formatYearMonth } from "@/lib/utils";
import { TimelineRail } from "./timeline-rail";

function HighlightList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 flex max-w-2xl flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
          <span aria-hidden="true" className="mt-2 h-px w-3 shrink-0 bg-border-strong" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ExperienceSection() {
  const { experience, site } = content;
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="experience-title" copy={site.sections.experience} />
      <TimelineRail className="mt-12">
        <ol className="flex flex-col">
          {experience.map((e) => (
            <li key={e.id} data-timeline-item className="relative grid gap-2 pb-12 pl-8 last:pb-0 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10 md:pl-10">
              <span
                aria-hidden="true"
                data-timeline-dot
                className="absolute top-1.5 left-0 size-[11px] -translate-x-1/2 rounded-full border-2 border-border-strong bg-bg transition-colors duration-300 data-[active=true]:border-accent data-[active=true]:bg-accent"
              />
              <p className="font-mono text-xs text-fg-muted md:pt-0.5">
                <time dateTime={e.start}>{formatYearMonth(e.start)}</time> —{" "}
                {e.end === "present" ? "Present" : <time dateTime={e.end}>{formatYearMonth(e.end)}</time>}
                <span className="mt-1 block text-fg-subtle">{e.location}</span>
              </p>
              <div className="min-w-0">
                <h3 className="text-h3 font-semibold">
                  {e.title}{" "}
                  <span className="text-fg-muted">
                    ·{" "}
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noreferrer" className="underline decoration-border-strong underline-offset-4 hover:text-fg hover:decoration-accent">
                        {e.organization}
                      </a>
                    ) : (
                      e.organization
                    )}
                  </span>
                </h3>
                <p className="mt-2 max-w-2xl text-fg-muted">{e.summary}</p>
                {e.groups && e.groups.length > 0 ? (
                  <div className="mt-4 flex max-w-2xl flex-col gap-5">
                    {e.groups.map((group) => (
                      <div key={group.label}>
                        <h4 className="font-mono text-[11px] tracking-wide text-fg-subtle uppercase">{group.label}</h4>
                        <HighlightList items={group.highlights} />
                      </div>
                    ))}
                  </div>
                ) : (
                  e.highlights.length > 0 && <HighlightList items={e.highlights} />
                )}
                {e.stack.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
                    {e.stack.map((s) => (
                      <li key={s} className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-fg-muted">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </TimelineRail>
    </section>
  );
}
