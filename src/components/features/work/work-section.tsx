import { SystemDiagram } from "@/components/features/diagram/system-diagram";
import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";
import { ProjectCard } from "./project-card";

export function WorkSection() {
  const { projects, site } = content;
  const featured = projects.filter((p) => p.featured);
  const payments = projects.find((p) => p.slug === "payments");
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
      {payments && (
        <div className="mt-16">
          <h3 className="text-h3 font-semibold">Checkout, when Razorpay fails</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">
            The request diagram stays here. Razorpay fails, the node shakes, and the same packet arcs across to Cashfree.
          </p>
          <div className="mt-6 overflow-hidden rounded-xl border border-border bg-bg-subtle p-4 sm:p-6">
            <SystemDiagram
              diagram={payments.caseStudy.architecture}
              title="Payments and billing architecture"
              mode="loop"
              traceLabel="Checkout · INR or USD"
              orientation="auto"
            />
          </div>
        </div>
      )}
    </section>
  );
}
