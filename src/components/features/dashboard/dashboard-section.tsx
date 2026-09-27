import { SectionHeading } from "@/components/features/section-heading";
import { FlowDiagram } from "@/components/features/metrics/flow-diagram";
import { MetricGrid } from "@/components/features/metrics/metric-card";
import { content, getMetrics } from "@/content";

/** The observability-style panel. Everything it shows is `dashboard` in metrics.ts. */
export function DashboardSection() {
  const { dashboard, site } = content;
  const tiles = getMetrics(dashboard.metricIds);
  return (
    <section id="metrics" aria-labelledby="metrics-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="metrics-title" copy={site.sections.metrics} />
      <div className="mt-12 overflow-hidden rounded-xl border border-border bg-bg-subtle shadow-panel">
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-surface-3" />
            <span className="size-2.5 rounded-full bg-surface-3" />
            <span className="size-2.5 rounded-full bg-surface-3" />
          </span>
          <p className="font-mono text-xs text-fg">{dashboard.title}</p>
          <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
            {dashboard.window}
          </span>
        </div>
        <div className="p-3 sm:p-4">
          <MetricGrid metrics={tiles} />
          {dashboard.flow && <FlowDiagram flow={dashboard.flow} className="mt-3 sm:mt-4" />}
        </div>
      </div>
    </section>
  );
}
