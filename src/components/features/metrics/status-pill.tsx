import type { Metric } from "@/content/schema";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Status = NonNullable<Metric["status"]>;

const tone = { ok: "ok", warn: "warn", error: "error", neutral: "neutral" } as const;
const dot = { ok: "bg-ok", warn: "bg-warn", error: "bg-err", neutral: "bg-fg-subtle" } as const;

/** SLO-style status pill. The dot pulses only for "ok"/"error" (live signals), never under reduced motion. */
export function StatusPill({ status, className }: { status: Status; className?: string }) {
  return (
    <Badge tone={tone[status.tone]} className={className}>
      <span className="relative flex size-1.5" aria-hidden="true">
        {(status.tone === "ok" || status.tone === "error") && (
          <span className={cn("absolute inset-0 animate-pulse-ring rounded-full motion-reduce:hidden", dot[status.tone])} />
        )}
        <span className={cn("relative size-1.5 rounded-full", dot[status.tone])} />
      </span>
      {status.label}
    </Badge>
  );
}
