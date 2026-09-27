import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { SkillsExplorer } from "./skills-explorer";

export function SkillsSection() {
  const { skills, site } = content;
  return (
    <section id="skills" aria-labelledby="skills-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="skills-title" copy={site.sections.skills} />
      <SkillsExplorer groups={skills} />
    </section>
  );
}
