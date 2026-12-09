"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { MAX_QUESTION_LENGTH, type AskResult } from "@/lib/ask/engine";
import { cn } from "@/lib/utils";
import { AnswerView } from "./answer-view";

export type Turn = { id: number; question: string; result: AskResult; revealed: boolean };

export const STARTERS = [
  "Has he built payment systems?",
  "Why does he fit an FDE role?",
  "What AI has he shipped?",
  "What's the toughest bug he fixed?",
  "Is he open to relocation?",
  "How can I contact him?",
];

/** A starter question and the pipeline source it mostly draws on (worked out by running it, not hand-labelled). */
export type Starter = { question: string; source: string };

type Props = {
  turns: Turn[];
  busy: boolean;
  onAsk: (question: string) => void;
  starters: Starter[];
  /** One plain line saying what the agent searches. */
  scope: string;
  /** Hovering or focusing a starter previews its route on the pipeline; null clears it. */
  onPreview: (question: string | null) => void;
};

export function AskChat({ turns, busy, onAsk, starters, scope, onPreview }: Props) {
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const last = turns[turns.length - 1];
  const idle = turns.length === 0;

  // Keep the newest turn in view as it arrives and again when its answer is revealed.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [turns.length, last?.revealed]);

  // The input moves from the middle of the panel to the bottom after the first question, which remounts it.
  // Keep the cursor in it so the next question can be typed straight away.
  useEffect(() => {
    if (turns.length === 1) inputRef.current?.focus({ preventScroll: true });
  }, [turns.length]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q || busy) return;
    onAsk(q);
    setDraft("");
  };
  const ask = (q: string) => {
    if (busy) return;
    onPreview(null);
    onAsk(q);
    inputRef.current?.focus();
  };

  const form = (
    <form onSubmit={submit} className={cn("flex items-center gap-2", idle ? "mt-5" : "border-t border-border p-3")}>
      <label htmlFor="ask-input" className="sr-only">
        Your question
      </label>
      <input
        ref={inputRef}
        id="ask-input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={MAX_QUESTION_LENGTH}
        placeholder="Ask a question about his work…"
        autoComplete="off"
        className={cn(
          "min-w-0 flex-1 rounded-md border border-border bg-bg px-3 text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-1 focus-visible:outline-offset-0",
          idle ? "h-11 text-[0.9375rem]" : "h-10 text-sm",
        )}
      />
      {draft.length > MAX_QUESTION_LENGTH - 60 && (
        <span className="shrink-0 font-mono text-[11px] text-fg-subtle">{MAX_QUESTION_LENGTH - draft.length}</span>
      )}
      <Button type="submit" variant="accent" size={idle ? "lg" : "icon"} className={idle ? "w-11 px-0" : undefined} disabled={busy || !draft.trim()} aria-label="Ask">
        <ArrowUp className="size-4" aria-hidden="true" />
      </Button>
    </form>
  );

  return (
    <div className="flex min-h-[28rem] flex-col rounded-xl border border-border bg-surface xl:h-full xl:min-h-0">
      <div ref={listRef} className="flex max-h-[min(62vh,620px)] min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5 xl:max-h-none" aria-live="polite" aria-busy={busy}>
        {idle ? (
          // Search-first: before the first question the input sits with the intro and the suggestions,
          // centered in the panel, so the one thing to do is in the middle of it.
          <div className="mx-auto my-auto w-full max-w-xl">
            <p className="text-lg text-pretty text-fg">Ask about his projects, skills, experience, or why he fits a role.</p>
            <p className="mt-1 text-sm text-pretty text-fg-muted">{scope}</p>
            {form}
            <ul className="mt-5" aria-label="Suggested questions">
              {starters.map((s) => (
                <li key={s.question}>
                  <button
                    type="button"
                    onClick={() => ask(s.question)}
                    onMouseEnter={() => onPreview(s.question)}
                    onMouseLeave={() => onPreview(null)}
                    onFocus={() => onPreview(s.question)}
                    onBlur={() => onPreview(null)}
                    className="-mx-3 flex w-[calc(100%+1.5rem)] items-baseline justify-between gap-4 rounded-md px-3 py-2 text-left transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
                  >
                    <span className="text-[0.9375rem] text-fg">{s.question}</span>
                    <span className="shrink-0 text-xs text-fg-subtle">
                      <span className="sr-only">Mostly from </span>
                      {s.source}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          turns.map((t) => (
            <article key={t.id} className="space-y-3">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-surface-3 px-3.5 py-2 text-sm text-fg">{t.question}</p>
              {t.revealed ? (
                <AnswerView result={t.result} onAsk={ask} busy={busy} />
              ) : (
                <p className="flex items-center gap-2 font-mono text-xs text-fg-subtle">
                  <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
                  searching the record…
                </p>
              )}
            </article>
          ))
        )}
      </div>

      {!idle && form}
    </div>
  );
}
