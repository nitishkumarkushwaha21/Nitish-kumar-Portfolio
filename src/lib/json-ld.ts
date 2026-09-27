import type { Profile, SkillGroup } from "@/content/schema";
import { siteUrl } from "./utils";

/** schema.org Person, derived entirely from profile.ts (+ skills for knowsAbout). */
export function personJsonLd(profile: Profile, skills: readonly SkillGroup[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: profile.tagline,
    email: `mailto:${profile.email}`,
    url: siteUrl(),
    sameAs: profile.links.map((l) => l.href).filter((h) => h.startsWith("http")),
    knowsAbout: skills.flatMap((g) => g.skills.map((s) => s.name)),
  };
}

/** Serialise for a <script type="application/ld+json"> without allowing "</script>" breakouts. */
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
