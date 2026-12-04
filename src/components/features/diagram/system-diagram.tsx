"use client";

import {
  animate,
  m,
  useAnimationControls,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Diagram, DiagramNode } from "@/content/schema";
import { layoutDiagram, type LaidOutNode } from "@/lib/diagram";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useDiagramTilt } from "./use-diagram-tilt";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = {
  diagram: Diagram;
  /** Accessible name, e.g. "Atlas architecture". */
  title: string;
  /**
   * "scroll": the request packet follows `progress` (0→1), e.g. scroll position.
   * "loop":   the packet runs on its own whenever the diagram is on screen.
   */
  mode: "scroll" | "loop";
  progress?: MotionValue<number>;
  /** Shown in the live trace readout, e.g. "GET /api/notes/:id". */
  traceLabel?: string;
  /** "auto" flips to a vertical layout on portrait viewports. */
  orientation?: "auto" | "horizontal";
  className?: string;
  /** Sizing for the <svg>; defaults to full width at its natural aspect ratio. */
  svgClassName?: string;
};

const HOP_SECONDS = 0.55;
const NEAR = 0.028;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } },
};
const nodeIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: spring },
};
const edgeIn: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 0.55, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.2 } } },
};
const groupIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4 } },
};

function usePortrait(enabled: boolean) {
  return useSyncExternalStore(
    (cb) => {
      if (!enabled) return () => {};
      const mq = window.matchMedia("(max-aspect-ratio: 4/5)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => enabled && window.matchMedia("(max-aspect-ratio: 4/5)").matches,
    () => false,
  );
}

export function SystemDiagram({
  diagram,
  title,
  mode,
  progress: externalProgress,
  traceLabel,
  orientation = "horizontal",
  className,
  svgClassName = "h-auto w-full",
}: Props) {
  const portrait = usePortrait(orientation === "auto");
  const layout = useMemo(() => layoutDiagram(diagram, { transpose: portrait }), [diagram, portrait]);
  const reduced = useReducedMotion();
  const tilt = useDiagramTilt(!reduced);
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { amount: 0.25 });
  const [idle, setIdle] = useState(false);
  // Ambient traffic is decoration: start it after the page is idle, run it only while visible.
  useEffect(() => {
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => setIdle(true), { timeout: 2500 });
    return () => cancel(id);
  }, []);

  const internal = useMotionValue(0);
  const progress = externalProgress ?? internal;
  const stops = layout.request.stops;
  const hops = stops.length - 1;

  // Loop mode: run the request whenever visible; stop entirely when off-screen.
  useEffect(() => {
    if (mode !== "loop" || reduced || !inView) return;
    let cancelled = false;
    let controls: ReturnType<typeof animate> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      if (cancelled) return;
      internal.set(0);
      controls = animate(internal, 1, { duration: hops * HOP_SECONDS, ease: "linear" });
      controls.then(() => {
        timer = setTimeout(run, 900);
      });
    };
    run();
    return () => {
      cancelled = true;
      controls?.stop();
      clearTimeout(timer);
    };
  }, [mode, reduced, inView, hops, internal]);

  // Which hop the packet is on, and whether it's currently "inside" a node.
  const [cursor, setCursor] = useState({ hop: 0, near: -1, done: false });
  useMotionValueEvent(progress, "change", (p) => {
    let hop = 0;
    while (hop < hops - 1 && p >= stops[hop + 1]!.at) hop++;
    const near = stops.findIndex((s) => Math.abs(s.at - p) < NEAR);
    const done = p >= 0.995;
    setCursor((c) => (c.hop === hop && c.near === near && c.done === done ? c : { hop, near, done }));
  });

  const offsetDistance = useTransform(progress, (p) => `${Math.min(100, Math.max(0, p * 100))}%`);
  const packetOpacity = useTransform(progress, [0, 0.008, 0.992, 1], [0, 1, 1, 0]);
  const animated = !reduced;
  const activeNode = animated && cursor.near >= 0 ? stops[cursor.near]!.nodeId : null;
  const visited = new Set(animated ? stops.slice(0, cursor.hop + 1).map((s) => s.nodeId) : []);
  const failingIds = useMemo(() => new Set(diagram.nodes.filter((n) => n.fails).map((n) => n.id)), [diagram.nodes]);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const arrivedRef = useRef<string | null>(null);
  const shakeTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!animated || !activeNode || !failingIds.has(activeNode) || arrivedRef.current === activeNode) return;
    arrivedRef.current = activeNode;
    setShakingId(activeNode);
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => {
      setShakingId(null);
      shakeTimer.current = null;
    }, 420);
  }, [activeNode, animated, failingIds]);
  useEffect(() => {
    if (activeNode && failingIds.has(activeNode)) return;
    arrivedRef.current = null;
  }, [activeNode, failingIds]);
  useEffect(
    () => () => {
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    },
    [],
  );

  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const hopFrom = stops[cursor.hop]?.nodeId;
  const hopTo = stops[cursor.hop + 1]?.nodeId;
  const labelOf = (id?: string) => diagram.nodes.find((n) => n.id === id)?.label ?? "";
  const hopFailed = Boolean(hopFrom && failingIds.has(hopFrom));

  return (
    <figure className={cn("relative flex flex-col", className)}>
      <div ref={tilt.ref} className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden" style={{ perspective: "1100px" }}>
        <m.div
          key={reduced ? "flat" : "tilt"}
          className="relative flex min-h-0 w-full flex-1 flex-col"
          style={
            reduced
              ? { transform: "none" }
              : { rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformStyle: "preserve-3d", transformOrigin: "center center" }
          }
        >
          {animated && (
            <div
              aria-hidden="true"
              className="bg-grid pointer-events-none absolute inset-0"
              style={{ transform: "translateZ(-36px)" }}
            />
          )}
      <m.svg
        style={{ transform: "translateZ(0px)" }}
        ref={svgRef}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className={cn("overflow-visible", svgClassName)}
        preserveAspectRatio="xMidYMid meet"
        initial={animated ? "hidden" : false}
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={container}
      >
        <title id={titleId}>{title}</title>
        <desc id={descId}>
          {`Components: ${diagram.nodes.map((n) => `${n.label}${n.sublabel ? ` (${n.sublabel})` : ""}`).join(", ")}. ` +
            `A request travels ${diagram.request.map((id) => labelOf(id)).join(" → ")}.` +
            (failingIds.size
              ? ` ${[...failingIds].map(labelOf).join(", ")} fails when the request arrives, then the packet arcs to the next node.`
              : "")}
        </desc>
        <defs>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.9" />
            <stop offset="45%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Boundaries (outermost first) */}
        {layout.groups.map((g) => (
          <m.g key={g.id} variants={groupIn}>
            <rect
              x={g.x}
              y={g.y}
              width={g.w}
              height={g.h}
              rx={g.kind === "cloud" ? 20 : 14}
              className={cn(
                g.kind === "cloud" && "fill-bg-subtle stroke-border",
                g.kind === "container" && "fill-surface/40 stroke-border-strong",
                g.kind === "boundary" && "fill-none stroke-border-strong",
              )}
              strokeWidth={1}
              strokeDasharray={g.kind === "container" ? "5 5" : g.kind === "boundary" ? "1.5 4" : undefined}
            />
            <text x={g.x + 14} y={g.y + 17} className="fill-fg-subtle font-mono text-[10.5px]">
              {g.label}
            </text>
          </m.g>
        ))}

        {/* Edges */}
        {layout.edges.map((e) => (
          <m.path
            key={e.key}
            d={e.d}
            variants={edgeIn}
            fill="none"
            className="stroke-border-strong"
            strokeWidth={1.25}
            strokeDasharray={e.dashed ? "4 4" : undefined}
          />
        ))}

        {/* Ambient traffic: CSS offset-path animations, no JS per frame. */}
        {animated &&
          idle &&
          layout.edges.map((e, i) => (
            <circle
              key={`amb-${e.key}`}
              r={2}
              className="fill-fg-subtle"
              style={{
                offsetPath: `path("${e.d}")`,
                offsetRotate: "0deg",
                opacity: 0.55,
                animation: `travel ${(1.6 + e.length / 180).toFixed(2)}s linear ${(-i * 0.73).toFixed(2)}s infinite`,
                animationPlayState: inView ? "running" : "paused",
              }}
            />
          ))}

        {/* The request: trail + glowing packet */}
        {animated && (
          <>
            <m.path
              d={layout.request.d}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={1.75}
              strokeLinecap="round"
              style={{ pathLength: progress, opacity: 0.85 }}
            />
            {/* transform-box must stay view-box: Framer defaults SVG elements to fill-box,
                which would shift the offset-path origin to the packet's own bbox. */}
            <m.g
              // Remount when geometry changes (e.g. portrait flip): Framer doesn't re-apply changed static styles.
              key={portrait ? "portrait" : "landscape"}
              style={{
                offsetPath: `path("${layout.request.d}")`,
                offsetDistance,
                offsetRotate: "0deg",
                opacity: packetOpacity,
                transformBox: "view-box",
                transformOrigin: "0 0",
              }}
            >
              <circle r={14} fill={`url(#${uid}-glow)`} />
              <circle r={3.5} fill="var(--accent)" />
            </m.g>
          </>
        )}

        {/* Edge labels, knocked out of the line behind them */}
        {layout.edges.map((e) =>
          e.label ? (
            <m.g key={`lbl-${e.key}`} variants={nodeIn}>
              <rect
                x={e.labelAt.x - (e.label.length * 6.1 + 12) / 2}
                y={e.labelAt.y - 9}
                width={e.label.length * 6.1 + 12}
                height={18}
                rx={9}
                className="fill-bg stroke-border"
              />
              <text x={e.labelAt.x} y={e.labelAt.y + 3.5} textAnchor="middle" className="fill-fg-muted font-mono text-[10px]">
                {e.label}
              </text>
            </m.g>
          ) : null,
        )}

        {/* Nodes */}
        {layout.nodes.map((n) => (
          <m.g key={n.id} variants={nodeIn} style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}>
            <RaisedNode active={activeNode === n.id} shake={shakingId === n.id} reduced={!animated}>
              <NodeBox node={n} active={activeNode === n.id} visited={visited.has(n.id)} failed={Boolean(n.fails && (activeNode === n.id || hopFrom === n.id))} />
            </RaisedNode>
          </m.g>
        ))}
      </m.svg>
        </m.div>
      </div>

      {mode === "scroll" && animated && (
        <figcaption
          aria-hidden="true"
          className="pointer-events-none mx-auto mt-3 flex max-w-full items-center gap-3 overflow-hidden rounded-full border border-border bg-surface/80 px-3 py-1.5 font-mono text-[11px] text-fg-muted backdrop-blur"
        >
          <span className={cn("size-1.5 shrink-0 rounded-full", cursor.done ? "bg-ok" : "bg-accent")} />
          <span className="truncate text-fg">{traceLabel}</span>
          <span className={cn("shrink-0", hopFailed ? "text-err" : "text-fg-subtle")}>
            {hopFailed ? `${labelOf(hopFrom)} failed` : cursor.done ? "200 · round trip" : `hop ${cursor.hop + 1}/${hops}`}
          </span>
          {!cursor.done && (
            <span className="hidden truncate sm:inline">
              {labelOf(hopFrom)} → {labelOf(hopTo)}
            </span>
          )}
        </figcaption>
      )}
      {diagram.caption && mode === "loop" && (
        <figcaption className="mt-3 text-center text-sm text-fg-muted">{diagram.caption}</figcaption>
      )}
    </figure>
  );
}

function KindGlyph({ kind, x, y }: { kind: DiagramNode["kind"]; x: number; y: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.25 };
  const t = `translate(${x} ${y})`;
  switch (kind) {
    case "client":
      return (
        <g transform={t} {...common}>
          <rect x={-6} y={-5} width={12} height={8} rx={1.5} />
          <path d="M-3 6h6" />
        </g>
      );
    case "gateway":
      return <path transform={t} {...common} d="M0 -6 6 0 0 6 -6 0Z" />;
    case "database":
      return (
        <g transform={t} {...common}>
          <ellipse cx={0} cy={-4} rx={5.5} ry={2} />
          <path d="M-5.5 -4v8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-8" />
        </g>
      );
    case "queue":
      return <path transform={t} {...common} d="M-6 -4h12M-6 0h12M-6 4h8" />;
    case "cache":
      return <path transform={t} {...common} d="M1 -6-3 1h4l-1 5 4-7H0z" />;
    case "worker":
      return (
        <g transform={t} {...common}>
          <circle r={5} />
          <path d="M0 -2.5V0l2 1.5" />
        </g>
      );
    case "external":
      return <circle transform={t} {...common} r={5.5} strokeDasharray="2 2" />;
    default:
      return <rect transform={t} {...common} x={-5} y={-5} width={10} height={10} rx={2} />;
  }
}

function RaisedNode({
  active,
  shake,
  reduced,
  children,
}: {
  active: boolean;
  shake: boolean;
  reduced: boolean;
  children: ReactNode;
}) {
  const controls = useAnimationControls();
  useEffect(() => {
    if (!shake || reduced) {
      controls.set({ x: 0 });
      return;
    }
    controls.start({
      x: [0, -8, 6, -4, 2, 0],
      transition: { duration: 0.4, ease: "easeInOut" },
    });
  }, [shake, reduced, controls]);

  return (
    <m.g
      animate={{ y: reduced || !active ? 0 : -8 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
    >
      <m.g animate={controls}>{children}</m.g>
    </m.g>
  );
}

function NodeBox({ node: n, active, visited, failed }: { node: LaidOutNode; active: boolean; visited: boolean; failed: boolean }) {
  return (
    <g
      className={cn("transition-colors duration-300", failed ? "text-err" : active ? "text-accent-text" : visited ? "text-fg-muted" : "text-fg-subtle")}
      style={{
        filter: failed
          ? "drop-shadow(0 0 10px var(--err)) drop-shadow(0 8px 6px rgb(0 0 0 / 0.35))"
          : "drop-shadow(0 7px 5px rgb(0 0 0 / 0.32))",
      }}
    >
      <rect
        x={n.x - 4}
        y={n.y - 4}
        width={n.w + 8}
        height={n.h + 8}
        rx={14}
        fill="none"
        stroke={failed ? "var(--err)" : "var(--accent)"}
        strokeWidth={6}
        className="transition-opacity duration-300"
        style={{ opacity: failed ? 0.55 : active ? 0.28 : 0 }}
      />
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={10}
        className={cn(
          "fill-surface transition-[stroke] duration-300",
          failed ? "stroke-err" : active ? "stroke-accent" : visited ? "stroke-border-strong" : "stroke-border",
        )}
        strokeWidth={failed ? 1.75 : 1.25}
      />
      <text x={n.x + 14} y={n.sublabel ? n.cy - 3 : n.cy + 4.5} className="fill-fg text-[13px] font-medium">
        {n.label}
      </text>
      {n.sublabel && (
        <text x={n.x + 14} y={n.cy + 13} className="fill-fg-subtle font-mono text-[10px]">
          {n.sublabel}
        </text>
      )}
      <KindGlyph kind={n.kind} x={n.x + n.w - 18} y={n.cy} />
    </g>
  );
}
