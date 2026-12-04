import Link from "next/link";
import { PaletteHint } from "@/components/features/shell/command-buttons";
import { Button } from "@/components/ui/button";
import { content, getProject } from "@/content";
import { HeroStage } from "./hero-stage";

export function Hero() {
  const { profile, site } = content;
  const project = getProject(profile.hero.diagramProject)!; // existence is validated at build
  return (
    <HeroStage
      diagram={project.caseStudy.architecture}
      title={`${project.title} architecture: ${project.tagline}`}
      traceLabel={profile.hero.traceLabel}
    >
      {/* A compact band, so the diagram — the actual subject — gets the viewport. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
        <div>
          <p className="eyebrow">{profile.hero.eyebrow}</p>
          <h1 id="hero-title" className="mt-3 text-h1 font-semibold">
            {profile.name}
          </h1>
          <p className="mt-2 text-lg text-fg-muted sm:text-xl">{profile.role}</p>
        </div>
        <div>
          <p className="text-[0.9375rem] leading-relaxed text-fg-muted">{profile.tagline}</p>
          <div className="mt-3 space-y-2">
            {profile.about.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-relaxed text-fg-muted">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button asChild variant="primary">
              <Link href="/#work">{site.sections.work.title}</Link>
            </Button>
            <PaletteHint label="Search everything" />
          </div>
        </div>
      </div>
    </HeroStage>
  );
}
