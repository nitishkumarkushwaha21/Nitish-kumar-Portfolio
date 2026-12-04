import type { Metadata } from "next";
import { ToolsSection } from "@/components/features/tools/tools-section";
import { site } from "@/content/site";

const copy = site.sections.tools;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/tools" },
  openGraph: { title: copy.title, description: copy.description, url: "/tools" },
};

export default function ToolsPage() {
  return <ToolsSection />;
}
