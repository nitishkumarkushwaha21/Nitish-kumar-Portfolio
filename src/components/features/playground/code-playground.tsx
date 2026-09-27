"use client";

import { Play, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { useModKey } from "@/components/features/shell/command-buttons";
import type { RunnerMessage } from "./runner.worker";

const EDITOR_HEIGHT = 340;
const TIME_LIMIT_MS = 2000;

// Monaco is ~2MB: never SSR'd, only fetched once the playground nears the viewport.
const MonacoEditor = dynamic(() => import("./monaco-editor").then((m) => m.MonacoEditor), {
  ssr: false,
  loading: () => null,
});

type Line = { kind: "log" | "info" | "warn" | "error" | "result" | "meta"; text: string };

type Props = { title: string; description?: string; initialCode: string };

export function CodePlayground({ title, description, initialCode }: Props) {
  const [code, setCode] = useState(initialCode);
  const [lines, setLines] = useState<Line[]>([]);
  const [running, setRunning] = useState(false);
  const [near, setNear] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  const [editorFailed, setEditorFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef(code);
  codeRef.current = code;
  const mod = useModKey();

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = useCallback(() => {
    setRunning(true);
    setLines([]);
    const worker = new Worker(new URL("./runner.worker.ts", import.meta.url), { type: "module" });
    const timeout = setTimeout(() => {
      worker.terminate();
      setLines((l) => [...l, { kind: "error", text: `Stopped: exceeded ${TIME_LIMIT_MS}ms time limit (infinite loop?)` }]);
      setRunning(false);
    }, TIME_LIMIT_MS);
    worker.onmessage = (e: MessageEvent<RunnerMessage>) => {
      const msg = e.data;
      if (msg.type === "done") {
        clearTimeout(timeout);
        worker.terminate();
        setLines((l) => [...l, { kind: "meta", text: `finished in ${msg.ms.toFixed(1)}ms` }]);
        setRunning(false);
      } else {
        setLines((l) => [...l, { kind: msg.type, text: msg.text }]);
      }
    };
    worker.onerror = (e) => {
      clearTimeout(timeout);
      worker.terminate();
      setLines((l) => [...l, { kind: "error", text: e.message || "Worker failed to start" }]);
      setRunning(false);
    };
    worker.postMessage({ code: codeRef.current });
  }, []);

  return (
    <div ref={rootRef} className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          {description && <p className="mt-0.5 text-xs text-fg-muted">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCode(initialCode)} aria-label="Reset code">
            <RotateCcw className="size-3.5" aria-hidden="true" />
          </Button>
          <Button variant="accent" size="sm" onClick={run} disabled={running} aria-keyshortcuts="Meta+Enter Control+Enter">
            <Play className="size-3.5" aria-hidden="true" />
            {running ? "Running…" : "Run"}
            <Kbd aria-hidden="true" className="w-10 border-transparent bg-black/15 text-on-accent">{mod}↵</Kbd>
          </Button>
        </div>
      </div>

      <div className="relative" style={{ height: EDITOR_HEIGHT }}>
        {/* Progressive: a real, editable textarea from first paint (and if the Monaco CDN is
            unreachable). Monaco replaces it once loaded — same size, so no layout shift. */}
        {!editorReady && (
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                run();
              }
            }}
            spellCheck={false}
            aria-label={`${title} — code editor`}
            className="absolute inset-0 resize-none bg-bg-subtle p-4 pl-[3.25rem] font-mono text-[13px] leading-[19px] text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-inset"
          />
        )}
        {near && !editorFailed && (
          <div className={cn("absolute inset-0 transition-opacity duration-300", editorReady ? "opacity-100" : "pointer-events-none opacity-0")}>
            <MonacoEditor
              value={code}
              onChange={setCode}
              onRun={run}
              onReady={() => setEditorReady(true)}
              onError={() => setEditorFailed(true)}
              height={EDITOR_HEIGHT}
            />
          </div>
        )}
      </div>

      <div className="border-t border-border bg-bg-subtle">
        <div className="flex items-center justify-between px-4 py-2">
          <p className="font-mono text-[11px] text-fg-muted">output</p>
          <p className="font-mono text-[10px] text-fg-subtle">
            {editorFailed ? "plain editor (Monaco CDN unreachable) · " : ""}Web Worker · no network · {TIME_LIMIT_MS / 1000}s limit
          </p>
        </div>
        <div role="log" aria-live="polite" aria-label="Program output" className="max-h-48 min-h-16 overflow-auto px-4 pb-3 font-mono text-xs leading-relaxed">
          {lines.length === 0 ? (
            <p className="text-fg-subtle">Press Run to execute.</p>
          ) : (
            lines.map((l, i) => (
              <pre
                key={i}
                className={cn(
                  "whitespace-pre-wrap",
                  l.kind === "error" && "text-err",
                  l.kind === "warn" && "text-warn",
                  l.kind === "result" && "text-accent-text",
                  l.kind === "meta" && "text-fg-subtle",
                )}
              >
                {l.kind === "result" ? `← ${l.text}` : l.text}
              </pre>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
