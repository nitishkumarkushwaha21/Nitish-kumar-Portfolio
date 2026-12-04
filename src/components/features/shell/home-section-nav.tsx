"use client";

import { useSearchParams } from "next/navigation";
import { site } from "@/content/site";
import { SiteNav } from "./site-nav";

const SECTIONS = ["work", "metrics", "experience", "skills", "live"] as const;

/** Homepage sections for narrow screens. Keeps the hiring role the rail already puts in the URL. */
export function HomeSectionNav() {
  const role = useSearchParams().get("role") === "fde" ? "fde" : "sde";
  const items = SECTIONS.map((id) => ({
    id,
    label: site.sections[id].nav,
    href: `/?role=${role}#${id}`,
  }));
  return <SiteNav items={items} label="On this page" />;
}
