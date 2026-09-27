"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { on } from "@/lib/command-bus";

// Neither widget ships in first-load JS: each is fetched on first use (or on hover/focus of its button).
export const loadPalette = () => import("@/components/features/palette/command-palette");
export const loadTerminal = () => import("@/components/features/terminal/terminal");

const CommandPalette = dynamic(() => loadPalette().then((m) => m.CommandPalette), { ssr: false });
const Terminal = dynamic(() => loadTerminal().then((m) => m.Terminal), { ssr: false });

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Owns the global shortcuts (⌘K / Ctrl+K for the palette, Ctrl+` for the
 * terminal) and mounts each widget lazily the first time it's asked for.
 */
export function CommandCenter() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mounted, setMounted] = useState({ palette: false, terminal: false });

  const openPalette = useCallback(() => {
    setMounted((m) => ({ ...m, palette: true }));
    setPaletteOpen(true);
  }, []);
  const setTerminal = useCallback((open: boolean) => {
    if (open) setMounted((m) => ({ ...m, terminal: true }));
    setTerminalOpen(open);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMounted((m) => ({ ...m, palette: true }));
        setPaletteOpen((o) => !o);
      } else if (e.ctrlKey && e.key === "`") {
        e.preventDefault();
        setMounted((m) => ({ ...m, terminal: true }));
        setTerminalOpen((o) => !o);
      } else if (e.key === "/" && !isEditable(e.target) && !paletteOpen) {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    const offs = [
      on("palette:open", openPalette),
      on("terminal:open", () => setTerminal(true)),
      on("terminal:toggle", () => {
        setMounted((m) => ({ ...m, terminal: true }));
        setTerminalOpen((o) => !o);
      }),
    ];
    return () => {
      window.removeEventListener("keydown", onKey);
      offs.forEach((off) => off());
    };
  }, [openPalette, setTerminal, paletteOpen]);

  // Let the header's toggle reflect state for aria-expanded.
  useEffect(() => {
    document.documentElement.dataset.terminal = terminalOpen ? "open" : "closed";
  }, [terminalOpen]);

  return (
    <>
      {mounted.palette && (
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          onOpenTerminal={() => {
            setPaletteOpen(false);
            setTerminal(true);
          }}
        />
      )}
      {mounted.terminal && <Terminal open={terminalOpen} onOpenChange={setTerminal} />}
    </>
  );
}
