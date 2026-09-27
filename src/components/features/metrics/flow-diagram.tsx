"use client";

import { m, useInView } from "framer-motion";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Flow, FlowStage } from "@/content/schema";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const STEP_MS = 560;
const HOLD_MS = 1100;

/** Weighted round-robin: weights 3/1 → A A A B A A A B … Deterministic, so SSR and replays agree. */
function outcomeSequence(alternatives: readonly FlowStage[]): number[] {
  return alternatives.flatMap((s, i) => Array<number>(s.weight ?? 1).fill(i));
}

const toneRing = {
  neutral: "border-accent text-fg shadow-[0_0_0_4px_var(--accent-soft)]",
  ok: "border-ok text-fg shadow-[0_0_0_4px_var(--ok-soft)]",
  error: "border-err text-fg shadow-[0_0_0_4px_var(--err-soft)]",
} as const;
const toneDot = { neutral: "bg-accent", ok: "bg-ok", error: "bg-err" } as const;

/**
 * A sequenced state machine: stages light up in order on a loop, and at a branch
 * (e.g. completed | failed) the run lands on one outcome by weight. Pauses when
 * off-screen; under reduced motion it renders the static graph.
 */
export function FlowDiagram({ flow, className }: { flow: Flow; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const branchIndex = flow.stages.findIndex(Array.isArray);
  const branch = branchIndex >= 0 ? (flow.stages[branchIndex] as FlowStage[]) : null;
  const pattern = useMemo(() => (branch ? outcomeSequence(branch) : [0]), [branch]);

  // step: index of the lit stage (stages.length = "hold, then restart"); run: which outcome this lap.
  const [state, setState] = useState({ step: -1, run: 0 });

  useEffect(() => {
    if (reduced || !inView) return;
    const count = flow.stages.length;
    let step = -1;
    let run = 0;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      step += 1;
      if (step < count) {
        setState({ step, run });
        timer = setTimeout(advance, STEP_MS);
      } else {
        // Hold on the outcome, then start the next lap.
        timer = setTimeout(() => {
          step = -1;
          run += 1;
          setState({ step, run });
          timer = setTimeout(advance, STEP_MS / 2);
        }, HOLD_MS);
      }
    };
    timer = setTimeout(advance, STEP_MS / 2);
    return () => clearTimeout(timer);
  }, [reduced, inView, flow.stages.length]);

  const chosen = pattern[state.run % pattern.length] ?? 0;
  const animate = !reduced;

  return (
    <div ref={ref} className={cn("rounded-lg border border-border bg-bg-subtle", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <p className="font-mono text-[11px] text-fg-muted">{flow.title}</p>
        {flow.live && (
          <span className="flex items-center gap-2 font-mono text-[11px] text-fg-muted">
            <span className="relative flex size-2" aria-hidden="true">
              {animate && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-ok" />}
              <span className="relative size-2 rounded-full bg-ok" />
            </span>
            live{flow.liveLabel ? ` · ${flow.liveLabel}` : ""}
          </span>
        )}
      </div>

      <ol
        className="flex flex-col items-stretch gap-2 p-4 md:flex-row md:items-center md:gap-0"
        aria-label={`${flow.title}: ${flow.stages
          .map((s) => (Array.isArray(s) ? s.map((x) => x.label).join(" or ") : s.label))
          .join(" → ")}`}
      >
        {flow.stages.map((stage, i) => {
          const lit = animate && state.step === i;
          const passed = animate && state.step > i;
          return (
            <Fragment key={Array.isArray(stage) ? stage.map((s) => s.id).join("|") : stage.id}>
              {i > 0 && <Connector active={animate && state.step >= i} />}
              <li className="md:min-w-0 md:flex-1">
                {Array.isArray(stage) ? (
                  <div className="flex flex-col gap-2">
                    {stage.map((alt, ai) => (
                      <StageBox key={alt.id} stage={alt} lit={lit && ai === chosen} dim={lit && ai !== chosen} />
                    ))}
                  </div>
                ) : (
                  <StageBox stage={stage} lit={lit} passed={passed} />
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
      {flow.description && <p className="border-t border-border px-4 py-2.5 text-xs text-fg-muted">{flow.description}</p>}
    </div>
  );
}

function StageBox({ stage, lit, passed, dim }: { stage: FlowStage; lit: boolean; passed?: boolean; dim?: boolean }) {
  const tone = stage.tone ?? "neutral";
  return (
    <m.div
      animate={{ scale: lit ? 1.03 : 1, opacity: dim ? 0.45 : 1 }}
      className={cn(
        "rounded-md border bg-surface px-3 py-2 transition-[border-color,box-shadow,color] duration-300",
        lit ? toneRing[tone] : passed ? "border-border-strong text-fg" : "border-border text-fg-muted",
      )}
    >
      <p className="flex items-center gap-2 font-mono text-xs">
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full transition-colors duration-300",
            lit ? toneDot[tone] : passed ? "bg-fg-muted" : "bg-border-strong",
          )}
        />
        <span className="truncate">{stage.label}</span>
      </p>
      {stage.detail && <p className="mt-0.5 truncate pl-3.5 font-mono text-[10px] text-fg-subtle">{stage.detail}</p>}
    </m.div>
  );
}

function Connector({ active }: { active: boolean }) {
  return (
    <li aria-hidden="true" className="relative mx-auto h-4 w-px bg-border md:mx-1.5 md:h-px md:w-auto md:min-w-4 md:flex-[0.35]">
      <span
        className={cn(
          "absolute inset-0 origin-top bg-accent transition-transform duration-300 md:origin-left",
          active ? "scale-100" : "scale-0",
        )}
      />
    </li>
  );
}
