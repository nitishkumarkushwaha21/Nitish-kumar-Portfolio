import { Suspense } from "react";
import { DashboardSection } from "@/components/features/dashboard/dashboard-section";
import { ExperienceSection } from "@/components/features/experience/experience-section";
import { LiveSection } from "@/components/features/live/live-section";
import { SkillsSection } from "@/components/features/skills/skills-section";
import { WorkSection } from "@/components/features/work/work-section";
import type { ResumeRoleId } from "@/content/resume";
import { HomeShell } from "./home-shell";

/** Homepage composition. Tools, the résumé, and contact are their own routes. */
export function HomePage({ initialRole }: { initialRole: ResumeRoleId }) {
  return (
    <HomeShell initialRole={initialRole}>
      <Suspense>
        <WorkSection />
      </Suspense>
      <Suspense>
        <DashboardSection />
      </Suspense>
      <Suspense>
        <ExperienceSection />
      </Suspense>
      <Suspense>
        <SkillsSection />
      </Suspense>
      <Suspense>
        <LiveSection />
      </Suspense>
    </HomeShell>
  );
}
