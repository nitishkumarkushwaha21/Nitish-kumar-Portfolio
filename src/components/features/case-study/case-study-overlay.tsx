"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { m } from "framer-motion";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { projects } from "@/content/projects";
import { closeCaseStudy } from "@/lib/case-study-nav";
import { easeOutExpo } from "@/lib/motion";
import { CaseStudyView } from "./case-study-view";

/**
 * Full-viewport case study rendered over the current page. Radix Dialog gives
 * focus trapping, Esc, aria-modal, inert background and focus return to the
 * card; Framer handles the enter/exit and the shared-element morph.
 */
export function CaseStudyOverlay({ slug }: { slug: string }) {
  const project = projects.find((p) => p.slug === slug);
  useReturnFocus(slug);
  if (!project) return null;

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && closeCaseStudy()}>
      <DialogPrimitive.Portal forceMount>
        <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
          <m.div
            // No layoutRoot/layoutScroll here: they make Framer measure this fixed layer in
            // viewport space while the card is measured in page space, so the morph starts
            // one scroll-height away. Plain bounding rects are consistent on both sides.
            className="fixed inset-0 z-50 overflow-y-auto overscroll-contain outline-none"
            initial={{ backgroundColor: "color-mix(in oklch, var(--bg) 0%, transparent)" }}
            animate={{ backgroundColor: "color-mix(in oklch, var(--bg) 100%, transparent)" }}
            exit={{ backgroundColor: "color-mix(in oklch, var(--bg) 0%, transparent)", transition: { duration: 0.3, delay: 0.05 } }}
            transition={{ duration: 0.25, ease: easeOutExpo }}
          >
            <m.div
              className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur-md"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <div className="container-page flex h-14 items-center justify-between gap-4">
                <DialogPrimitive.Close className="inline-flex h-8 items-center gap-2 rounded-md px-2 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back
                </DialogPrimitive.Close>
                <p className="hidden font-mono text-xs text-fg-subtle sm:block">
                  work / <span className="text-fg">{project.slug}</span>
                </p>
                <span className="flex items-center gap-2 text-xs text-fg-subtle">
                  <Kbd>Esc</Kbd> to close
                </span>
              </div>
            </m.div>

            <div className="pt-10 pb-24 sm:pt-14">
              <CaseStudyView project={project} inDialog />
            </div>
          </m.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * On close, put focus back on the card that opened the overlay. Radix's own focus
 * return can't be relied on here: the overlay also closes via the browser's Back
 * button, and can open via Forward, where no trigger was ever focused.
 */
function useReturnFocus(slug: string) {
  useEffect(() => {
    return () => {
      requestAnimationFrame(() => {
        const card = document.querySelector<HTMLElement>(`main a[href="/work/${slug}"]`);
        card?.focus({ preventScroll: true });
      });
    };
  }, [slug]);
}
