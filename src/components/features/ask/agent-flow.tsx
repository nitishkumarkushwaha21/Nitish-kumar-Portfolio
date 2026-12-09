"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SOURCES, type Source } from "@/lib/ask/corpus";
import type { AskResult, StepId } from "@/lib/ask/engine";
import { FLOW_EDGES, FLOW_HEIGHT, FLOW_NODES, FLOW_WIDTH, phasesFor, type FlowNode, type FlowNodeId } from "@/lib/ask/flow";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/** Display pace per hop. The log shows the real, much shorter timings. */
export const STEP_MS = 380;

/** Browsers coarsen performance.now() to about 0.1 ms, so anything under that is shown as a bound, not as 0.00. */
function formatMs(ms: number) {
  return ms < 0.1 ? "<0.1 ms" : `${ms.toFixed(2)} ms`;
}

/** The phase after which each trace step appears in the log. */
const STEP_PHASE: Record<StepId, number> = { parse: 0, intent: 0, search: 1, fanout: 2, rank: 3, answer: 4 };

type Props = {
  /** The answer being played back; null before the first question. */
  result: AskResult | null;
  /** Called once the packet reaches Answer (immediately under reduced motion). */
  onDone?: () => void;
  /** Before any question: the sources a hovered suggestion would use, drawn as a faint route. */
  preview?: readonly Source[] | null;
  className?: string;
};

/**
 * The node workflow behind each answer. Remount it (via `key`) for every question:
 * playback state starts fresh and the effect only schedules timers.
 */
export function AgentFlow({ result, onDone, preview = null, className }: Props) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const notOnRecord = result?.status === "not-on-record";
  const fan = useMemo(() => result?.trace.find((s) => s.id === "fanout")?.hits ?? {}, [result]);
  const lit = useMemo(() => SOURCES.filter((s) => (fan[s] ?? 0) > 0), [fan]);
  const phases = useMemo(() => phasesFor(lit, notOnRecord), [lit, notOnRecord]);
  const [done, setDone] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!result) return;
    const step = reduced ? 0 : STEP_MS;
    const timers = phases.map((_, i) => window.setTimeout(() => setDone(i + 1), (i + 1) * step));
    timers.push(window.setTimeout(() => onDoneRef.current?.(), phases.length * step));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [result, reduced, phases]);

  const running = !!result && done < phases.length;
  const inFlight = running ? phases[done] : undefined;
  const completed = result ? phases.slice(0, done) : [];
  const visited = new Set<FlowNodeId>();
  for (const p of completed) {
    for (const id of p.nodes ?? []) visited.add(id);
    for (const e of p.edges) {
      visited.add(e.from);
      visited.add(e.to);
    }
  }
  const active = new Set<FlowNodeId>([...(inFlight?.nodes ?? []), ...(inFlight?.edges.map((e) => e.to) ?? [])]);
  const litEdges = new Set([...completed, ...(inFlight ? [inFlight] : [])].flatMap((p) => p.edges.map((e) => e.key)));
  const fannedOut = done >= 3;
  const warnNodes = new Set<FlowNodeId>(notOnRecord ? ["rank", "answer", "profile"] : []);
  const totalMs = result?.trace.reduce((sum, s) => sum + s.ms, 0) ?? 0;

  // Preview (idle only): the full route a hovered suggestion would take, without packets.
  const previewing = !result && !!preview && preview.length > 0;
  const previewNodes = new Set<FlowNodeId>(previewing ? ["parse", "index", ...preview, "rank", "answer"] : []);
  const previewEdges = new Set(
    previewing ? phasesFor(preview, false).flatMap((p) => p.edges.map((e) => e.key)) : [],
  );

  const nodeState = (id: FlowNodeId) => {
    const isSource = (SOURCES as readonly string[]).includes(id);
    return {
      active: active.has(id),
      visited: visited.has(id) || previewNodes.has(id),
      warn: warnNodes.has(id) && visited.has(id),
      dim: isSource && ((fannedOut && !visited.has(id)) || (previewing && !previewNodes.has(id))),
      hits: isSource && fannedOut && !notOnRecord ? (fan[id as Source] ?? 0) : 0,
    };
  };

  return (
    <figure className={cn("rounded-xl border border-border bg-surface/60 p-4", className)}>
      {/* Says what the panel is, so the graph and the log read as an explanation, not decoration. */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg">How the answer was found</p>
          <p className="mt-0.5 text-sm text-pretty text-fg-muted">
            Your question moves left to right. Badges count the passages each source matched; the log shows real timings.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-2 pt-0.5 font-mono text-xs text-fg-muted">
          <span className={cn("size-1.5 rounded-full", running ? "animate-pulse bg-accent" : result ? (notOnRecord ? "bg-warn" : "bg-ok") : "bg-border-strong")} />
          {running
            ? "retrieving…"
            : result
              ? notOnRecord
                ? "not on record"
                : "answered"
              : previewing
                ? "preview"
                : "waiting for a question"}
        </span>
      </div>

      {/* Desktop and tablet: the full node graph */}
      <svg
        viewBox={`0 0 ${FLOW_WIDTH} ${FLOW_HEIGHT}`}
        // xl+: takes the height left over by the log and scales to fit it (viewBox keeps the aspect ratio).
        className="mt-3 hidden h-auto w-full overflow-visible sm:block xl:min-h-0 xl:flex-1"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {(["accent", "warn"] as const).map((tone) => (
            <radialGradient key={tone} id={`${uid}-glow-${tone}`}>
              <stop offset="0%" stopColor={`var(--${tone})`} stopOpacity="0.9" />
              <stop offset="45%" stopColor={`var(--${tone})`} stopOpacity="0.28" />
              <stop offset="100%" stopColor={`var(--${tone})`} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {FLOW_EDGES.map((e) => {
          const on = litEdges.has(e.key);
          const previewed = previewEdges.has(e.key);
          const warn = on && notOnRecord && (e.to === "rank" || e.to === "answer" || e.to === "profile");
          const faded = (fannedOut || previewing) && (e.from === "index" || e.to === "rank");
          return (
            <path
              key={e.key}
              d={e.d}
              fill="none"
              strokeWidth={on ? 2.25 : previewed ? 1.8 : 1.4}
              strokeDasharray={warn ? "5 5" : undefined}
              className={cn(
                "transition-[stroke,opacity] duration-300",
                on ? (warn ? "stroke-warn" : "stroke-accent") : previewed ? "stroke-accent" : "stroke-border-strong",
              )}
              style={{ opacity: on ? 0.9 : previewed ? 0.55 : faded ? 0.45 : 0.9 }}
            />
          );
        })}

        {/* Packets: CSS offset-path animation on a plain <g>, so transform-box stays view-box. */}
        {!reduced &&
          inFlight?.edges.map((e) => (
            <g
              key={`${done}-${e.key}`}
              style={{
                offsetPath: `path("${e.d}")`,
                offsetRotate: "0deg",
                animation: `travel ${STEP_MS}ms cubic-bezier(0.45, 0, 0.25, 1) forwards`,
              }}
            >
              <circle r={15} fill={`url(#${uid}-glow-${inFlight.tone === "warn" ? "warn" : "accent"})`} />
              <circle r={4.5} fill={inFlight.tone === "warn" ? "var(--warn)" : "var(--accent)"} />
            </g>
          ))}

        {FLOW_NODES.map((n) => (
          <Node key={n.id} node={n} {...nodeState(n.id)} />
        ))}
      </svg>

      {/* Phones: the same run as a strip of stages */}
      <ol className="mt-3 flex items-center gap-1 overflow-x-auto font-mono text-xs sm:hidden" aria-hidden="true">
        {["Parse", "Search", notOnRecord ? "Profile" : `Sources${fannedOut ? ` · ${lit.length}` : ""}`, "Rank", "Answer"].map((label, i) => {
          const on = !!result && done > i;
          const now = running && done === i;
          const warn = notOnRecord && i >= 2 && on;
          return (
            <li key={label} className="flex shrink-0 items-center gap-1">
              {i > 0 && <span className={cn("h-px w-3", on || now ? "bg-accent" : "bg-border-strong")} />}
              <span
                className={cn(
                  "rounded-full border px-2 py-1 transition-colors duration-300",
                  warn ? "border-warn text-warn" : on ? "border-accent/60 text-accent-text" : now ? "animate-pulse border-accent text-fg" : "border-border text-fg-subtle",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <figcaption className="mt-4 shrink-0 border-t border-border pt-3">
        <p className="sr-only">Pipeline trace for the last answer.</p>
        {result ? (
          <div className="font-mono text-[12.5px] leading-relaxed">
            {/* sm+: two columns, filled top to bottom, so the left column is retrieval (parse, intent, bm25)
                and the right is ranking and the answer. Leaves more height for the graph. */}
            <ol className="space-y-1 sm:grid sm:grid-flow-col sm:grid-rows-3 sm:gap-x-8 sm:gap-y-1 sm:space-y-0">
              {result.trace.map((s) => {
                const shown = done > STEP_PHASE[s.id];
                return (
                  <li
                    key={s.id}
                    className={cn("flex min-w-0 gap-3 transition-opacity duration-200", shown ? "opacity-100" : "opacity-0")}
                  >
                    <span title={s.label} className={cn("min-w-0 flex-1 truncate", s.tone === "warn" ? "text-warn" : "text-fg-muted")}>
                      {s.label}
                    </span>
                    <span className="shrink-0 text-fg-subtle">{formatMs(s.ms)}</span>
                  </li>
                );
              })}
            </ol>
            <p
              className={cn(
                "mt-2 flex gap-3 text-fg transition-opacity duration-200",
                done >= phases.length ? "opacity-100" : "opacity-0",
              )}
            >
              <span className="flex-1">total compute</span>
              <span className="shrink-0">{totalMs.toFixed(2)} ms</span>
            </p>
          </div>
        ) : (
          <p className="font-mono text-[12.5px] leading-relaxed text-fg-muted">
            Ask a question or pick a suggestion to watch it run. The animation is slowed down so you can follow it; the real work takes a few milliseconds.
          </p>
        )}
      </figcaption>
    </figure>
  );
}

function Node({ node: n, active, visited, warn, dim, hits }: { node: FlowNode; active: boolean; visited: boolean; warn: boolean; dim: boolean; hits: number }) {
  return (
    <g
      className={cn("transition-opacity duration-300", dim && "opacity-55")}
      style={{ filter: "drop-shadow(0 4px 4px rgb(0 0 0 / 0.18))" }}
    >
      <rect
        x={n.x - 4}
        y={n.y - 4}
        width={n.w + 8}
        height={n.h + 8}
        rx={14}
        fill="none"
        stroke={warn ? "var(--warn)" : "var(--accent)"}
        strokeWidth={6}
        className="transition-opacity duration-300"
        style={{ opacity: active ? 0.3 : warn ? 0.22 : 0 }}
      />
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={10}
        strokeWidth={1.5}
        className={cn(
          "fill-surface transition-[stroke] duration-300",
          warn ? "stroke-warn" : active ? "stroke-accent" : visited ? "stroke-accent/60" : "stroke-border-strong",
        )}
      />
      {/* Sized for the xl side column (~0.69 scale): about 12.4px and 10.4px on screen. */}
      <text x={n.x + 13} y={n.cy - 4} className="fill-fg text-[18px] font-semibold">
        {n.label}
      </text>
      <text x={n.x + 13} y={n.cy + 16} className="fill-fg-muted font-mono text-[15px]">
        {n.sublabel}
      </text>
      {hits > 0 && (
        <g>
          <rect x={n.x + n.w - 24} y={n.y - 10} width={30} height={20} rx={10} className="fill-accent" />
          <text x={n.x + n.w - 9} y={n.y + 4.5} textAnchor="middle" className="fill-on-accent font-mono text-[13px] font-semibold">
            {hits}
          </text>
        </g>
      )}
    </g>
  );
}
