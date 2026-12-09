import { ArrowUpRight, Star } from "lucide-react";
import type { ReactNode } from "react";
import { Heatmap } from "@/components/features/charts/heatmap";
import { LineChart } from "@/components/features/charts/line-chart";
import { SegmentedBar } from "@/components/features/charts/segmented-bar";
import { CountUp } from "@/components/features/metrics/count-up";
import type { GitHubData, IntegrationResult, LeetCodeData } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import { RelativeTime } from "./relative-time";

function Panel({ result, handle, href, children }: { result: IntegrationResult<unknown>; handle: string; href?: string; children: ReactNode }) {
  const live = result.status === "live";
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface" aria-labelledby={`${result.id}-h`}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h3 id={`${result.id}-h`} className="flex items-center gap-2 text-sm font-semibold">
          {result.label}
          {/* Live only: the fallback's handle is a placeholder, so it must not link anywhere. */}
          {live && href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-0.5 rounded font-mono text-xs font-normal text-fg-muted transition-colors hover:text-fg"
            >
              {handle}
              <span className="sr-only"> (open on {result.label})</span>
              <ArrowUpRight className="size-3 text-fg-subtle transition-colors group-hover:text-accent-text" aria-hidden="true" />
            </a>
          ) : (
            <span className="font-mono text-xs font-normal text-fg-muted">{handle}</span>
          )}
        </h3>
        <p
          className={cn("flex items-center gap-2 rounded-full border px-2.5 py-0.5 font-mono text-[11px]", live ? "border-transparent bg-ok-soft text-ok" : "border-border text-fg-muted")}
          title={result.reason}
        >
          <span className="relative flex size-1.5" aria-hidden="true">
            {live && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-ok" />}
            <span className={cn("relative size-1.5 rounded-full", live ? "bg-ok" : "bg-fg-subtle")} />
          </span>
          {live ? "live · updated " : "fallback · snapshot "}
          <RelativeTime iso={result.updatedAt} />
        </p>
      </header>
      <div className="flex flex-1 flex-col gap-7 p-5">{children}</div>
      {!live && result.reason && (
        <p className="border-t border-border px-5 py-2 font-mono text-[10px] text-fg-subtle">fallback reason: {result.reason}</p>
      )}
    </article>
  );
}

function Stat({ label, value, suffix, prefix, decimals }: { label: string; value: number | null; suffix?: string; prefix?: string; decimals?: number }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] tracking-wide text-fg-muted uppercase">{label}</p>
      <p className="mt-1 text-xl font-medium">{value === null ? <span className="font-mono text-fg-subtle">—</span> : <CountUp metric={{ value, suffix, prefix, decimals, locale: "en-US" }} />}</p>
    </div>
  );
}

export function LeetCodePanel({ result }: { result: IntegrationResult<LeetCodeData> }) {
  const d = result.data;
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}% of ${b.toLocaleString("en-US")}` : undefined);
  // The fallback holds résumé floors ("430+"), not exact counts, and has no chart data.
  const atLeast = result.status === "fallback" ? "+" : undefined;
  const hasSplit = d.solved.easy + d.solved.medium + d.solved.hard > 0;
  return (
    <Panel result={result} handle={`@${d.username}`} href={`https://leetcode.com/u/${encodeURIComponent(d.username)}/`}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Solved" value={d.solved.total} suffix={atLeast} />
        <Stat label="Rating" value={d.contest.rating} />
        <Stat label="Contests" value={d.contest.attended} suffix={atLeast} />
        <Stat label="Top" value={d.contest.topPercentage} suffix="%" decimals={1} />
      </div>
      {hasSplit && (
        <div>
          <p className="mb-3 font-mono text-[11px] text-fg-muted">difficulty split</p>
          <SegmentedBar
            label="Problems solved by difficulty"
            segments={[
              { label: "Easy", value: d.solved.easy, color: "var(--seq-1)", detail: pct(d.solved.easy, d.available.easy) },
              { label: "Medium", value: d.solved.medium, color: "var(--seq-2)", detail: pct(d.solved.medium, d.available.medium) },
              { label: "Hard", value: d.solved.hard, color: "var(--seq-3)", detail: pct(d.solved.hard, d.available.hard) },
            ]}
          />
        </div>
      )}
      {d.contest.history.length > 0 && (
        <div>
          <p className="mb-2 font-mono text-[11px] text-fg-muted">contest rating</p>
          <LineChart
            label="Contest rating over time"
            valueLabel="Rating"
            points={d.contest.history.map((h) => ({ date: h.date, value: h.rating, label: h.title }))}
          />
        </div>
      )}
      {d.calendar.length > 0 && (
        <div>
          <p className="mb-2 font-mono text-[11px] text-fg-muted">
            submissions · {d.activeDays} active days · longest submission streak {d.longestStreak}d
          </p>
          <Heatmap
            days={d.calendar}
            unit={["submission", "submissions"]}
            label={`LeetCode submissions over the last year: ${d.activeDays} active days, longest submission streak ${d.longestStreak} days.`}
          />
        </div>
      )}
    </Panel>
  );
}

export function GitHubPanel({ result }: { result: IntegrationResult<GitHubData> }) {
  const d = result.data;
  return (
    <Panel result={result} handle={`@${d.username}`} href={`https://github.com/${encodeURIComponent(d.username)}`}>
      <div className="grid grid-cols-3 gap-4">
        <Stat label="Contributions" value={d.totalContributions} />
        <Stat label="Repos" value={d.publicRepos} />
        <Stat label="Followers" value={d.followers} />
      </div>
      <div>
        <p className="mb-2 font-mono text-[11px] text-fg-muted">contributions · last year</p>
        <Heatmap
          days={d.calendar}
          unit={["contribution", "contributions"]}
          label={`GitHub contributions over the last year: ${d.totalContributions} total.`}
        />
      </div>
      <div>
        <p className="mb-3 font-mono text-[11px] text-fg-muted">
          top languages · {d.languageBasis === "bytes" ? "by bytes" : "by repository"}
        </p>
        <SegmentedBar
          label={d.languageBasis === "bytes" ? "Languages across public repositories, by bytes" : "Primary language of each public repository"}
          unit="percent"
          segments={d.languages.map((l, i) => ({
            label: l.name,
            value: l.share,
            color: l.name === "Other" ? "var(--series-other)" : `var(--series-${i + 1})`,
          }))}
        />
      </div>
      <div>
        <p className="mb-3 font-mono text-[11px] text-fg-muted">{d.reposKind === "pinned" ? "pinned" : "recently pushed"}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {d.pinned.slice(0, 4).map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer" className="block h-full rounded-lg border border-border bg-bg-subtle p-3 transition-colors hover:border-border-strong">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs text-fg">{r.name}</span>
                  <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-fg-muted">
                    <Star className="size-3" aria-hidden="true" />
                    <span className="sr-only">stars:</span>
                    {r.stars}
                  </span>
                </span>
                {r.description && <span className="mt-1 line-clamp-2 block text-xs text-fg-muted">{r.description}</span>}
                {r.language && <span className="mt-2 block font-mono text-[10px] text-fg-subtle">{r.language}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
