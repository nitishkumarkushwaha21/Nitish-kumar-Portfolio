import { HomePage } from "@/components/features/home/home-page";
import type { ResumeRoleId } from "@/content/resume";

// Live integrations stay cached for an hour. The role query makes this route dynamic
// so /?role=fde is already the FDE page in the first HTML.
export const revalidate = 3600;

type Props = { searchParams: Promise<{ role?: string }> };

function resolveRole(value: string | undefined): ResumeRoleId {
  return value === "fde" ? "fde" : "sde";
}

export default async function Page({ searchParams }: Props) {
  const role = resolveRole((await searchParams).role);
  return <HomePage initialRole={role} />;
}
