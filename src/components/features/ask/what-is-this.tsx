"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** "What is this?": what the agent is for, what to ask it, and what it won't do. How it is built lives in HowItWorks. */
export function WhatIsThis() {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        <Button variant="secondary" size="sm">
          <HelpCircle className="size-3.5" aria-hidden="true" />
          What is this?
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-bg/70 backdrop-blur-sm" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-lg outline-none">
          <div className="flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="text-h3 font-semibold">What this agent is</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close">
                <X className="size-4" aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="mt-2 text-pretty text-fg-muted">
            A way to ask about Nitish&apos;s work in your own words, instead of reading every page. It answers from what&apos;s written on
            this site and shows you where each answer came from.
          </DialogPrimitive.Description>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-fg-muted">
            <section>
              <h3 className="font-medium text-fg">What you can ask</h3>
              <ul className="mt-2 space-y-1.5">
                {[
                  "Projects: what was built, the stack, the key decision, the outcome",
                  "Roles: what he did at each company",
                  "Skills: whether he has used a tool, and where",
                  "Fit: why he suits an SDE or a forward deployed engineer role",
                  "Practical: availability, relocation, résumé, how to reach him",
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.5625rem] size-1 shrink-0 rounded-full bg-fg-subtle" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2">Follow-ups work: after a project answer, “what was the tradeoff?” stays on that project.</p>
            </section>

            <section>
              <h3 className="font-medium text-fg">What it won&apos;t do</h3>
              <p className="mt-2">
                It doesn&apos;t guess. If the answer isn&apos;t written on this site, such as salary or personal details, it says so and
                points you to Contact. It isn&apos;t a chatbot or a language model, and it forgets the conversation when you leave
                the page.
              </p>
            </section>

            <section>
              <h3 className="font-medium text-fg">Why it&apos;s here</h3>
              <p className="mt-2">
                It&apos;s a small working example of what he builds: a retrieval system that is fast, cites its sources, and says
                &ldquo;not on record&rdquo; when it should.
              </p>
            </section>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
