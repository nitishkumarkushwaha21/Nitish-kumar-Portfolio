"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { id: string; label: string; href: string };

export function SiteNav({ items, label = "Primary" }: { items: NavItem[]; label?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="min-w-0">
      <ul className="flex items-center gap-0.5 overflow-x-auto">
        {items.map((item) => {
          const current = item.href === pathname;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "block rounded-md px-2 py-1.5 text-[13px] whitespace-nowrap transition-colors hover:text-fg",
                  current ? "text-fg" : "text-fg-muted",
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
