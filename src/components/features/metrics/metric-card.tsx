import type { Metric } from "@/content/schema";
import { cn } from "@/lib/utils";
import { CountUp } from "./count-up";
import { Sparkline } from "./sparkline";
import { StatusPill } from "./status-pill";

/** One observability-style tile. Renders whatever the metric config provides — nothing is required beyond label + value. */
export function MetricCard({ metric, className }: { metric: Metric; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3 bg-surface p-4 sm:p-5", className)}>
      <p className="truncate font-mono text-[11px] tracking-wide text-fg-muted uppercase">{metric.label}</p>
      <p className="text-[2rem] leading-none font-medium tracking-tight text-fg">
        <CountUp metric={metric} />
      </p>
      <div className="mt-auto min-h-10">
        {metric.trend ? (
          <Sparkline data={metric.trend} label={`${metric.label} trend${metric.trendLabel ? `, ${metric.trendLabel}` : ""}`} />
        ) : metric.status ? (
          <div className="flex h-10 items-end">
            <StatusPill status={metric.status} />
          </div>
        ) : null}
      </div>
      {metric.trend && metric.trendLabel && <p className="-mt-1 font-mono text-[10px] text-fg-subtle">{metric.trendLabel}</p>}
      {metric.trend && metric.status && <StatusPill status={metric.status} className="self-start" />}
      {metric.description && <p className="text-xs leading-relaxed text-fg-muted">{metric.description}</p>}
    </div>
  );
}

/** Tiles separated by 1px hairlines, like a dashboard grid. */
export function MetricGrid({ metrics, className }: { metrics: readonly Metric[]; className?: string }) {
  const cols = metrics.length >= 4 ? "lg:grid-cols-4" : metrics.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <div className={cn("grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2", cols, className)}>
      {metrics.map((m) => (
        <MetricCard key={m.id} metric={m} />
      ))}
    </div>
  );
}
