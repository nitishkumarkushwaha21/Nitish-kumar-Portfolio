"use client";

import { Command } from "cmdk";
import { ArrowRight, Briefcase, CornerDownLeft, FileText, FolderGit2, Hash, Mail, MoonStar, Wrench } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { loadOverlay } from "@/components/features/case-study/overlay-loader";
import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { skills } from "@/content/skills";
import { openCaseStudy } from "@/lib/case-study-nav";
import { toggleTheme } from "@/lib/theme";

type Item = {
  id: string;
  group: "Projects" | "Experience" | "Skills" | "Navigate" | "Actions";
  label: string;
  hint?: string;
  keywords?: string[];
  icon: ReactNode;
  run: () => void;
};

// "Remembered in memory": survives closing the palette, not a reload — no storage, no consent questions.
const recent: string[] = [];
const remember = (id: string) => {
  const i = recent.indexOf(id);
  if (i >= 0) recent.splice(i, 1);
  recent.unshift(id);
  recent.length = Math.min(recent.length, 5);
};

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function CommandPalette({ open, onOpenChange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");

  // Everything derives from content, so new projects/roles/skills/links appear here automatically.
  const items = useMemo<Item[]>(() => {
    const go = (href: string) => {
      if (pathname === "/" && href.startsWith("/#")) {
        const id = href.slice(2);
        const target = document.getElementById(id);
        if (target) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
        const url = new URL(window.location.href);
        url.hash = id;
        window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
        return;
      }
      router.push(href);
    };
    return [
      ...projects.map((p): Item => ({
        id: `project:${p.slug}`,
        group: "Projects",
        label: p.title,
        hint: p.tagline,
        keywords: [...p.tags, ...p.stack, p.slug],
        icon: <FolderGit2 />,
        // On the home page the card is on screen, so open the overlay and let it morph; elsewhere, navigate.
        run: () => (pathname === "/" ? void loadOverlay().then(() => openCaseStudy(p.slug)) : go(`/work/${p.slug}`)),
      })),
      ...experience.map((e): Item => ({
        id: `exp:${e.id}`,
        group: "Experience",
        label: `${e.title} · ${e.organization}`,
        hint: e.end === "present" ? "current" : e.end.slice(0, 4),
        keywords: [...e.stack, e.kind],
        icon: <Briefcase />,
        run: () => go("/#experience"),
      })),
      ...skills.flatMap((g) =>
        g.skills.map((s): Item => ({
          id: `skill:${g.id}:${s.name}`,
          group: "Skills",
          label: s.name,
          hint: g.label,
          keywords: [g.id, g.label],
          icon: <Wrench />,
          run: () => go("/#skills"),
        })),
      ),
      ...Object.entries(site.sections).map(([id, s]): Item => ({
        id: `nav:${id}`,
        group: "Navigate",
        label: s.nav,
        hint: s.title,
        icon: <Hash />,
        run: () => go(s.href),
      })),
      { id: "nav:stats", group: "Navigate", label: "Performance stats", hint: "/stats", keywords: ["web vitals", "bundle", "lighthouse"], icon: <Hash />, run: () => go("/stats") },
      { id: "act:copy-email", group: "Actions", label: "Copy email address", hint: profile.email, keywords: ["contact", "mail"], icon: <Mail />, run: () => void navigator.clipboard.writeText(profile.email) },
      ...profile.links
        .filter((l) => l.href.startsWith("http"))
        .map((l): Item => ({
          id: `link:${l.id}`,
          group: "Actions",
          label: `Open ${l.label}`,
          hint: l.handle,
          icon: <Icon name={l.icon} />,
          run: () => void window.open(l.href, "_blank", "noopener,noreferrer"),
        })),
      ...(profile.resume
        ? [
            {
              id: "act:resume",
              group: "Actions" as const,
              label: "Download résumé",
              hint: "PDF",
              keywords: ["cv", "resume"],
              icon: <FileText />,
              run: () => Object.assign(document.createElement("a"), { href: profile.resume!.href, download: profile.resume!.filename }).click(),
            },
          ]
        : []),
      { id: "act:theme", group: "Actions", label: "Toggle theme", hint: "dark / light", keywords: ["dark", "light", "mode"], icon: <MoonStar />, run: () => toggleTheme() },
    ];
  }, [router, pathname]);

  const select = (item: Item) => {
    remember(item.id);
    setSearch("");
    onOpenChange(false);
    // Let the dialog close (and return focus) before navigating or opening things.
    requestAnimationFrame(item.run);
  };

  const groups = ["Projects", "Experience", "Skills", "Navigate", "Actions"] as const;
  const recentItems = search ? [] : recent.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => !!i);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setSearch("");
      }}
      label="Command palette"
      loop
      overlayClassName="fixed inset-0 z-[70] bg-bg/60 backdrop-blur-sm data-[state=open]:animate-[fade-in_150ms_ease-out]"
      contentClassName="fixed top-[12vh] left-1/2 z-[71] w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-[0_24px_64px_-12px_rgb(0_0_0/0.55)] outline-none data-[state=open]:animate-[palette-in_180ms_cubic-bezier(0.16,1,0.3,1)]"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <ArrowRight className="size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Search projects, experience, skills, actions…"
          className="h-12 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-subtle"
        />
        <Kbd>Esc</Kbd>
      </div>
      <Command.List className="max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle [&_[cmdk-group-heading]]:uppercase">
        <Command.Empty className="px-3 py-10 text-center text-sm text-fg-muted">
          No results.
        </Command.Empty>
        {recentItems.length > 0 && (
          <Command.Group heading="Recent">
            {recentItems.map((item) => (
              <PaletteItem key={`recent-${item.id}`} item={item} value={`recent ${item.id}`} onSelect={select} />
            ))}
          </Command.Group>
        )}
        {groups.map((group) => (
          <Command.Group key={group} heading={group}>
            {items
              .filter((i) => i.group === group)
              .map((item) => (
                <PaletteItem key={item.id} item={item} onSelect={select} />
              ))}
          </Command.Group>
        ))}
      </Command.List>
      <div className="flex items-center gap-4 border-t border-border px-4 py-2 font-mono text-[10px] text-fg-subtle">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>
            <CornerDownLeft className="size-3" aria-hidden="true" />
          </Kbd>
          select
        </span>
        <span className="ml-auto">fuzzy search</span>
      </div>
    </Command.Dialog>
  );
}

function PaletteItem({ item, value, onSelect }: { item: Item; value?: string; onSelect: (i: Item) => void }) {
  return (
    <Command.Item
      value={value ?? `${item.group} ${item.label} ${item.id}`}
      keywords={item.keywords}
      onSelect={() => onSelect(item)}
      className="group flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm text-fg-muted data-[selected=true]:bg-surface-2 data-[selected=true]:text-fg [&_svg]:size-4 [&_svg]:shrink-0"
    >
      <span className="text-fg-subtle group-data-[selected=true]:text-accent-text" aria-hidden="true">
        {item.icon}
      </span>
      <span className="truncate">{item.label}</span>
      {item.hint && <span className="ml-auto truncate pl-4 font-mono text-[11px] text-fg-subtle">{item.hint}</span>}
    </Command.Item>
  );
}
