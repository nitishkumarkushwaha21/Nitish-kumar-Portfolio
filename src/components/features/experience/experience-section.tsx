import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { cn, formatYearMonth } from "@/lib/utils";
import { TimelineRail } from "./timeline-rail";

type Entry = (typeof content.experience)[number];

/**
 * Sets the entry's `results` (outcomes picked by hand in content/experience.ts) in full contrast,
 * so a skimmer catches every outcome without reading the sentence. Hand-picked rather than
 * "any number": a constraint like "30 seconds" isn't a result, and "in one day" has no digits.
 */
function Emphasized({ text, phrases }: { text: string; phrases: readonly string[] }) {
  if (phrases.length === 0) return <>{text}</>;
  // Longest first, so a phrase that contains another wins.
  const escaped = [...phrases].sort((a, b) => b.length - a.length).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(new RegExp(escaped.join("|"), "g"))) {
    const start = m.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <strong key={start} className="font-medium text-fg">
        {m[0]}
      </strong>,
    );
    last = start + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** 15px at ~62 characters a line: the measure stays under 80 even in the widest column. */
const LIST = "flex max-w-[62ch] flex-col gap-2.5";

function Item({ text, phrases }: { text: string; phrases: readonly string[] }) {
  return (
    <li className="flex gap-3 text-[0.9375rem] leading-relaxed text-fg-muted">
      <span aria-hidden="true" className="mt-[0.8125rem] h-px w-3 shrink-0 bg-border-strong" />
      <span>
        <Emphasized text={text} phrases={phrases} />
      </span>
    </li>
  );
}

/**
 * Shows the first `keep` highlights; the rest fold into a native <details>, so it works without JS
 * and find-in-page still reaches hidden text. Folding a single item isn't worth a control, so two
 * or more must remain. The open/close motion is CSS (`.disclosure` in globals.css).
 */
function Highlights({
  items,
  phrases = [],
  keep = 2,
  className,
}: {
  items: readonly string[];
  phrases?: readonly string[];
  keep?: number;
  className?: string;
}) {
  const shown = items.length - keep >= 2 ? items.slice(0, keep) : items;
  const rest = items.slice(shown.length);
  return (
    <div className={className}>
      <ul className={LIST}>
        {shown.map((t) => (
          <Item key={t} text={t} phrases={phrases} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="disclosure group/more mt-2.5">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md py-0.5 pl-6 text-[13px] font-medium text-fg-muted transition-colors select-none hover:text-fg [&::-webkit-details-marker]:hidden">
            <span className="group-open/more:hidden">Show {rest.length} more</span>
            <span className="hidden group-open/more:inline">Show less</span>
            <ChevronDown className="size-3.5 transition-transform duration-300 group-open/more:rotate-180" aria-hidden="true" />
          </summary>
          <ul className={cn(LIST, "pt-2.5")}>
            {rest.map((t) => (
              <Item key={t} text={t} phrases={phrases} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Dates({ e }: { e: Entry }) {
  return (
    <p className="font-mono text-xs text-fg-muted md:pt-1">
      <time dateTime={e.start}>{formatYearMonth(e.start)}</time> —{" "}
      {e.end === "present" ? "Present" : <time dateTime={e.end}>{formatYearMonth(e.end)}</time>}
      <span className="mt-1 block text-fg-subtle">{e.location}</span>
    </p>
  );
}

function Organization({ e }: { e: Entry }) {
  return (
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
  );
}

/** Timeline grid: dates left, the work right. Education reuses it so both line up. */
const ROW = "grid gap-2 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10";

export function ExperienceSection() {
  const { experience, site } = content;
  const work = experience.filter((e) => e.kind !== "education");
  const education = experience.filter((e) => e.kind === "education");
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="experience-title" copy={site.sections.experience} />
      <TimelineRail className="mt-12">
        <ol className="flex flex-col">
          {work.map((e) => (
            <li key={e.id} data-timeline-item className={cn(ROW, "relative pb-14 pl-8 last:pb-0 md:pl-10")}>
              <span
                aria-hidden="true"
                data-timeline-dot
                className="absolute top-1.5 left-0 size-[11px] -translate-x-1/2 rounded-full border-2 border-border-strong bg-bg transition-colors duration-300 data-[active=true]:border-accent data-[active=true]:bg-accent"
              />
              <Dates e={e} />
              <div className="min-w-0">
                <h3 className="text-h3 font-semibold">
                  {e.title} <Organization e={e} />
                </h3>
                <p className="mt-2 max-w-[62ch] text-fg-muted">{e.summary}</p>
                {e.groups && e.groups.length > 0 ? (
                  <div className="mt-6 flex flex-col gap-6">
                    {e.groups.map((group) => (
                      <div key={group.label}>
                        {/* Body size, semibold: a heading must not be smaller than the bullets under it. */}
                        <h4 className="text-[0.9375rem] font-semibold text-fg">{group.label}</h4>
                        <Highlights items={group.highlights} phrases={e.results} className="mt-2.5" />
                      </div>
                    ))}
                  </div>
                ) : (
                  e.highlights.length > 0 && <Highlights items={e.highlights} phrases={e.results} className="mt-4" />
                )}
                {e.stack.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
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

      {education.length > 0 && (
        <div className="mt-16 border-t border-border pt-10 pl-8 md:pl-10">
          <h3 className="text-[13px] font-medium text-fg">Education</h3>
          <ul className="mt-4 flex flex-col gap-8">
            {education.map((e) => (
              <li key={e.id} className={ROW}>
                <Dates e={e} />
                <div className="min-w-0">
                  <h4 className="text-base font-semibold">
                    {e.title} <Organization e={e} />
                  </h4>
                  <p className="mt-1 text-fg-muted">
                    <Emphasized text={e.summary} phrases={e.results ?? []} />
                  </p>
                  {e.highlights.length > 0 && <Highlights items={e.highlights} phrases={e.results} keep={1} className="mt-3" />}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
