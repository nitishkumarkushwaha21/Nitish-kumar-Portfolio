"use client";

import { useState, type ReactNode } from "react";
import { Hero } from "@/components/features/hero/hero";
import type { ResumeRoleId } from "@/content/resume";
import { SectionRail } from "./section-rail";

/** Shares the hiring role between the hero toggle and the section rail. */
export function HomeShell({ initialRole, children }: { initialRole: ResumeRoleId; children: ReactNode }) {
  const [role, setRole] = useState<ResumeRoleId>(initialRole);

  const selectRole = (id: ResumeRoleId) => {
    setRole(id);
    const url = new URL(window.location.href);
    url.searchParams.set("role", id);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[var(--rail-w)_minmax(0,1fr)]">
      <SectionRail role={role} />
      <div className="min-w-0">
        <Hero role={role} onRole={selectRole} />
        {children}
      </div>
    </div>
  );
}
