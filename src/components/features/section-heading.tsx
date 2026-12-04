import type { Site } from "@/content/schema";
import { cn } from "@/lib/utils";

type Copy = Site["sections"][keyof Site["sections"]];

export function SectionHeading({
  id,
  copy,
  title,
  description,
  className,
  children,
  level = "h2",
}: {
  id: string;
  copy: Copy;
  /** Overrides `copy.title` when the heading depends on runtime data. */
  title?: string;
  /** Overrides `copy.description`. Pass an empty string to hide it. */
  description?: string;
  className?: string;
  children?: React.ReactNode;
  level?: "h1" | "h2";
}) {
  const Title = level;
  const heading = title ?? copy.title;
  const text = description === undefined ? copy.description : description;
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow">{copy.eyebrow}</p>
        <Title id={id} className={cn("mt-3 font-semibold", level === "h1" ? "text-h1" : "text-h2")}>
          {heading}
        </Title>
        {text && <p className="mt-3 text-fg-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}
