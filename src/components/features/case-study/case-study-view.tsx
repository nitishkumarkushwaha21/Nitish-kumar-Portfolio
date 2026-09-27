import { SystemDiagram } from "@/components/features/diagram/system-diagram";
import { MetricGrid } from "@/components/features/metrics/metric-card";
import { metrics } from "@/content/metrics";
import type { Project } from "@/content/schema";
import { CaseStudyBlocks } from "./blocks";
import { CaseStudyHeader, FadeIn } from "./case-study-header";
import { SectionNav, type NavSection } from "./section-nav";

/**
 * One renderer for both the statically generated page and the overlay.
 * Imports only raw content (never the validating index), so it can run on
 * either side of the server/client boundary.
 */
export function CaseStudyView({ project, inDialog = false }: { project: Project; inDialog?: boolean }) {
  const cs = project.caseStudy;
  const id = (s: string) => `${project.slug}-${s}`;
  const sections: NavSection[] = [
    { id: id("problem"), label: "Problem" },
    { id: id("constraints"), label: "Constraints" },
    { id: id("architecture"), label: "Architecture" },
    { id: id("decision"), label: "Key decision" },
    { id: id("tradeoff"), label: "Trade-off" },
    { id: id("outcome"), label: "Outcome" },
  ];
  const outcomeMetrics = (cs.outcome.metricIds ?? []).flatMap((mid) => metrics.filter((m) => m.id === mid));

  return (
    <article className="container-page">
      <CaseStudyHeader project={project} inDialog={inDialog} />

      <FadeIn className="mt-16 grid gap-12 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-16">
        <SectionNav sections={sections} />
        <div className="flex min-w-0 flex-col gap-20">
          <Section id={id("problem")} n={1} label="Problem">
            <p className="max-w-3xl text-lg leading-relaxed text-fg sm:text-xl">{cs.problem}</p>
          </Section>

          <Section id={id("constraints")} n={2} label="Constraints">
            <ul className="grid gap-3 sm:grid-cols-2">
              {cs.constraints.map((c) => (
                <li key={c} className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-fg-muted">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {c}
                </li>
              ))}
            </ul>
          </Section>

          <Section id={id("architecture")} n={3} label="Architecture">
            <div className="overflow-x-auto rounded-xl border border-border bg-bg-subtle p-4 sm:p-6">
              <SystemDiagram
                diagram={cs.architecture}
                title={`${project.title} architecture`}
                mode="loop"
                className="min-w-[640px]"
              />
            </div>
            <CaseStudyBlocks blocks={cs.blocks} placement="architecture" />
          </Section>

          <Section id={id("decision")} n={4} label="Key decision">
            <h3 className="text-h3 font-semibold">{cs.decision.title}</h3>
            <p className="mt-3 max-w-3xl leading-relaxed text-fg-muted">{cs.decision.body}</p>
            <CaseStudyBlocks blocks={cs.blocks} placement="decision" />
          </Section>

          <Section id={id("tradeoff")} n={5} label="Trade-off">
            <div className="rounded-xl border border-dashed border-border-strong p-5 sm:p-6">
              <h3 className="text-h3 font-semibold">{cs.tradeoff.title}</h3>
              <p className="mt-3 max-w-3xl leading-relaxed text-fg-muted">{cs.tradeoff.body}</p>
            </div>
          </Section>

          <Section id={id("outcome")} n={6} label="Outcome">
            <p className="max-w-3xl text-lg leading-relaxed">{cs.outcome.body}</p>
            {outcomeMetrics.length > 0 && <MetricGrid metrics={outcomeMetrics} className="mt-8" />}
            <CaseStudyBlocks blocks={cs.blocks} placement="outcome" />
          </Section>

          <footer className="border-t border-border pt-8">
            <p className="font-mono text-xs text-fg-muted">Stack</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs">
                  {s}
                </li>
              ))}
            </ul>
          </footer>
        </div>
      </FadeIn>
    </article>
  );
}

function Section({ id, n, label, children }: { id: string; n: number; label: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <h2 id={`${id}-h`} className="mb-5 flex items-center gap-3 font-mono text-xs text-fg-muted">
        <span className="text-accent-text">{String(n).padStart(2, "0")}</span>
        {label}
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </h2>
      {children}
    </section>
  );
}
