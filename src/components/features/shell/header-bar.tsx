"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SiteNav, type NavItem } from "./site-nav";

/**
 * The header's main row.
 *
 * Other routes center their content, so the row does too. The homepage (lg+) puts a
 * 12.5rem section rail before its content, so there the row uses the same grid: the mark
 * sits on the rail's line, and nav + actions share the content column's container, so the
 * header's edges line up with the hero's.
 */
export function HeaderBar({
  initials,
  name,
  nav,
  actions,
}: {
  initials: string;
  name: string;
  nav: NavItem[];
  actions: ReactNode;
}) {
  const home = usePathname() === "/";

  const brand = (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-md">
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-md border border-border-strong bg-surface font-mono text-[11px] font-semibold tracking-tight text-fg transition-colors group-hover:border-accent"
      >
        {initials}
      </span>
      {/* Homepage (lg+): the brand sits in the narrow rail column, so the name wraps to a two-line lockup. */}
      <span
        className={cn(
          "sr-only text-sm font-medium sm:not-sr-only",
          home && "lg:max-w-[7rem] lg:text-[13px] lg:leading-tight",
        )}
      >
        {name}
      </span>
      <span className="sr-only">, home</span>
    </Link>
  );

  const end = <div className="ml-auto flex shrink-0 items-center gap-1.5">{actions}</div>;

  if (!home) {
    return (
      <div className="container-page flex h-14 items-center gap-4">
        {brand}
        <SiteNav items={nav} />
        {end}
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-14 w-full max-w-[76rem] items-center gap-4 px-4 sm:px-6 lg:grid lg:max-w-none lg:grid-cols-[var(--rail-w)_minmax(0,1fr)] lg:gap-0 lg:px-0">
      {/* Same column and divider as the rail; pl-2.5 centers the mark on the rail's line. */}
      <div className="shrink-0 lg:flex lg:h-full lg:items-center lg:border-r lg:border-border lg:pl-2.5">{brand}</div>
      <div className="flex min-w-0 flex-1 items-center gap-4 lg:mx-auto lg:w-full lg:max-w-[76rem] lg:px-8">
        <SiteNav items={nav} className="lg:-ml-2" />
        {end}
      </div>
    </div>
  );
}
