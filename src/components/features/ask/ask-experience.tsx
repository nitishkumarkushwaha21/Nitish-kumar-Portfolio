"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SOURCES, type Source } from "@/lib/ask/corpus";
import { answer } from "@/lib/ask/engine";
import { FLOW_NODES } from "@/lib/ask/flow";
import type { SearchIndex } from "@/lib/ask/search-index";
import { AgentFlow } from "./agent-flow";
import { AskChat, STARTERS, type Turn } from "./ask-chat";
import { HowItWorks } from "./how-it-works";
import { WhatIsThis } from "./what-is-this";

/** The same name the pipeline diagram gives the source, so the tag and the node match. */
const sourceLabel = (s: Source) => FLOW_NODES.find((n) => n.id === s)?.label ?? s;

/** /ask: the page heading with its actions, then the pipeline on the left and the chat on the right (chat first on phones). */
export function AskExperience({ index, heading, scope }: { index: SearchIndex; heading: ReactNode; scope: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [previewQuestion, setPreviewQuestion] = useState<string | null>(null);
  const nextId = useRef(1);
  const entity = useRef<string | undefined>(undefined);
  const current = turns[turns.length - 1];
  const busy = !!current && !current.revealed;

  // Run each starter through the real engine once, so its tag and its hover preview show
  // exactly the sources the answer will use. Cheap: a few milliseconds for all six.
  const routes = useMemo(
    () =>
      STARTERS.map((question) => {
        const result = answer(question, index);
        const hits = result.trace.find((s) => s.id === "fanout")?.hits ?? {};
        const lit = SOURCES.filter((s) => (hits[s] ?? 0) > 0);
        const sources: Source[] = result.status === "not-on-record" || lit.length === 0 ? ["profile"] : lit;
        // Tag by where the answer's lead sentence comes from, not by hit count: "Why does he fit an FDE role?"
        // matches many project passages but is answered from a story.
        const lead = index.chunks.find((c) => c.id === result.chunkIds[0]);
        const primary: Source = lead?.source ?? sources[0]!;
        return { question, sources, primary };
      }),
    [index],
  );
  const starters = routes.map((r) => ({ question: r.question, source: sourceLabel(r.primary) }));
  const preview = turns.length === 0 ? (routes.find((r) => r.question === previewQuestion)?.sources ?? null) : null;

  const ask = useCallback(
    (question: string) => {
      const result = answer(question, index, { entity: entity.current });
      if (result.status === "answered" && result.entity) entity.current = result.entity;
      const id = nextId.current++;
      setTurns((ts) => [...ts, { id, question, result, revealed: false }]);
    },
    [index],
  );

  const reveal = useCallback((id: number) => {
    setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, revealed: true } : t)));
  }, []);

  const reset = () => {
    entity.current = undefined;
    setTurns([]);
  };

  return (
    <>
      {/* Heading left, page actions right: the actions belong to the whole page, not to one panel. */}
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 xl:shrink-0">
        {heading}
        <div className="flex flex-wrap items-center gap-2">
          <WhatIsThis />
          <HowItWorks chunks={index.chunks.length} terms={Object.keys(index.df).length} />
          {turns.length > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={reset} disabled={busy}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Start over
            </Button>
          )}
        </div>
      </div>

      {/* Stacked: chat first, so the input is reachable on phones. Side by side (xl+, any narrower and the
          diagram's text gets too small): pipeline on the left, chat on the right. DOM order stays chat-first for keyboard and screen readers.
          xl+: fills the height the page gives it (see app/(site)/ask/page.tsx); both panels stretch to it. */}
      <div className="mt-6 grid items-start gap-6 xl:mt-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)] xl:items-stretch">
        <AskChat turns={turns} busy={busy} onAsk={ask} starters={starters} scope={scope} onPreview={setPreviewQuestion} />
        <aside className="w-full max-w-3xl xl:order-first xl:min-h-0 xl:max-w-none" aria-label="How the agent answered">
          <AgentFlow
            key={current?.id ?? 0}
            result={current?.result ?? null}
            preview={preview}
            onDone={current ? () => reveal(current.id) : undefined}
            className="xl:flex xl:h-full xl:flex-col"
          />
        </aside>
      </div>
    </>
  );
}
