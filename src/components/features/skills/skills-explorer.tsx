"use client";

import { AnimatePresence, m } from "framer-motion";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SkillGroup } from "@/content/schema";
import { rise, spring, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ALL = "all";
const LEVELS = ["", "familiar", "working knowledge", "production-comfortable", "strong", "expert"] as const;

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
            <m.ul
              key={tab}
              variants={stagger(0.04)}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className={cn("grid gap-4", tab === ALL ? "sm:grid-cols-2 lg:grid-cols-3" : "max-w-2xl")}
            >
              {visible.map((g) => (
                <m.li key={g.id} variants={rise} className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-md border border-border bg-surface-2 text-fg-muted">
                      <Icon name={g.icon} />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{g.label}</h3>
                      <p className="text-xs text-fg-muted">{g.description}</p>
                    </div>
                  </div>
                  <ul className="mt-5 flex flex-col gap-3">
                    {g.skills.map((s) => (
                      <li key={s.name} className="flex items-center justify-between gap-4">
                        <span className="min-w-0 text-sm">
                          {s.name}
                          {s.note && <span className="ml-2 font-mono text-[10px] text-fg-subtle">{s.note}</span>}
                        </span>
                        <Meter value={s.proficiency} />
                      </li>
                    ))}
                  </ul>
                </m.li>
              ))}
            </m.ul>
          </AnimatePresence>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${LEVELS[value]} (${value} of 5)`} title={LEVELS[value]} className="flex shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cn("h-3 w-1.5 rounded-[2px]", i <= value ? "bg-accent" : "bg-surface-3")} />
      ))}
    </span>
  );
}
