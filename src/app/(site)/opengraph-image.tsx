import { content, getProject } from "@/content";
import { ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = content.profile.seo.title;

export default function Image() {
  const { profile } = content;
  return renderOg({
    eyebrow: profile.role,
    title: profile.name,
    subtitle: profile.tagline,
    image: getProject(profile.hero.diagramProject)?.cover.src,
    footer: profile.links.find((l) => l.id === "github")?.handle,
  });
}
