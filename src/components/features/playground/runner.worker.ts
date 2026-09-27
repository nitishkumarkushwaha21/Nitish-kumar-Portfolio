/// <reference lib="webworker" />
/**
 * Sandboxed runner for the case-study playground.
 * - A Worker has no DOM, cookies or access to the page.
 * - Network and storage APIs are removed below before any user code runs.
 * - The host terminates this worker after a time limit, so infinite loops die.
 * - One worker per run: every run starts from clean globals.
 */
export type RunnerMessage =
  | { type: "log" | "info" | "warn" | "error"; text: string }
  | { type: "result"; text: string }
  | { type: "done"; ms: number };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

for (const key of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel", "Worker"]) {
  try {
    Object.defineProperty(ctx, key, { value: undefined, configurable: false, writable: false });
  } catch {
    /* non-configurable in this engine — best effort */
  }
}

const post = (msg: RunnerMessage) => ctx.postMessage(msg);

function format(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === "function") return `[Function ${value.name || "anonymous"}]`;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

ctx.onmessage = async (event: MessageEvent<{ code: string }>) => {
  const started = performance.now();
  const make = (type: "log" | "info" | "warn" | "error") => (...args: unknown[]) => post({ type, text: args.map(format).join(" ") });
  const sandboxConsole = { log: make("log"), info: make("info"), warn: make("warn"), error: make("error") };
  try {
    // Top-level await is allowed; `return` sends a value to the output panel.
    const fn = new Function("console", `"use strict";\nreturn (async () => {\n${event.data.code}\n})();`);
    const result: unknown = await fn(sandboxConsole);
    if (result !== undefined) post({ type: "result", text: format(result) });
  } catch (error) {
    post({ type: "error", text: format(error) });
  }
  post({ type: "done", ms: performance.now() - started });
};
