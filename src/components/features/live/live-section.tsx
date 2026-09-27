import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { getGitHub, getLeetCode } from "@/lib/integrations";
import { GitHubPanel, LeetCodePanel } from "./panels";

/** Server Component: both providers fetch in parallel on the server, cached per their `revalidate`. */
export async function LiveSection() {
  const [leetcode, github] = await Promise.all([getLeetCode(), getGitHub()]);
  return (
    <section id="live" aria-labelledby="live-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="live-title" copy={content.site.sections.live} />
      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <LeetCodePanel result={leetcode} />
        <GitHubPanel result={github} />
      </div>
    </section>
  );
}
