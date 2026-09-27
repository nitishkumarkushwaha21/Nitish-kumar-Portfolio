import { FlowDiagram } from "@/components/features/metrics/flow-diagram";
import { MetricGrid } from "@/components/features/metrics/metric-card";
import { CodePlayground } from "@/components/features/playground/code-playground";
import { metrics } from "@/content/metrics";
import type { Block } from "@/content/schema";

/** Renders the optional embeddable blocks declared in a project's `caseStudy.blocks`. */
export function CaseStudyBlocks({ blocks, placement }: { blocks: readonly Block[]; placement: Block["placement"] }) {
  const here = blocks.filter((b) => b.placement === placement);
  if (here.length === 0) return null;
  return (
    <div className="mt-8 flex flex-col gap-8">
      {here.map((block, i) => {
        switch (block.type) {
          case "flow":
            return <FlowDiagram key={i} flow={block.flow} />;
          case "metrics":
            return (
              <div key={i}>
                <p className="mb-3 font-mono text-xs text-fg-muted">{block.title}</p>
                <MetricGrid metrics={block.metricIds.flatMap((id) => metrics.filter((m) => m.id === id))} />
              </div>
            );
          case "code-playground":
            return <CodePlayground key={i} title={block.title} description={block.description} initialCode={block.code} />;
        }
      })}
    </div>
  );
}
