import { SectionHeading } from "@/components/features/section-heading";
import { Icon } from "@/components/ui/icon";
import { content } from "@/content";
import { ContactForm } from "./contact-form";
import { CopyButton } from "./copy-button";

export function ContactSection() {
  const { profile, site } = content;
  return (
    <section id="contact" aria-labelledby="contact-title" className="container-page scroll-mt-20 py-24">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <SectionHeading id="contact-title" copy={site.sections.contact} level="h1" />
          {profile.availability && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-fg-muted">
              <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
              {profile.availability}
            </p>
          )}
          <div className="mt-8 flex flex-col gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1.5 pr-1.5 pl-4">
              <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 truncate font-mono text-sm hover:text-accent-text">
                {profile.email}
              </a>
              <CopyButton value={profile.email} label="Copy email address" />
            </div>
            {profile.phone && (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1.5 pr-1.5 pl-4">
                <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="min-w-0 flex-1 truncate font-mono text-sm hover:text-accent-text">
                  {profile.phone}
                </a>
                <CopyButton value={profile.phone} label="Copy phone number" />
              </div>
            )}
          </div>
          <ul className="mt-4 flex flex-col">
            {profile.links
              .filter((l) => !l.href.startsWith("mailto:") && !l.id.startsWith("resume-"))
              .map((l) => (
                <li key={l.id}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 border-b border-border py-3 text-sm text-fg-muted transition-colors hover:text-fg"
                  >
                    <Icon name={l.icon} />
                    <span className="text-fg">{l.label}</span>
                    <span className="ml-auto font-mono text-xs">{l.handle}</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
