import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/features/case-study/case-study-view";
import { content, getProject } from "@/content";

type Params = { params: Promise<{ slug: string }> };

// Every project is pre-rendered at build; unknown slugs 404 instead of rendering on demand.
export const dynamicParams = false;
export function generateStaticParams() {
  return content.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const title = `${project.title} — ${project.tagline}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { type: "article", title, description: project.summary, url: `/work/${project.slug}` },
    twitter: { card: "summary_large_image", title, description: project.summary },
  };
}

export default async function CaseStudyPage({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return (
    <div className="pt-8 pb-8 sm:pt-12">
      <div className="container-page mb-10">
        <Link
          href="/#work"
          className="inline-flex h-8 items-center gap-2 rounded-md px-2 -ml-2 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All work
        </Link>
      </div>
      <CaseStudyView project={project} />
    </div>
  );
}
