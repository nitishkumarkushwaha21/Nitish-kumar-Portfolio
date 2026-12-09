"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** Homepage sections, in the order they appear on the page. */
const SECTIONS = ["work", "metrics", "experience", "skills", "live"] as const;

type SectionId = (typeof SECTIONS)[number];

const sectionLinks = SECTIONS.map((id, index) => ({
  id,
  label: site.sections[id].nav,
  index: String(index + 1).padStart(2, "0"),
}));

/**
 * Full-height section rail for the homepage.
 * The line is tied to scroll position. Each label jumps straight to its section.
 */
export function SectionRail({ role }: { role: "sde" | "fde" }) {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement>>>({});
  const [active, setActive] = useState<SectionId | "">("");

  useEffect(() => {
    let frame = 0;

    const place = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const nodes = SECTIONS.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => !!node);
      if (nodes.length === 0) return;

      const line = window.scrollY + 112;
      const top = (node: HTMLElement) => node.getBoundingClientRect().top + window.scrollY;
      let index = -1;
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (node && top(node) <= line) index = i;
      }

      const listTop = list.getBoundingClientRect().top;
      const center = (id: SectionId) => {
        const link = linkRefs.current[id];
        if (!link) return 0;
        const box = link.getBoundingClientRect();
        return box.top - listTop + box.height / 2;
      };

      const currentId = SECTIONS[index];
      const currentNode = nodes[index];
      const nextId = SECTIONS[index + 1];
      const nextNode = nodes[index + 1];
      let y = 0;
      let visible = false;
      if (currentId && currentNode) {
        visible = true;
        const current = center(currentId);
        if (nextId && nextNode) {
          const span = Math.max(1, top(nextNode) - top(currentNode));
          const t = Math.min(1, Math.max(0, (line - top(currentNode)) / span));
          y = current + (center(nextId) - current) * t;
        } else {
          y = current;
        }
      }

      if (fillRef.current) fillRef.current.style.transform = `scaleY(${y / Math.max(1, list.clientHeight)})`;
      if (dotRef.current) {
        dotRef.current.style.transform = `translateY(${y}px)`;
        dotRef.current.style.opacity = visible ? "1" : "0";
      }

      const next = currentId ?? "";
      setActive((current) => (current === next ? current : next));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(place);
    };

    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const observed = new ResizeObserver(onScroll);
    observed.observe(document.body);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observed.disconnect();
    };
  }, []);

  const jump = (id: SectionId) => (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const url = new URL(window.location.href);
    url.searchParams.set("role", role);
    url.hash = id;
    window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
    setActive(id);
  };

  return (
    <div className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] flex-col border-r border-border px-2 pt-5 lg:flex lg:px-4 lg:pt-10">
      <nav aria-label="On this page" className="relative">
        <span aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-px bg-border lg:left-2" />
        <span
          ref={fillRef}
          aria-hidden="true"
          className="absolute top-0 left-[7px] h-full w-px origin-top bg-accent lg:left-2"
          style={{ transform: "scaleY(0)" }}
        />
        <span
          ref={dotRef}
          aria-hidden="true"
          className="absolute top-0 left-[4px] size-1.5 rounded-full bg-accent opacity-0 lg:left-[5px]"
        />
        <ol ref={listRef} className="flex flex-col gap-3">
          {sectionLinks.map((item) => {
            const current = active === item.id;
            return (
              <li key={item.id}>
                <Link
                  href={`/?role=${role}#${item.id}`}
                  ref={(node) => {
                    linkRefs.current[item.id] = node ?? undefined;
                  }}
                  aria-current={current ? "location" : undefined}
                  onClick={jump(item.id)}
                  className={cn(
                    "relative flex items-center gap-2 rounded-md py-1 pr-1 pl-4 text-[12px] leading-tight transition-[color,transform] duration-300 lg:pl-5 lg:text-[13px]",
                    current ? "translate-x-0.5 text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  <span className={cn("hidden font-mono text-[10px] lg:inline", current ? "text-accent-text" : "text-fg-subtle")}>{item.index}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Pinned to the rail's foot: where to find him. No résumé here: the navbar and the hero already link it. */}
      <ul aria-label="Profiles" className="mt-auto flex flex-col gap-0.5 border-t border-border pt-4 pb-6">
        {RAIL_LINKS.map((l) => {
          const external = l.href.startsWith("http");
          return (
            <li key={l.id}>
              <a
                href={l.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                className="flex items-center gap-2 rounded-md py-1 pr-1 pl-4 text-[13px] text-fg-muted transition-colors hover:text-fg lg:pl-5"
              >
                <Icon name={l.icon} size={14} className="shrink-0 text-fg-subtle" />
                <span className="truncate">{l.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const RAIL_LINK_IDS = ["github", "linkedin", "leetcode", "email"] as const;
const RAIL_LINKS = RAIL_LINK_IDS.map((id) => profile.links.find((l) => l.id === id)).filter((l) => !!l);
