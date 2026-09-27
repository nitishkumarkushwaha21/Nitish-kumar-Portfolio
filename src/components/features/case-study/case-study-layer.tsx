"use client";

import { AnimatePresence } from "framer-motion";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { getOverlay, loadOverlay, subscribeOverlay } from "./overlay-loader";

export { loadOverlay };

/**
 * Lives in the root layout, so it persists across navigations — which is what
 * lets AnimatePresence play the exit (the header morphing back into its card)
 * when the user presses Back.
 *
 * Shows the overlay when the URL is /work/<slug> but the rendered route is
 * something else (the URL was pushed by a card click). On a real navigation to
 * /work/<slug> the selected segment is "work" and the page renders instead.
 */
export function CaseStudyLayer() {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  const Overlay = useSyncExternalStore(subscribeOverlay, getOverlay, () => null);
  const slug = segment === "work" ? null : (/^\/work\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null);

  // Arriving on a pushed entry via Forward before the chunk was ever loaded.
  useEffect(() => {
    if (slug && !Overlay) void loadOverlay();
  }, [slug, Overlay]);

  return <AnimatePresence>{slug && Overlay && <Overlay key={slug} slug={slug} />}</AnimatePresence>;
}
