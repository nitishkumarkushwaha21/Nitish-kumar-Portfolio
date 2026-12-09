"use client";

import { AnimatePresence, m, type TargetAndTransition, type Variants } from "framer-motion";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SkillGroup } from "@/content/schema";
import { rise, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ALL = "all";

type Skill = SkillGroup["skills"][number];

/**
 * Tiers in the words content/skills.ts defines proficiency with: 4 = shipped with it,
 * 3 = used in production or a project, 2 = exposure. 5 and 1 fold into the nearest tier.
 * The label carries the meaning; the chip style echoes it strongly enough to scan by:
 * shipped = accent-tinted fill, used = plain outline, exposure = dashed and faint.
 */
const TIERS = [
  { id: "shipped", label: "Shipped with", min: 4, chip: "border-accent/35 bg-accent-soft font-medium text-fg" },
  { id: "used", label: "Used in projects", min: 3, chip: "border-border text-fg-muted" },
  { id: "exposure", label: "Exposure", min: 0, chip: "border-dashed border-border-strong text-fg-subtle" },
] as const;

/** The first tier whose floor the skill reaches; "exposure" (min 0) always matches. */
function tierOf(s: Skill): (typeof TIERS)[number]["id"] {
  return TIERS.find((t) => s.proficiency >= t.min)?.id ?? "exposure";
}

function SkillCard({ group }: { group: SkillGroup }) {
  return (
    <>
      <h3 className="text-[0.9375rem] font-semibold">{group.label}</h3>
      <p className="mt-1 text-sm leading-snug text-fg-muted">{group.description}</p>
      <div className="mt-4 flex flex-col gap-3.5">
        {TIERS.map((tier) => {
          const items = group.skills.filter((s) => tierOf(s) === tier.id);
          if (items.length === 0) return null;
          return (
            <div key={tier.id}>
              <h4 className="text-xs text-fg-subtle">{tier.label}</h4>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {items.map((s) => (
                  <li key={s.name} className={cn("rounded-md border px-2 py-1 text-[13px] leading-none", tier.chip)}>
                    {s.name}
                    {s.note && <span className="text-fg-subtle"> · {s.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}

const LAYOUTS = [
  { columns: 1, className: "flex sm:hidden" },
  { columns: 2, className: "hidden sm:flex lg:hidden" },
  { columns: 3, className: "hidden lg:flex" },
] as const;

/** Deals cards into `n` columns round-robin: card 1 → column 1, card 2 → column 2, … */
function deal<T>(items: readonly T[], n: number): T[][] {
  const columns: T[][] = Array.from({ length: n }, () => []);
  items.forEach((item, i) => columns[i % n]?.push(item));
  return columns;
}

/** Only propagates hidden/show to the cards; each card times its own entrance. */
const PARENT: Variants = { hidden: {}, show: {} };

/**
 * `rise`, staggered by the card's place in tab order rather than its place in the DOM: three
 * arrangements are mounted, and a DOM-order stagger would make the visible one wait for the hidden ones.
 */
const CARD: Variants = {
  hidden: rise.hidden as TargetAndTransition,
  show: (order: number) => ({ opacity: 1, y: 0, transition: { ...spring, delay: order * 0.04 } }),
};

function Card({ group, order }: { group: SkillGroup; order: number }) {
  return (
    <m.li custom={order} variants={CARD} className="rounded-xl border border-border bg-surface p-5">
      <SkillCard group={group} />
    </m.li>
  );
}

export function SkillsExplorer({ groups }: { groups: readonly SkillGroup[] }) {
  const [tab, setTab] = useState(ALL);
  const visible = tab === ALL ? groups : groups.filter((g) => g.id === tab);
  const tabs = [{ id: ALL, label: "All", count: groups.reduce((n, g) => n + g.skills.length, 0) }, ...groups.map((g) => ({ id: g.id, label: g.label, count: g.skills.length }))];

  return (
    <Tabs value={tab} onValueChange={setTab} className="mt-10">
      <TabsList aria-label="Filter skills by category" className="w-fit max-w-full overflow-x-auto">
        {tabs.map((t) => (
          <TabsTrigger key={t.id} value={t.id}>
            {tab === t.id && (
              <m.span layoutId="skills-tab" transition={spring} className="absolute inset-0 rounded-md bg-surface-3" aria-hidden="true" />
            )}
            <span className="relative">{t.label}</span>
            <span className="relative font-mono text-[10px] text-fg-subtle">{t.count}</span>
          </TabsTrigger>
        ))}
      </TabsList>

      {/* One panel whose content swaps, labelled by the active tab. */}
      {tabs.map((t) => (
        <TabsContent key={t.id} value={t.id} className="mt-6 outline-none" tabIndex={-1}>
          <AnimatePresence mode="popLayout" initial={false}>
            <m.div key={tab} variants={PARENT} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
              {tab === ALL ? (
                // Masonry dealt row-first: each card keeps its natural height (no empty space, no lone card on
                // a row), and the top row reads in tab order. One arrangement per breakpoint, switched in CSS,
                // so server and client render the same thing; hidden ones are display:none (out of the a11y tree).
                LAYOUTS.map((layout) => (
                  <div key={layout.columns} className={cn("items-start gap-4", layout.className)}>
                    {deal(visible, layout.columns).map((column, ci) => (
                      <ul key={ci} className="flex min-w-0 flex-1 flex-col gap-4">
                        {column.map((g) => (
                          <Card key={g.id} group={g} order={visible.indexOf(g)} />
                        ))}
                      </ul>
                    ))}
                  </div>
                ))
              ) : (
                <ul className="max-w-xl">
                  {visible.map((g, i) => (
                    <Card key={g.id} group={g} order={i} />
                  ))}
                </ul>
              )}
            </m.div>
          </AnimatePresence>
        </TabsContent>
      ))}
    </Tabs>
  );
}
