"use client";

import Editor, { loader, type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme";

// Pinned, so the reachability probe and the loader agree on the exact files.
const MONACO_VS = "https://cdn.jsdelivr.net/npm/monaco-editor@0.55.1/min/vs";

type Props = { value: string; onChange: (v: string) => void; onRun: () => void; onReady: () => void; onError: () => void; height: number };

/** Resolve any CSS colour (oklch, color-mix, var()) to #rrggbb — Monaco themes only accept hex. */
function cssColor(varName: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${varName})`;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((n) => (n ?? 0).toString(16).padStart(2, "0")).join("")}`;
}

function defineTheme(monaco: Parameters<BeforeMount>[0], name: string, base: "vs-dark" | "vs") {
  const c = (v: string) => cssColor(v).slice(1);
  monaco.editor.defineTheme(name, {
    base,
    inherit: true,
    rules: [
      { token: "comment", foreground: c("--fg-subtle"), fontStyle: "italic" },
      { token: "keyword", foreground: c("--accent-text") },
      { token: "string", foreground: c("--ok") },
      { token: "number", foreground: c("--warn") },
    ],
    colors: {
      "editor.background": cssColor("--bg-subtle"),
      "editor.foreground": cssColor("--fg"),
      "editorLineNumber.foreground": cssColor("--fg-subtle"),
      "editorLineNumber.activeForeground": cssColor("--fg"),
      "editor.lineHighlightBackground": cssColor("--surface"),
      "editor.selectionBackground": cssColor("--surface-3"),
      "editorCursor.foreground": cssColor("--accent"),
      "editorIndentGuide.background1": cssColor("--border"),
    },
  });
}

export function MonacoEditor({ value, onChange, onRun, onReady, onError, height }: Props) {
  const theme = useTheme() ?? "dark";
  // Probe the CDN before calling loader.init(): on a network failure the loader leaks an
  // unhandled rejection (its makeCancelable() chains .then without a catch), so only init
  // once we know the script is reachable; otherwise fall back to the plain editor.
  const [loaded, setLoaded] = useState(false);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  useEffect(() => {
    let cancelled = false;
    let init: ReturnType<typeof loader.init> | undefined;
    loader.config({ paths: { vs: MONACO_VS } });
    fetch(`${MONACO_VS}/loader.js`, { mode: "no-cors", cache: "force-cache" })
      .then(() => {
        if (cancelled) return;
        init = loader.init();
        init.then(() => !cancelled && setLoaded(true)).catch(() => {});
      })
      .catch(() => !cancelled && onErrorRef.current());
    return () => {
      cancelled = true;
      init?.cancel();
    };
  }, []);
  const monacoRef = useRef<Parameters<BeforeMount>[0] | null>(null);
  const runRef = useRef(onRun);
  runRef.current = onRun;

  // Re-derive the editor theme from CSS tokens whenever the site theme flips.
  useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    defineTheme(monaco, `site-${theme}`, theme === "dark" ? "vs-dark" : "vs");
    monaco.editor.setTheme(`site-${theme}`);
  }, [theme]);

  const beforeMount: BeforeMount = (monaco) => {
    monacoRef.current = monaco;
    defineTheme(monaco, `site-${theme}`, theme === "dark" ? "vs-dark" : "vs");
  };

  const onMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
    onReady();
  };

  if (!loaded) return null;
  return (
    <Editor
      height={height}
      defaultLanguage="javascript"
      value={value}
      onChange={(v) => onChange(v ?? "")}
      theme={`site-${theme}`}
      beforeMount={beforeMount}
      onMount={onMount}
      loading={null}
      options={{
        ariaLabel: "Code editor. Press Control+M to toggle whether Tab moves focus out of the editor.",
        // Monaco measures glyphs on a canvas, where var() doesn't resolve — pass the real family name.
        fontFamily: `${getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono")}, ui-monospace, monospace`,
        fontSize: 13,
        lineHeight: 19,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 16, bottom: 16 },
        renderLineHighlight: "line",
        overviewRulerLanes: 0,
        tabSize: 2,
        automaticLayout: true,
        accessibilitySupport: "auto",
      }}
    />
  );
}
