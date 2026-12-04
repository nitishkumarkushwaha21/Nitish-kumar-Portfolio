"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { on } from "@/lib/command-bus";

// The palette stays off first-load JS: it is fetched on first use, or on hover/focus of its button.
export const loadPalette = () => import("@/components/features/palette/command-palette");

const CommandPalette = dynamic(() => loadPalette().then((m) => m.CommandPalette), { ssr: false });

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Owns the palette shortcut (⌘K / Ctrl+K, and / outside a field) and mounts
 * the palette lazily the first time it's asked for.
 */
export function CommandCenter() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);

  const openPalette = useCallback(() => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMounted(true);
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !isEditable(e.target) && !paletteOpen) {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    const off = on("palette:open", openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      off();
    };
  }, [openPalette, paletteOpen]);

  if (!paletteMounted) return null;
  return <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />;
}
