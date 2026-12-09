"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { id: string; label: string; href: string };

export function SiteNav({
  items,
  label = "Primary",
  className,
}: {
  items: NavItem[];
  label?: string;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className={cn("min-w-0", className)}>
      <ul className="flex items-center gap-0.5 overflow-x-auto">
        {items.map((item) => {
          const current = item.href === pathname;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                // Current page: full-contrast text plus a 2px accent underline, the same accent as the rail's
                // active dot. Drawn inside the link box: the list scrolls sideways, so anything outside it is clipped.
                className={cn(
                  "relative block rounded-md px-2 py-1.5 text-[13px] whitespace-nowrap transition-colors hover:bg-surface-2 hover:text-fg",
                  current
                    ? "text-fg after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent"
                    : "text-fg-muted",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
