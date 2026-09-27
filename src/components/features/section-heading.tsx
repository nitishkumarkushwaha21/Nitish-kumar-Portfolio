import type { Site } from "@/content/schema";
import { cn } from "@/lib/utils";

type Copy = Site["sections"][keyof Site["sections"]];

export function SectionHeading({ id, copy, className, children }: { id: string; copy: Copy; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2 id={id} className="mt-3 text-h2 font-semibold">
          {copy.title}
        </h2>
        {copy.description && <p className="mt-3 text-fg-muted">{copy.description}</p>}
      </div>
      {children}
    </div>
  );
}
