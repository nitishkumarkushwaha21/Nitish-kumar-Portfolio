import { content, getProject } from "@/content";
import { ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Case study";

export function generateStaticParams() {
  return content.projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug)!;
  return renderOg({
    eyebrow: `case study · ${project.year}`,
    title: project.title,
    subtitle: project.tagline,
    image: project.cover.src,
    footer: `${content.profile.name} · ${project.tags.join(" · ")}`,
  });
}
