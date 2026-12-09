import type { Metadata } from "next";
import { AskExperience } from "@/components/features/ask/ask-experience";
import { content } from "@/content";
import { buildAskIndex } from "@/lib/ask/build";

const copy = content.site.sections.ask;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/ask" },
  openGraph: { title: copy.title, description: copy.description, url: "/ask" },
};

/** Built once at render from validated content; the browser gets plain JSON and runs every query locally. */
const index = buildAskIndex(content);

/** What the agent searches, counted from the same content the index is built from. */
const roles = content.experience.filter((e) => e.kind === "work").length;
const scope = `It searches ${content.projects.length} projects, ${roles} roles, ${content.skills.length} skill groups and ${content.stories.length} stories in his own words.`;

export default function AskPage() {
  return (
    // Tighter than other pages on purpose: the chat is the content, so it starts above the fold.
    // Full-bleed rather than container-page: on wide screens the pipeline and the chat each take half the window.
    // Same side padding as container-page, so it lines up with the page edge on narrow screens.
    // xl+: exactly one screen under the 3.5rem header; the panels take what the heading leaves and scroll inside.
    // The min height keeps very short windows from crushing the panels: there the page scrolls instead.
    <section
      aria-labelledby="ask-title"
      className="px-4 pt-10 pb-20 sm:px-6 sm:pt-12 lg:px-8 xl:flex xl:h-[calc(100dvh-3.5rem)] xl:min-h-[38rem] xl:flex-col xl:py-6"
    >
      <AskExperience
        index={index}
        scope={scope}
        heading={
          // Description as the title's subtitle: one left edge, read in order.
          <div className="max-w-3xl">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1 id="ask-title" className="mt-3 text-h2 font-semibold xl:mt-2">
              {copy.title}
            </h1>
            {copy.description && <p className="mt-2 max-w-2xl text-pretty text-fg-muted">{copy.description}</p>}
          </div>
        }
      />
    </section>
  );
}
