import Link from "next/link";
import { ArrowUpRight, CircleSlash } from "lucide-react";
import type { AskResult, SourceRef } from "@/lib/ask/engine";
import { cn } from "@/lib/utils";

const SOURCE_LABEL: Record<SourceRef["source"], string> = {
  projects: "project",
  experience: "experience",
  skills: "skills",
  stories: "story",
  profile: "profile",
};

/** One answer: plain text from the corpus, never markdown or HTML. */
export function AnswerView({ result, onAsk, busy = false }: { result: AskResult; onAsk: (q: string) => void; busy?: boolean }) {
  const notOnRecord = result.status === "not-on-record";
  // Readability: the lead is the answer, so it carries the weight; bullets are supporting detail at body size
  // with room between them. Line length is capped (~68ch) so long bullets don't run the full panel width.
  const body = (
    <>
      <p className="text-[1.0625rem] leading-snug font-medium text-pretty text-fg">{result.lead}</p>
      {result.bullets.length > 0 && (
        <ul className="mt-3 space-y-2.5">
          {result.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[0.9375rem] leading-relaxed text-pretty text-fg-muted">
              <span aria-hidden="true" className="mt-[0.6875rem] size-1 shrink-0 rounded-full bg-fg-subtle" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  return (
    <div className="max-w-[68ch] space-y-4">
      {notOnRecord && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/50 px-2 py-0.5 font-mono text-[11px] text-warn">
          <CircleSlash className="size-3" aria-hidden="true" />
          Not on record
        </span>
      )}

      {result.quoted ? (
        <figure className="border-l-2 border-border-strong pl-3">
          <figcaption className="mb-1.5 font-mono text-[11px] text-fg-subtle">{result.quoted}</figcaption>
          {body}
        </figure>
      ) : (
        body
      )}

      {result.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-fg-subtle">sources</span>
          {result.sources.map((s) => (
            <SourceChip key={s.href} source={s} />
          ))}
        </div>
      )}

      {result.suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {result.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onAsk(s)}
              disabled={busy}
              className="rounded-full border border-dashed border-border-strong px-3 py-1 text-xs text-fg-muted transition-[color,border-color,opacity] hover:border-accent hover:text-fg disabled:pointer-events-none disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SourceChip({ source: s }: { source: SourceRef }) {
  const className = cn(
    "group inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2 py-1 text-xs text-fg transition-colors hover:border-accent/60",
  );
  const inner = (
    <>
      <span className="font-mono text-[10px] text-fg-subtle">{SOURCE_LABEL[s.source]}</span>
      <span className="truncate">{s.label}</span>
      <ArrowUpRight className="size-3 shrink-0 text-fg-subtle transition-colors group-hover:text-accent-text" aria-hidden="true" />
    </>
  );
  if (s.href.startsWith("/") && !s.href.endsWith(".pdf"))
    return (
      <Link href={s.href} className={className}>
        {inner}
      </Link>
    );
  const external = s.href.startsWith("http");
  return (
    <a href={s.href} className={className} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
      {inner}
    </a>
  );
}
