"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/profile";
import { StoryPlayer, type StoryId } from "./story-player";

type Role = "sde" | "fde";

const ROLES: Record<
  Role,
  { headline: string; resumeLabel: string; resumeHref: string; story: StoryId; proof: string }
> = {
  sde: {
    headline: "I build full-stack products and ship them to production.",
    resumeLabel: "SDE résumé",
    resumeHref: "/nitish-kushwaha-sde-resume.pdf",
    story: "platform",
    proof: "1,000+ commits / 7 mo · 4,000+ workers on shipped features · 33-endpoint microservices · LeetCode 1799",
  },
  fde: {
    headline: "I turn client requirements into shipped integrations and AI workflows.",
    resumeLabel: "FDE résumé",
    resumeHref: "/nitish-kushwaha-fde-resume.pdf",
    story: "payments",
    proof: "₹10L+ processed · Cashfree shipped in 1 day · first corporate lead in 3 days · editing 6–8h → 2–3h",
  },
};

export function Hero() {
  const [role, setRole] = useState<Role>("sde");
  const [story, setStory] = useState<StoryId>(ROLES.sde.story);
  const active = ROLES[role];

  return (
    <section aria-labelledby="hero-title" className="container-page py-16 sm:py-20">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,1.05fr)] lg:gap-12">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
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
                      setRole(id);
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
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-fg-muted">{profile.tagline}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button asChild variant="primary">
              <Link href="/#work">See the work</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href={active.resumeHref} download>
                {active.resumeLabel} ↓
              </a>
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
      {copied ? "Copied" : "✉ copy email"}
      <span className="sr-only">{email}</span>
    </Button>
  );
}
