"use client";

import { AnimatePresence, m } from "framer-motion";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { commands } from "@/content/commands";
import { profile } from "@/content/profile";
import { complete, findCommand, parseArgs, suggest, tokenize } from "@/lib/terminal/engine";
import type { Line, TerminalContext, Tone } from "@/lib/terminal/types";
import { setTheme } from "@/lib/theme";
import { spring } from "@/lib/motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

type Entry = { id: number; kind: "input" | "output"; line: Line };

const toneClass: Record<Tone, string> = {
  default: "text-fg",
  muted: "text-fg-muted",
  accent: "text-accent-text",
  ok: "text-ok",
  err: "text-err",
  warn: "text-warn",
};

const user = (profile.name.split(" ")[0] ?? "guest").toLowerCase();
const PROMPT = `${user}@portfolio:~$`;
const CHARS_PER_FRAME = 14; // ≈ 840 chars/s at 60fps
const MAX_TYPE_MS = 420; // long outputs speed up so nothing takes longer than this

// Session memory: survives closing/reopening the pane, not a reload.
const session = { history: [] as string[], entries: null as Entry[] | null, nextId: 0 };

const lineLength = (l: Line) => l.reduce((n, tk) => n + tk.text.length, 0);
const toLine = (l: string | Line): Line => (typeof l === "string" ? [{ text: l }] : l);

export function Terminal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return <AnimatePresence>{open && <TerminalPane onClose={() => onOpenChange(false)} />}</AnimatePresence>;
}

function TerminalPane({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const titleId = useId();
  const [entries, setEntries] = useState<Entry[]>(
    () =>
      session.entries ?? [
        { id: session.nextId++, kind: "output", line: [{ text: `Welcome. This terminal is wired to the site's content — try `, tone: "muted" }, { text: "help", tone: "accent" }, { text: ", ", tone: "muted" }, { text: "ls projects", tone: "accent" }, { text: " or ", tone: "muted" }, { text: "whoami", tone: "accent" }, { text: ".", tone: "muted" }] },
      ],
  );
  const [input, setInput] = useState("");
  const [caret, setCaret] = useState(0);
  const [typing, setTyping] = useState<{ fromId: number; chars: number; total: number } | null>(null);
  const historyIndex = useRef<number | null>(null);
  const draft = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    session.entries = entries;
  }, [entries]);

  useEffect(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      const el = returnFocus.current;
      requestAnimationFrame(() => el?.focus?.({ preventScroll: true }));
    };
  }, []);

  // Typewriter: reveal new output progressively; any keypress completes it instantly.
  useEffect(() => {
    if (!typing || typing.chars >= typing.total) return;
    const step = Math.max(CHARS_PER_FRAME, Math.ceil(typing.total / (MAX_TYPE_MS / 16.7)));
    const raf = requestAnimationFrame(() => setTyping((t) => (t ? { ...t, chars: Math.min(t.total, t.chars + step) } : t)));
    return () => cancelAnimationFrame(raf);
  }, [typing]);

  useLayoutEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, typing]);

  const print = useCallback(
    (...lines: (string | Line)[]) => {
      const added = lines.map((l): Entry => ({ id: session.nextId++, kind: "output", line: toLine(l) }));
      setEntries((prev) => [...prev, ...added]);
      if (reduced || !added.length) return;
      const len = added.reduce((n, e) => n + lineLength(e.line), 0);
      // Output printed while a previous chunk is still typing joins the same run.
      setTyping((t) => (t && t.chars < t.total ? { ...t, total: t.total + len } : { fromId: added[0]!.id, chars: 0, total: len }));
    },
    [reduced],
  );

  const ctx: TerminalContext = {
    print,
    clear: () => {
      setEntries([]);
      setTyping(null);
    },
    open: (url) => {
      // Same-origin files (e.g. the résumé PDF) download; everything else opens in a new tab.
      if (url.startsWith("/") && /\.[a-z0-9]+$/i.test(url)) {
        const a = Object.assign(document.createElement("a"), { href: url, download: profile.resume?.filename ?? "" });
        a.click();
      } else window.open(url, "_blank", "noopener,noreferrer");
    },
    navigate: (path) => {
      onClose();
      router.push(path);
    },
    setTheme: (theme) => setTheme(theme),
    close: onClose,
    copy: (text) => navigator.clipboard.writeText(text),
    history: () => session.history,
    commands,
  };

  const execute = async (raw: string) => {
    const value = raw.trim();
    setEntries((prev) => [...prev, { id: session.nextId++, kind: "input", line: [{ text: raw }] }]);
    setTyping(null);
    if (!value) return;
    if (session.history[session.history.length - 1] !== value) session.history.push(value);
    const [name = "", ...rest] = tokenize(value);
    const cmd = findCommand(commands, name);
    if (!cmd) {
      const guess = suggest(name, commands.filter((c) => !c.hidden).flatMap((c) => [c.name, ...(c.aliases ?? [])]));
      return print(
        guess
          ? [{ text: `command not found: ${name}. Did you mean `, tone: "err" }, { text: guess, tone: "accent" }, { text: "?", tone: "err" }]
          : [{ text: `command not found: ${name}. Type `, tone: "err" }, { text: "help", tone: "accent" }, { text: " for a list.", tone: "err" }],
      );
    }
    const args = parseArgs(rest);
    // Positional args with known options get a "did you mean" too, before the command runs.
    for (const [i, spec] of (cmd.args ?? []).entries()) {
      const given = args._[i];
      const options = spec.options?.();
      if (given && options?.length && !options.includes(given)) {
        const guess = suggest(given, options);
        if (guess) {
          return print([{ text: `${cmd.name}: '${given}' not found. Did you mean `, tone: "err" }, { text: `${cmd.name} ${guess}`, tone: "accent" }, { text: "?", tone: "err" }]);
        }
      }
    }
    try {
      await cmd.run(ctx, args);
    } catch (error) {
      print([{ text: `${cmd.name}: ${error instanceof Error ? error.message : String(error)}`, tone: "err" }]);
    }
  };

  const setValue = (v: string) => {
    setInput(v);
    setCaret(v.length);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(v.length, v.length));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typing && typing.chars < typing.total) setTyping((t) => (t ? { ...t, chars: t.total } : t));
    if (e.key === "Enter") {
      e.preventDefault();
      historyIndex.current = null;
      void execute(input);
      setValue("");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const { value, candidates } = complete(input, commands);
      setValue(value);
      if (candidates.length > 1) {
        setEntries((prev) => [...prev, { id: session.nextId++, kind: "input", line: [{ text: input }] }]);
        print([{ text: candidates.join("   "), tone: "accent" }]);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = session.history;
      if (!h.length) return;
      if (historyIndex.current === null) draft.current = input;
      historyIndex.current = historyIndex.current === null ? h.length - 1 : Math.max(0, historyIndex.current - 1);
      setValue(h[historyIndex.current]!);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex.current === null) return;
      const next = historyIndex.current + 1;
      if (next >= session.history.length) {
        historyIndex.current = null;
        setValue(draft.current);
      } else {
        historyIndex.current = next;
        setValue(session.history[next]!);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      ctx.clear();
    } else if (e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      setEntries((prev) => [...prev, { id: session.nextId++, kind: "input", line: [{ text: `${input}^C` }] }]);
      setValue("");
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  // Work out how much of each entry the typewriter has revealed.
  let budget = typing ? typing.chars : Infinity;
  const visible = entries.map((entry) => {
    if (!typing || entry.id < typing.fromId || entry.kind === "input") return { entry, shown: Infinity };
    const len = lineLength(entry.line);
    const shown = Math.max(0, Math.min(len, budget));
    budget -= len;
    return { entry, shown };
  });

  return (
    <m.section
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      initial={{ y: "100%", opacity: 0.6 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: "100%", opacity: 0.6, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
      transition={spring}
      className="fixed inset-x-0 bottom-0 z-[60] flex h-[min(56vh,520px)] flex-col border-t border-border-strong bg-bg/95 shadow-[0_-24px_48px_-24px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:inset-x-4 sm:bottom-4 sm:rounded-xl sm:border"
    >
      <header className="flex h-10 shrink-0 items-center gap-3 border-b border-border px-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-surface-3" />
          <span className="size-2.5 rounded-full bg-surface-3" />
          <span className="size-2.5 rounded-full bg-surface-3" />
        </span>
        <h2 id={titleId} className="flex-1 truncate text-center font-mono text-xs text-fg-muted">
          {PROMPT.replace(/:~\$$/, "")} — terminal
        </h2>
        <span className="hidden font-mono text-[10px] text-fg-subtle sm:inline">Ctrl+` · Esc</span>
        <button type="button" onClick={onClose} aria-label="Close terminal" className="grid size-7 place-items-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg">
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      {/* Clicking anywhere in the pane focuses the prompt, like a real terminal. */}
      <div
        ref={logRef}
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 font-mono text-[13px] leading-relaxed"
        onMouseUp={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Terminal output">
          {visible.map(({ entry, shown }) =>
            shown === 0 ? null : (
              <div key={entry.id} className="break-words whitespace-pre-wrap">
                {entry.kind === "input" && <span className="mr-2 text-ok select-none">{PROMPT}</span>}
                <LineView line={entry.line} limit={shown} />
              </div>
            ),
          )}
        </div>

        <div className="relative flex">
          <label htmlFor={`${titleId}-input`} className="mr-2 shrink-0 text-ok select-none">
            {PROMPT}
          </label>
          <div className="relative min-w-0 flex-1">
            {/* Mirror with a block cursor; the real input sits on top, transparent, so IME/paste/a11y all work natively. */}
            <div aria-hidden="true" className="pointer-events-none break-all whitespace-pre-wrap">
              <span>{input.slice(0, caret)}</span>
              <span className="animate-blink bg-accent text-on-accent motion-reduce:animate-none">{input[caret] ?? " "}</span>
              <span>{input.slice(caret + 1)}</span>
            </div>
            <input
              ref={inputRef}
              id={`${titleId}-input`}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCaret(e.target.selectionStart ?? e.target.value.length);
                historyIndex.current = null;
              }}
              onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-describedby={`${titleId}-hint`}
              className="absolute inset-0 w-full bg-transparent text-transparent caret-transparent outline-none selection:bg-accent-soft"
            />
          </div>
        </div>
        <p id={`${titleId}-hint`} className="sr-only">
          Type a command and press Enter. Tab completes, up and down arrows browse history, Escape closes.
        </p>
      </div>
    </m.section>
  );
}

function LineView({ line, limit }: { line: Line; limit: number }) {
  let remaining = limit;
  return (
    <>
      {line.map((tk, i) => {
        if (remaining <= 0) return null;
        const text = tk.text.slice(0, remaining);
        remaining -= tk.text.length;
        const cls = cn(toneClass[tk.tone ?? "default"]);
        return tk.href ? (
          <a key={i} href={tk.href} className={cn(cls, "underline decoration-border-strong underline-offset-2 hover:decoration-accent")} {...(tk.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
            {text}
          </a>
        ) : (
          <span key={i} className={cls}>
            {text}
          </span>
        );
      })}
    </>
  );
}
