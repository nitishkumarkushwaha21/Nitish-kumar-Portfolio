"use client";

import { m } from "framer-motion";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useDiagramTilt } from "@/components/features/diagram/use-diagram-tilt";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

export type StoryId = "payments" | "onboarding" | "platform";

const STORIES: { id: StoryId; label: string }[] = [
  { id: "payments", label: "Payments outage" },
  { id: "onboarding", label: "AI onboarding bug" },
  { id: "platform", label: "Platform launch" },
];

const DURATION = 9;

const BEATS: Record<StoryId, { at: number; text: string }[]> = {
  payments: [
    { at: 0, text: "Checkout, the app server, Razorpay, Cashfree, n8n, and Zoho Books are all up." },
    { at: 0.2, text: "Festive launch tomorrow. Cashfree payments are failing." },
    { at: 0.4, text: "Reduced to repro.html calling Cashfree across API versions." },
    { at: 0.56, text: "Fault: gateway, not our code." },
    { at: 0.74, text: "Next day. Cashfree confirms the fix." },
    { at: 0.86, text: "0 lines of app code changed · ₹10L+ processed." },
  ],
  onboarding: [
    { at: 0, text: "The onboarding chat finishes." },
    { at: 0.16, text: "Two concurrent requests create two sessions." },
    { at: 0.36, text: "The profile API takes the wrong session id and returns 404." },
    { at: 0.5, text: "A long request runs into Heroku’s 30-second wall." },
    { at: 0.7, text: "One session, one id, saved AI data recovered, long work moved off the request." },
    { at: 0.88, text: "Profile generated." },
  ],
  platform: [
    { at: 0, text: "learn.approachable.dev starts as a landing page." },
    { at: 0.22, text: "It becomes a dashboard, a video player, and progress." },
    { at: 0.55, text: "Deployed." },
    { at: 0.7, text: "New corporate lead." },
    { at: 0.84, text: "3 days after launch." },
  ],
};

function ramp(t: number, a: number, b: number) {
  if (t <= a) return 0;
  if (t >= b) return 1;
  return (t - a) / (b - a);
}

function band(t: number, enter: number, full: number, leave: number, gone: number) {
  return ramp(t, enter, full) * (1 - ramp(t, leave, gone));
}

/** Opacity for a node that already takes up layout space: never so faint it looks broken. */
function visible(o: number) {
  return 0.4 + 0.6 * o;
}

function beatFor(story: StoryId, t: number) {
  const beats = BEATS[story];
  let current = beats[0]!;
  for (const beat of beats) if (t >= beat.at) current = beat;
  return current.text;
}

export function StoryPlayer({ story, onStory }: { story: StoryId; onStory: (id: StoryId) => void }) {
  const reduced = useReducedMotion();
  const tilt = useDiagramTilt(!reduced);
  const root = useRef<HTMLDivElement>(null);
  const held = useRef(reduced ? 1 : 0);
  const [t, setT] = useState(reduced ? 1 : 0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const labelId = useId();
  const headingId = `${labelId}-heading`;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduceNow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceNow || reduced) {
      held.current = 1;
      setT(1);
      return;
    }
    held.current = 0;
    setT(0);
  }, [story, reduced]);

  useEffect(() => {
    // Read the OS setting here. The hook's server snapshot is false, so the
    // first effect can otherwise start autoplay before the client value arrives.
    const reduceNow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceNow || reduced) {
      held.current = 1;
      setT(1);
      return;
    }
    if (paused || !inView) return;
    let frame = 0;
    const origin = performance.now() - held.current * DURATION * 1000;
    const loop = (now: number) => {
      const next = ((now - origin) / 1000) % DURATION;
      held.current = next / DURATION;
      setT(held.current);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [reduced, paused, inView, story]);

  const caption = beatFor(story, t);

  return (
    <div ref={root} className="flex min-w-0 flex-col gap-3">
      <div>
        <p id={headingId} className="text-sm font-medium text-fg">
          Production stories
        </p>
        <p className="text-sm text-fg-muted">Three real incidents and launches, replayed.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-labelledby={headingId} className="flex flex-wrap rounded-lg border border-border bg-surface p-0.5">
          {STORIES.map((item) => {
            const selected = item.id === story;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${labelId}-${item.id}`}
                aria-selected={selected}
                aria-controls={`${labelId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onStory(item.id)}
                onKeyDown={(event) => {
                  const index = STORIES.findIndex((s) => s.id === item.id);
                  const next =
                    event.key === "ArrowRight" ? STORIES[(index + 1) % STORIES.length] : event.key === "ArrowLeft" ? STORIES[(index - 1 + STORIES.length) % STORIES.length] : null;
                  if (!next) return;
                  event.preventDefault();
                  onStory(next.id);
                  document.getElementById(`${labelId}-${next.id}`)?.focus();
                }}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                  selected ? "bg-fg text-bg" : "text-fg-muted hover:text-fg",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="rounded-md border border-border px-2.5 py-1.5 font-mono text-[11px] text-fg-muted hover:text-fg"
          aria-pressed={paused || reduced}
          onClick={() => setPaused((value) => !value)}
          disabled={reduced}
        >
          {reduced ? "Still" : paused ? "Play" : "Pause"}
        </button>
      </div>

      <div style={{ perspective: "1100px" }}>
        <m.div
          key={reduced ? "flat" : "tilt"}
          ref={tilt.ref}
          className="relative overflow-hidden rounded-xl border border-border bg-bg-subtle"
          style={
            reduced
              ? { transform: "none" }
              : { rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformStyle: "preserve-3d", transformOrigin: "center center" }
          }
        >
          <div className="relative border-b border-border px-4 py-2.5">
            <p className="min-h-[2lh] text-sm leading-relaxed text-fg" aria-live="polite">
              {caption}
            </p>
            <div className="mt-2 h-px overflow-hidden bg-border">
              <div className="h-px bg-accent" style={{ width: `${(reduced ? 1 : t) * 100}%` }} />
            </div>
          </div>
          <div
            role="tabpanel"
            id={`${labelId}-panel`}
            aria-labelledby={`${labelId}-${story}`}
            className="relative min-h-72 p-4 sm:min-h-88 sm:p-5"
          >
            <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
            <div className="relative" aria-hidden="true">
              {story === "payments" && <PaymentsFrame t={t} />}
              {story === "onboarding" && <OnboardingFrame t={t} />}
              {story === "platform" && <PlatformFrame t={t} />}
            </div>
          </div>
        </m.div>
      </div>
    </div>
  );
}

function PaymentsFrame({ t }: { t: number }) {
  const handoff = ramp(t, 0.4, 0.52);
  const system = 1 - handoff + ramp(t, 0.76, 0.88) * handoff;
  const away = (1 - system) * -14;
  const repro = band(t, 0.42, 0.52, 0.78, 0.88);
  const festive = band(t, 0.2, 0.26, 0.38, 0.46);
  const fault = band(t, 0.54, 0.62, 0.74, 0.82);
  const end = ramp(t, 0.86, 0.94);
  const failing = t >= 0.22 && t < 0.74;
  const fixed = t >= 0.74;
  const pulse = failing ? 0.35 + 0.25 * Math.sin(t * Math.PI * 18) : 0;
  const logY = ramp(t, 0.24, 0.4) * -42;

  return (
    <div className="grid gap-3">
      <p className="overflow-hidden font-mono text-[11px] text-accent-text" style={{ opacity: festive, maxHeight: festive * 20 }}>
        Festive launch tomorrow
      </p>
      <div className="grid grid-cols-2 gap-2">
        <StageNode label="Checkout" sub="web + mobile" style={{ opacity: system, transform: `translateY(${away}px)` }} />
        <StageNode label="App server" sub="price from database" style={{ opacity: system, transform: `translateY(${away}px)` }} />
        <StageNode label="Razorpay" sub="primary" style={{ opacity: system, transform: `translateY(${away}px)` }} />
        <div
          className="relative rounded-lg"
          style={{
            boxShadow: fault ? "0 0 0 1px var(--err)" : undefined,
            outline: fault ? "1px dashed var(--err)" : undefined,
            outlineOffset: fault ? 4 : 0,
          }}
        >
          <StageNode
            label="Cashfree"
            sub={fixed ? "fixed next day" : failing ? "payments failing" : "backup gateway"}
            tone={fixed ? "ok" : failing ? "err" : "idle"}
            style={{ boxShadow: pulse ? `0 0 16px color-mix(in oklch, var(--err) ${Math.round(pulse * 100)}%, transparent)` : undefined }}
          />
        </div>
        <StageNode label="n8n" sub="Zoho Flow" style={{ opacity: system, transform: `translateY(${away}px)` }} />
        <StageNode label="Zoho Books" sub="GST invoices" style={{ opacity: system, transform: `translateY(${away}px)` }} />
      </div>

      <p className="overflow-hidden font-mono text-[11px] text-err" style={{ opacity: fault, maxHeight: fault * 20 }}>
        fault: gateway, not our code
      </p>

      <div className="overflow-hidden" style={{ opacity: repro, maxHeight: repro * 72 }}>
        <StageNode label="repro.html" sub="Cashfree, API 2023 and latest" tone="err" />
      </div>

      <div className="overflow-hidden font-mono text-[11px] leading-5 text-err" style={{ opacity: festive, maxHeight: festive * 56 }} aria-hidden="true">
        <div style={{ transform: `translateY(${logY}px)` }}>
          <p>POST /orders → 200</p>
          <p>Cashfree checkout → failed</p>
          <p>API 2023 → failed</p>
          <p>API latest → failed</p>
        </div>
      </div>

      <div className="overflow-hidden" style={{ opacity: end, maxHeight: end * 72 }}>
        <EndCard title="0 lines of app code changed" detail="₹10L+ processed" />
      </div>
    </div>
  );
}

function OnboardingFrame({ t }: { t: number }) {
  const chat = 1 - ramp(t, 0.7, 0.82);
  const split = band(t, 0.16, 0.26, 0.7, 0.8);
  const wrong = band(t, 0.36, 0.44, 0.68, 0.76);
  const timer = band(t, 0.48, 0.54, 0.68, 0.78);
  const seconds = Math.min(30, Math.round(ramp(t, 0.5, 0.66) * 30));
  const fixes = ramp(t, 0.7, 0.86);
  const done = ramp(t, 0.88, 0.96);
  const fixesList = ["Consistent session creation", "Consistent session id", "Saved AI data recovered", "Long work off the request"];

  return (
    <div className="grid gap-3">
      <StageNode label="Onboarding chat" sub="finished" tone="ok" style={{ opacity: chat }} />
      <div className="grid grid-cols-2 gap-2">
        <StageNode label="Session A" sub="chat output saved here" style={{ opacity: Math.max(chat, split) }} />
        <StageNode
          label="Session B"
          sub="duplicate"
          tone="err"
          style={{ opacity: split, transform: `scale(${0.96 + 0.04 * split})`, transformOrigin: "left center" }}
        />
      </div>
      <StageNode
        label="Profile API"
        sub={wrong > 0.4 ? "404 · wrong session id" : "asks for a session"}
        tone={wrong > 0.4 ? "err" : "idle"}
        style={{ opacity: Math.max(chat, wrong) }}
      />
      <div className="overflow-hidden rounded-lg border border-border bg-surface px-3 py-2" style={{ opacity: timer > 0 ? visible(timer) : 0, maxHeight: timer * 64 }}>
        <div className="flex items-center justify-between font-mono text-[10px] text-fg-subtle">
          <span>Heroku request</span>
          <span className={seconds >= 30 ? "text-err" : undefined}>{seconds}s / 30s</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
          <div className={cn("h-full rounded-full", seconds >= 30 ? "bg-err" : "bg-accent")} style={{ width: `${(seconds / 30) * 100}%` }} />
        </div>
      </div>
      <ul className="grid gap-1.5 overflow-hidden" style={{ maxHeight: fixes * 180 }}>
        {fixesList.map((item, index) => (
          <li
            key={item}
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm"
            style={{ opacity: visible(ramp(t, 0.7 + index * 0.03, 0.78 + index * 0.03)), transform: `translateY(${(1 - fixes) * 8}px)` }}
          >
            {item}
          </li>
        ))}
      </ul>
      <div className="overflow-hidden" style={{ opacity: done, maxHeight: done * 72 }}>
        <EndCard title="Profile generated" detail="The chat can finish onboarding" />
      </div>
    </div>
  );
}

function PlatformFrame({ t }: { t: number }) {
  const product = ramp(t, 0.22, 0.5);
  const deploy = ramp(t, 0.55, 0.66);
  const lead = ramp(t, 0.7, 0.8);
  const days = ramp(t, 0.84, 0.94);
  const bar = 18 + product * 64;

  return (
    <div className="grid gap-3">
      <div className="rounded-lg border border-border-strong bg-surface-2 p-4">
        <p className="font-mono text-[11px] text-fg-subtle">learn.approachable.dev</p>
        <p className="mt-2 text-lg font-medium">A place to learn</p>
        <p className="mt-1 text-sm text-fg-muted" style={{ opacity: 1 - product * 0.85 }}>
          Landing page
        </p>
        <div
          className="grid gap-2 overflow-hidden"
          style={{
            opacity: product,
            maxHeight: `${product * 28}rem`,
            marginTop: product > 0.02 ? "1rem" : 0,
            transform: `translateY(${(1 - product) * 10}px)`,
          }}
        >
          <div className="grid grid-cols-3 gap-2">
            {["Courses", "Progress", "Next"].map((label) => (
              <div key={label} className="rounded-md border border-border px-2 py-2">
                <p className="font-mono text-[10px] text-fg-subtle">{label}</p>
                <div className="mt-2 h-1.5 rounded-full bg-border">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${bar}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex aspect-[16/6] items-center justify-center rounded-md border border-border-strong bg-surface text-sm text-fg">
            Video player
          </div>
        </div>
      </div>
      <div
        className="flex flex-wrap items-center gap-2 overflow-hidden"
        style={{ maxHeight: Math.max(deploy, lead, days) * 48, opacity: Math.max(deploy, lead, days) }}
      >
        <span className="rounded-full border border-ok/40 bg-ok-soft px-2.5 py-1 font-mono text-[11px] text-ok" style={{ opacity: deploy }}>
          Deploy ✓
        </span>
        <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[13px]" style={{ opacity: lead, transform: `translateX(${(1 - lead) * 16}px)` }}>
          New corporate lead
        </span>
        <span className="rounded-full bg-fg px-2.5 py-1 font-mono text-[11px] text-bg" style={{ opacity: days }}>
          3 days after launch
        </span>
      </div>
    </div>
  );
}

function StageNode({
  label,
  sub,
  tone = "idle",
  style,
}: {
  label: string;
  sub?: string;
  tone?: "idle" | "err" | "ok";
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        "overflow-hidden rounded-lg border bg-surface-2 px-3 py-2 shadow-[0_7px_5px_rgb(0_0_0/0.18)]",
        tone === "err" && "border-err text-err",
        tone === "ok" && "border-ok",
        tone === "idle" && "border-border-strong",
      )}
    >
      <p className={cn("text-sm font-medium", tone === "idle" && "text-fg")}>{label}</p>
      {sub && <p className="font-mono text-[10px] text-fg-muted">{sub}</p>}
    </div>
  );
}

function EndCard({ title, detail, style }: { title: string; detail: string; style?: CSSProperties }) {
  return (
    <div style={style} className="rounded-lg border border-ok/40 bg-ok-soft px-3 py-2">
      <p className="text-sm font-medium text-fg">{title}</p>
      <p className="font-mono text-[11px] text-fg-muted">{detail}</p>
    </div>
  );
}
