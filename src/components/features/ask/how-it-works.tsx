"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THRESHOLD } from "@/lib/ask/engine";

/**
 * "How it works": what the agent is and how it is built, in a modal opened from the page header.
 * Numbers that depend on content (chunks, terms) come from the live index, so they never drift.
 */
export function HowItWorks({ chunks, terms }: { chunks: number; terms: number }) {
  const steps = [
    {
      title: "Index",
      body: `When the page is built, the projects, roles, skills and stories on this site are split into ${chunks} short passages and indexed (${terms} distinct terms). The index ships with the page as plain JSON.`,
    },
    {
      title: "Parse",
      body: "Your question is lower-cased, reduced to word stems, and widened with synonyms, so “internships” also finds “intern”.",
    },
    {
      title: "Route",
      body: "Pattern rules work out what kind of question it is: a project by name, a skill, contact, availability, why he fits an FDE role. A follow-up like “what was the tradeoff?” stays on the last project.",
    },
    {
      title: "Search",
      body: "BM25 (k1 1.2, b 0.75) scores every passage. Passages about the project or story the question is about get a boost.",
    },
    {
      title: "Rank",
      body: `If the best score is under ${THRESHOLD}, the agent says the answer isn't on record and points to Contact instead of guessing.`,
    },
    {
      title: "Answer",
      body: "It takes a lead sentence and up to three supporting ones, word for word from the site, and links every source.",
    },
  ];

  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        <Button variant="secondary" size="sm">
          <Info className="size-3.5" aria-hidden="true" />
          How it works
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-bg/70 backdrop-blur-sm" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-lg outline-none">
          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-h3 font-semibold">How this agent works</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close">
                <X className="size-4" aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="mt-2 text-pretty text-fg-muted">
            It&apos;s a search engine over this site, not a language model. Every answer is made of sentences already written here,
            and every answer links to where they came from.
          </DialogPrimitive.Description>

          {/* A real sequence: the same six stages the pipeline diagram animates. */}
          <ol className="mt-6 space-y-4">
            {steps.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3">
                <span className="pt-px font-mono text-sm text-fg-subtle">{i + 1}</span>
                <div>
                  <p className="font-medium text-fg">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-pretty text-fg-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm leading-relaxed text-fg-muted">
            <p>
              <span className="font-medium text-fg">Why no AI model.</span> It runs entirely in your browser: no API key, no server
              call, and nothing it can make up. It can only repeat what&apos;s on the record.
            </p>
            <p>
              <span className="font-medium text-fg">How it&apos;s checked.</span> A test script asks 34 questions, from project details
              to ones that aren&apos;t on record, and checks each answer against what it should say.
            </p>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
