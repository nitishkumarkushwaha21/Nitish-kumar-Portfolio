import { SectionHeading } from "@/components/features/section-heading";
import { content } from "@/content";

export function ToolsSection() {
  const { tools, site } = content;
  return (
    <section id="tools" aria-labelledby="tools-title" className="container-page scroll-mt-20 py-24">
      <SectionHeading id="tools-title" copy={site.sections.tools} level="h1" />
      {tools.length === 0 ? (
        <p className="mt-12 text-fg-muted">No tools listed yet. Add one in src/content/tools.ts.</p>
      ) : (
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {tools.map((tool) => (
            <li key={tool.slug} className="flex flex-col rounded-xl border border-border bg-surface p-5">
              <h3 className="text-lg font-semibold">{tool.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{tool.summary}</p>
              <p className="mt-4 text-sm leading-relaxed text-fg">{tool.outcome}</p>
              {tool.stack.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {tool.stack.map((item) => (
                    <li key={item} className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-[11px] text-fg-muted">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {tool.links.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-3">
                  {tool.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="text-sm text-accent-text hover:underline" target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noreferrer" : undefined}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
