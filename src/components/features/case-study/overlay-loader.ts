import type { ComponentType } from "react";

/**
 * Loads the overlay chunk once and exposes it synchronously afterwards.
 *
 * Why not next/dynamic: a lazy component suspends on its first render, so the
 * overlay would mount one commit *after* the URL change. The shared-element
 * morph needs the card to be measured in the same commit the header mounts,
 * so the layer must be able to render the overlay synchronously.
 */
type Overlay = ComponentType<{ slug: string }>;

let loaded: Overlay | null = null;
let pending: Promise<Overlay> | null = null;
const listeners = new Set<() => void>();

export function loadOverlay(): Promise<Overlay> {
  pending ??= import("./case-study-overlay").then((m) => {
    loaded = m.CaseStudyOverlay;
    listeners.forEach((l) => l());
    return loaded;
  });
  return pending;
}

export const getOverlay = () => loaded;

export function subscribeOverlay(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
