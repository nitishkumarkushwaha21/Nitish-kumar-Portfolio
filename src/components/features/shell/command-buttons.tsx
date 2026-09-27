"use client";

import { Search } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { emit } from "@/lib/command-bus";
import { loadPalette, loadTerminal } from "./command-center";

const noop = () => () => {};
/** "⌘" on Apple platforms, "Ctrl" elsewhere. Server renders "⌘", corrected after hydration without a mismatch. */
export function useModKey() {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl"),
    () => "⌘",
  );
}

export function CommandButtons() {
  const mod = useModKey();
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="gap-2 pr-1.5 text-fg-muted"
        aria-keyshortcuts="Meta+K Control+K"
        onPointerEnter={loadPalette}
        onFocus={loadPalette}
        onClick={() => emit("palette:open")}
      >
        <Search className="size-3.5" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Search</span>
        <span className="sr-only"> (command palette)</span>
        {/* Fixed width: "⌘ K" becomes "Ctrl K" after hydration on non-Apple platforms — no shift. */}
        <Kbd aria-hidden="true" className="hidden w-11 sm:inline-flex">
          {mod} K
        </Kbd>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="font-mono text-xs"
        aria-label="Toggle terminal"
        aria-keyshortcuts="Control+`"
        onPointerEnter={loadTerminal}
        onFocus={loadTerminal}
        onClick={() => emit("terminal:toggle")}
      >
        <span aria-hidden="true">&gt;_</span>
      </Button>
    </>
  );
}

/** Inline hint that opens the palette — usable from server-rendered sections. */
export function PaletteHint({ label }: { label: string }) {
  const mod = useModKey();
  return (
    <Button variant="ghost" onPointerEnter={loadPalette} onFocus={loadPalette} onClick={() => emit("palette:open")}>
      {label}
      <Kbd aria-hidden="true" className="w-11">
        {mod} K
      </Kbd>
    </Button>
  );
}
