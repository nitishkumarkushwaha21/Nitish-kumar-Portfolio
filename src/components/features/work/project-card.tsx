"use client";

import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { Project } from "@/content/schema";
import { caseStudyHref, isPlainClick, openCaseStudy } from "@/lib/case-study-nav";
import { layoutSpring } from "@/lib/motion";
import { loadOverlay } from "@/components/features/case-study/case-study-layer";
import { COVER_SIZES, sharedIds } from "./shared-ids";

type CardProject = Pick<Project, "slug" | "title" | "tagline" | "summary" | "year" | "tags" | "cover">;

export function ProjectCard({ project, priority = false }: { project: CardProject; priority?: boolean }) {
  const ids = sharedIds(project.slug);
  const href = caseStudyHref(project.slug);
  // Subscribing to the URL makes this card re-render in the same commit the
  // overlay mounts, so Framer snapshots its *current* box for the morph.
  usePathname();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-panel focus-within:border-border-strong">
      <m.div
        layoutId={ids.cover}
        transition={layoutSpring}
        style={{ borderRadius: 0 }}
        className="relative aspect-[16/10] overflow-hidden border-b border-border bg-bg-subtle"
      >
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes={COVER_SIZES}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
      </m.div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="font-mono text-[11px] text-fg-subtle">{project.year}</p>
        <div>
          <m.h3 layoutId={ids.title} transition={layoutSpring} className="w-fit text-h3 font-semibold">
            {project.title}
          </m.h3>
          <m.p layoutId={ids.tagline} transition={layoutSpring} className="w-fit text-sm text-fg-muted">
            {project.tagline}
          </m.p>
        </div>
        <p className="text-sm leading-relaxed text-fg-muted">{project.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2" aria-label="Tags">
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
      </div>
      <ArrowUpRight
        aria-hidden="true"
        className="absolute top-3 right-3 size-8 rounded-full border border-border bg-bg/70 p-1.5 text-fg opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
      />
      {/* Stretched link: the whole card is one real, crawlable, middle-clickable link. */}
      <a
        href={href}
        className="absolute inset-0 rounded-xl"
        aria-label={`${project.title} case study: ${project.tagline}`}
        onPointerEnter={loadOverlay}
        onFocus={loadOverlay}
        onClick={(e) => {
          if (!isPlainClick(e)) return;
          e.preventDefault();
          // Usually already loaded on hover/focus; on touch devices this is the first request.
          void loadOverlay().then(() => openCaseStudy(project.slug));
        }}
      />
    </article>
  );
}
