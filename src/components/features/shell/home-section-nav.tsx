"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { site } from "@/content/site";
import { SiteNav } from "./site-nav";

const SECTIONS = ["work", "metrics", "experience", "skills", "live"] as const;

function SectionBar({ role }: { role: "sde" | "fde" }) {
  const items = SECTIONS.map((id) => ({
    id,
    label: site.sections[id].nav,
    href: `/?role=${role}#${id}`,
  }));
  return (
    <div className="container-page border-t border-border lg:hidden">
      <SiteNav items={items} label="On this page" className="-mx-2" />
    </div>
  );
}

function SectionBarWithRole() {
  const role = useSearchParams().get("role") === "fde" ? "fde" : "sde";
  return <SectionBar role={role} />;
}

/**
 * Homepage sections for narrow screens (the rail covers lg+). Only on the homepage: it is
 * labelled "On this page". Keeps the hiring role the rail already puts in the URL.
 */
export function HomeSectionNav() {
  if (usePathname() !== "/") return null;
  return (
    <Suspense fallback={<SectionBar role="sde" />}>
      <SectionBarWithRole />
    </Suspense>
  );
}
