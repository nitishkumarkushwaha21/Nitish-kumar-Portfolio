import Link from "next/link";
import { content } from "@/content";
import { CommandButtons } from "./command-buttons";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { profile, site } = content;
  const nav = Object.entries(site.sections).map(([id, s]) => ({ id, label: s.nav }));
  return (
    <header className="header-shell sticky top-0 z-40 border-b border-transparent bg-bg/75 backdrop-blur-md">
      <div className="container-page flex h-14 items-center gap-6">
        <Link href="/" className="group flex items-center gap-2.5 rounded-md">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md border border-border-strong bg-surface font-mono text-[11px] font-semibold tracking-tight text-fg transition-colors group-hover:border-accent"
          >
            {profile.initials}
          </span>
          <span className="sr-only text-sm font-medium sm:not-sr-only">{profile.name}</span>
          <span className="sr-only">, home</span>
        </Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/#${item.id}`}
                  className="rounded-md px-2.5 py-1.5 text-[13px] text-fg-muted transition-colors hover:text-fg"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <CommandButtons />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
