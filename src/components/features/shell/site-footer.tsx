import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { content } from "@/content";

export function SiteFooter() {
  const { profile, site } = content;
  return (
    <footer className="mt-32 border-t border-border">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium">{profile.name}</p>
          <p className="text-sm text-fg-muted">{site.footer.note}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-1">
          {profile.links
            .filter((l) => l.id !== "resume-sde" && l.id !== "resume-fde")
            .map((l) => (
              <a
                key={l.id}
                href={l.href}
                className="grid size-9 place-items-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
                aria-label={l.label}
                {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <Icon name={l.icon} />
              </a>
            ))}
          {profile.links
            .filter((l) => l.id === "resume-sde" || l.id === "resume-fde")
            .map((l) => (
              <a
                key={l.id}
                href={l.href}
                className="rounded-md px-2.5 py-1.5 font-mono text-xs text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
              >
                {l.id === "resume-sde" ? "SDE résumé" : "FDE résumé"}
              </a>
            ))}
          {(
            [
              ["/tools", "Tools"],
              ["/resume", "Résumé"],
              ["/contact", "Contact"],
              ["/stats", "Stats"],
            ] as const
          ).map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="rounded-md px-2.5 py-1.5 font-mono text-xs text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
