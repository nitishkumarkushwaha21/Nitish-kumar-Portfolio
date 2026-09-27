import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { ProjectCard } from "./project-card";

export function WorkSection() {
  const { projects, site } = content;
  const featured = projects.filter((p) => p.featured);
  return (
    <section id="work" aria-labelledby="work-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="work-title" copy={site.sections.work} />
      <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {featured.map((p) => (
          <li key={p.slug}>
            <ProjectCard
              project={{ slug: p.slug, title: p.title, tagline: p.tagline, summary: p.summary, year: p.year, tags: p.tags, cover: p.cover }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
