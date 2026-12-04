import { Suspense } from "react";
import { ContactSection } from "@/components/features/contact/contact-section";
import { DashboardSection } from "@/components/features/dashboard/dashboard-section";
import { ExperienceSection } from "@/components/features/experience/experience-section";
import { Hero } from "@/components/features/hero/hero";
import { LiveSection } from "@/components/features/live/live-section";
import { SkillsSection } from "@/components/features/skills/skills-section";
import { ToolsSection } from "@/components/features/tools/tools-section";
import { WorkSection } from "@/components/features/work/work-section";

// Static at build, regenerated in the background at most hourly (live integrations).
export const revalidate = 3600;

/**
 * Each below-the-fold section is its own Suspense boundary. Nothing here
 * suspends on the client — the boundaries exist so React hydrates them as
 * separate units, yielding to the main thread in between (selective
 * hydration) instead of one long task. Measurably lowers Total Blocking Time.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense>
        <WorkSection />
      </Suspense>
      <Suspense>
        <ToolsSection />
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
      <Suspense>
        <ContactSection />
      </Suspense>
    </>
  );
}
