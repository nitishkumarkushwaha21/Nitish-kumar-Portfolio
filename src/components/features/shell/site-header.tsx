import Link from "next/link";
import { Suspense } from "react";
import { content } from "@/content";
import { CommandButtons } from "./command-buttons";
import { HomeSectionNav } from "./home-section-nav";
import { SiteNav } from "./site-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { profile, site } = content;
  const nav = (["tools", "resume", "contact"] as const).map((id) => ({
    id,
    label: site.sections[id].nav,
    href: site.sections[id].href,
  }));
  const sections = (["work", "metrics", "experience", "skills", "live"] as const).map((id) => ({
    id,
    label: site.sections[id].nav,
    href: site.sections[id].href,
  }));
  return (
    <header className="header-shell sticky top-0 z-40 border-b border-transparent bg-bg/75 backdrop-blur-md">
      <div className="container-page flex h-14 items-center gap-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-md">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md border border-border-strong bg-surface font-mono text-[11px] font-semibold tracking-tight text-fg transition-colors group-hover:border-accent"
          >
            {profile.initials}
          </span>
          <span className="sr-only text-sm font-medium sm:not-sr-only">{profile.name}</span>
          <span className="sr-only">, home</span>
        </Link>
        <SiteNav items={nav} />
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <CommandButtons />
          <ThemeToggle />
        </div>
      </div>
      <div className="container-page border-t border-border lg:hidden">
        <Suspense fallback={<SiteNav items={sections} label="On this page" />}>
          <HomeSectionNav />
        </Suspense>
      </div>
    </header>
  );
}
