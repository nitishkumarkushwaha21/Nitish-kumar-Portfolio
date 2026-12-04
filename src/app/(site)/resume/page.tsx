import type { Metadata } from "next";
import { ResumeDocument } from "@/components/features/resume/resume-document";
import { resumeRoles, type ResumeRoleId } from "@/content/resume";
import { site } from "@/content/site";

type Props = { searchParams: Promise<{ role?: string }> };

function resolveRole(value: string | undefined): ResumeRoleId {
  return value === "fde" ? "fde" : "sde";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const role = resolveRole((await searchParams).role);
  const copy = site.sections.resume;
  const description = `${resumeRoles[role].headline} ${copy.description ?? ""}`.trim();
  return {
    title: copy.title,
    description,
    alternates: { canonical: "/resume" },
    openGraph: { title: copy.title, description, url: "/resume" },
  };
}

export default async function ResumePage({ searchParams }: Props) {
  const role = resolveRole((await searchParams).role);
  return <ResumeDocument roleId={role} />;
}
