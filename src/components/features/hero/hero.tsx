"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/profile";
import type { ResumeRoleId } from "@/content/resume";
import { StoryPlayer, type StoryId } from "./story-player";

const ROLES: Record<ResumeRoleId, { headline: string; support: string; resumeLabel: string; story: StoryId; proof: string }> = {
  sde: {
    headline: "I build full-stack products and ship them to production.",
    support: "Scope the requirement, build the full stack, and own the deploy.",
    resumeLabel: "SDE résumé",
    story: "onboarding",
    proof: "1,000+ commits in 7 months · 4,000+ Haziram workers · 33 AlgoNote endpoints · 1,799 LeetCode rating",
  },
  fde: {
    headline: "I turn client requirements into shipped integrations and AI workflows.",
    support: "Reduce it to a reproducible case. Find the failing boundary. Then change code.",
    resumeLabel: "FDE résumé",
    story: "payments",
    proof: "₹10L+ processed · Cashfree shipped in 1 day · first corporate lead in 3 days · editing 6–8h → 2–3h",
  },
};

export function Hero({ role, onRole }: { role: ResumeRoleId; onRole: (id: ResumeRoleId) => void }) {
  const [story, setStory] = useState<StoryId>(ROLES[role].story);
  const active = ROLES[role];

  return (
    <section aria-labelledby="hero-title" className="container-page py-16 sm:py-20">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,1.05fr)] lg:gap-12">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
            <p>{profile.hero.eyebrow}</p>
            <p>
              {profile.availability} · {profile.location}
            </p>
            <div className="flex items-center gap-2">
              <span id="hiring-for">Hiring for</span>
              <div role="radiogroup" aria-labelledby="hiring-for" className="flex rounded-lg border border-border bg-surface p-0.5">
                {(["sde", "fde"] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={role === id}
                    onClick={() => {
                      onRole(id);
                      setStory(ROLES[id].story);
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] ${role === id ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"}`}
                  >
                    {id.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <h1 id="hero-title" className="mt-6 text-h1 font-semibold">
            {profile.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-snug text-fg sm:text-xl">{active.headline}</p>
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-fg-muted">{active.support}</p>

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

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-fg-muted">{active.proof}</p>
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
      variant="ghost"
      className="h-auto max-w-full whitespace-normal py-2"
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
      <span className="font-mono text-xs">{copied ? "Copied" : email}</span>
    </Button>
  );
}
