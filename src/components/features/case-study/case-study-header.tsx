"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { Project } from "@/content/schema";
import { layoutSpring } from "@/lib/motion";
import { COVER_SIZES, sharedIds } from "@/components/features/work/shared-ids";

/**
 * The morph target. Every element carrying a `layoutId` here has a twin in
 * <ProjectCard>; Framer animates between their boxes when one replaces the other.
 */
export function CaseStudyHeader({ project, inDialog }: { project: Project; inDialog: boolean }) {
  const ids = sharedIds(project.slug);
  const title = (
    <m.h1 layoutId={ids.title} transition={layoutSpring} className="w-fit text-h1 font-semibold">
      {project.title}
    </m.h1>
  );
  return (
    <header className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:gap-12">
      <div className="order-2 lg:order-1">
        <FadeIn>
          <p className="font-mono text-xs text-fg-subtle">
            {project.year} · {project.role}
          </p>
        </FadeIn>
        <div className="mt-3">
          {inDialog ? <DialogPrimitive.Title asChild>{title}</DialogPrimitive.Title> : title}
          <m.p layoutId={ids.tagline} transition={layoutSpring} className="mt-2 w-fit text-lg text-fg-muted sm:text-xl">
            {project.tagline}
          </m.p>
        </div>
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tags">
          {project.tags.map((tag, i) => (
            <m.li
              key={tag}
              layoutId={ids.tag(i)}
              transition={layoutSpring}
              className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-fg-muted"
            >
              {tag}
            </m.li>
          ))}
        </ul>
        {project.links.length > 0 && (
          <FadeIn>
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-fg transition-colors hover:border-border-strong hover:bg-surface-2"
                >
                  {l.label}
                  <ArrowUpRight className="size-3.5 text-fg-muted" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          </FadeIn>
        )}
      </div>
      <m.div
        layoutId={ids.cover}
        transition={layoutSpring}
        style={{ borderRadius: 14 }}
        className="relative order-1 aspect-[16/10] overflow-hidden border border-border bg-bg-subtle lg:order-2"
      >
        <Image src={project.cover.src} alt={project.cover.alt} fill priority sizes={COVER_SIZES} className="object-cover" />
      </m.div>
    </header>
  );
}

/** Body content arrives just after the header morph lands, and leaves first on the way back. */
export function FadeIn({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: { ...layoutSpring, delay: 0.12 } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
    >
      {children}
    </m.div>
  );
}
