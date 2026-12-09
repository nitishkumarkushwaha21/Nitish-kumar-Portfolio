"use client";

import { Check, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/profile";
import type { ResumeRoleId } from "@/content/resume";
import { cn } from "@/lib/utils";
import { StoryPlayer, type StoryId } from "./story-player";

type Stat = { value: string; label: string };

const ROLES: Record<ResumeRoleId, { toggle: string; headline: string; support: string; resumeLabel: string; story: StoryId; proof: Stat[] }> = {
  sde: {
    toggle: "Full-stack AI Engineer",
    headline: "I take AI features from a client requirement to production.",
    support: "Scope the requirement, build the full stack, and own the deploy.",
    resumeLabel: "SDE résumé",
    story: "onboarding",
    proof: [
      { value: "1,000+", label: "commits in 7 months" },
      { value: "4,000+", label: "Haziram workers" },
      { value: "33", label: "AlgoNote endpoints" },
      { value: "1,799", label: "LeetCode rating" },
    ],
  },
  fde: {
    toggle: "Forward Deployed Engineer",
    headline: "I turn client requirements into shipped integrations and AI workflows.",
    support: "Reduce it to a reproducible case. Find the failing boundary. Then change code.",
    resumeLabel: "FDE résumé",
    story: "payments",
    proof: [
      { value: "₹10L+", label: "processed" },
      { value: "1 day", label: "Cashfree shipped" },
      { value: "3 days", label: "to first corporate lead" },
      { value: "6–8h → 2–3h", label: "editing time" },
    ],
  },
};

const ROLE_IDS = ["sde", "fde"] as const;

export function Hero({ role, onRole }: { role: ResumeRoleId; onRole: (id: ResumeRoleId) => void }) {
  const [story, setStory] = useState<StoryId>(ROLES[role].story);
  const active = ROLES[role];

  const select = (id: ResumeRoleId) => {
    onRole(id);
    setStory(ROLES[id].story);
  };

  return (
    // pb is small on purpose: the Work section below already opens with py-24.
    <section aria-labelledby="hero-title" className="container-page pt-8 pb-8 sm:pt-10">
      {/* grid-cols-1 = minmax(0,1fr): without it the implicit auto column grows to fit wide content and the hero overflows phones. */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,1.05fr)] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
            <p>{profile.hero.eyebrow}</p>
            <p>{profile.location}</p>
            {profile.availability && (
              <p className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
                {profile.availability}
              </p>
            )}
          </div>

          <h1 id="hero-title" className="mt-4 text-h1 font-semibold">
            {profile.name}
          </h1>

          <div role="radiogroup" aria-label="Role" className="mt-4 inline-flex max-w-full flex-wrap rounded-lg border border-border bg-surface p-0.5">
            {ROLE_IDS.map((id) => {
              const selected = role === id;
              return (
                <button
                  key={id}
                  id={`hero-role-${id}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(id)}
                  onKeyDown={(event) => {
                    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
                    event.preventDefault();
                    const index = ROLE_IDS.indexOf(id);
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    const next = ROLE_IDS[(index + step + ROLE_IDS.length) % ROLE_IDS.length]!;
                    select(next);
                    document.getElementById(`hero-role-${next}`)?.focus();
                  }}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-base font-medium transition-colors sm:text-lg",
                    selected ? "bg-fg text-bg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  {ROLES[id].toggle}
                </button>
              );
            })}
          </div>

          <p className="mt-4 max-w-xl text-lg leading-snug text-fg sm:text-xl">{active.headline}</p>
          <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-fg-muted">{active.support}</p>

          <ul className="mt-5 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-4">
            {active.proof.map((stat) => (
              <li key={stat.label} className="rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-base font-semibold whitespace-nowrap tabular-nums">{stat.value}</p>
                <p className="text-xs leading-snug text-fg-muted">{stat.label}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button asChild variant="primary">
              <Link
                href={`/?role=${role}#work`}
                onClick={(event) => {
                  const target = document.getElementById("work");
                  if (!target) return;
                  event.preventDefault();
                  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                  const url = new URL(window.location.href);
                  url.searchParams.set("role", role);
                  url.hash = "work";
                  window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
                }}
              >
                See the work
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href={`/resume?role=${role}`}>{active.resumeLabel}</Link>
            </Button>
            <CopyEmail email={profile.email} />
          </div>
        </div>

        <StoryPlayer key={story} story={story} onStory={setStory} />
      </div>
    </section>
  );
}

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      title={email}
      aria-label={copied ? "Email copied" : `Copy email ${email}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check className="size-4 text-ok" aria-hidden="true" /> : <Mail className="size-4" aria-hidden="true" />}
      {copied ? "Copied" : "Copy email"}
      <span className="sr-only" role="status">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </Button>
  );
}
