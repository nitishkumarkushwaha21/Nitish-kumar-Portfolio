/**
 * Terminal command registry. Adding a command = adding one object below.
 *
 * Every command reads from the content files, so `ls projects`, `cat <slug>`,
 * `open <link>`, `skills --filter <category>` and their tab completions update
 * themselves when content changes. Nothing personal is hardcoded here.
 */
import { formatYearMonth } from "@/lib/utils";
import { defineCommand, type Command, type Line, type Tone } from "@/lib/terminal/types";
import { experience } from "./experience";
import { profile } from "./profile";
import { projects } from "./projects";
import { site } from "./site";
import { skills } from "./skills";

const t = (text: string, tone: Tone = "default") => ({ text, tone });
const pad = (s: string, n: number) => s + " ".repeat(Math.max(1, n - s.length));
const meter = (n: number) => "█".repeat(n) + "░".repeat(5 - n);

const projectSlugs = () => projects.map((p) => p.slug);
const experienceIds = () => experience.map((e) => e.id);
const linkIds = () => [...profile.links.map((l) => l.id), ...(profile.resume ? ["resume"] : [])];
const sectionIds = () => Object.keys(site.sections);
const listables = ["projects", "experience", "skills", "links", "sections"] as const;

export const commands: Command[] = [
  defineCommand({
    name: "help",
    aliases: ["?", "man"],
    description: "List commands, or explain one",
    args: [{ name: "command", options: () => commands.filter((c) => !c.hidden).map((c) => c.name) }],
    run(ctx, { _: [name] }) {
      if (name) {
        const cmd = ctx.commands.find((c) => c.name === name || c.aliases?.includes(name));
        if (!cmd) return ctx.print([t(`help: no manual entry for ${name}`, "err")]);
        const usage = [cmd.name, ...(cmd.args ?? []).map((a) => (a.required ? `<${a.name}>` : `[${a.name}]`)), ...(cmd.flags ?? []).map((f) => `[--${f.name} <value>]`)].join(" ");
        ctx.print([t(cmd.name, "accent"), t(` — ${cmd.description}`)], [t("usage: ", "muted"), t(usage)]);
        if (cmd.aliases?.length) ctx.print([t("aliases: ", "muted"), t(cmd.aliases.join(", "))]);
        for (const a of cmd.args ?? []) {
          const opts = a.options?.();
          if (opts?.length) ctx.print([t(`${a.name}: `, "muted"), t(opts.join(" | "))]);
        }
        for (const f of cmd.flags ?? []) {
          const opts = f.options?.();
          if (opts?.length) ctx.print([t(`--${f.name}: `, "muted"), t(opts.join(" | "))]);
        }
        return;
      }
      const visible = ctx.commands.filter((c) => !c.hidden);
      const width = Math.max(...visible.map((c) => c.name.length)) + 3;
      ctx.print([t("Available commands", "muted")], ...visible.map((c): Line => [t(pad(c.name, width), "accent"), t(c.description, "muted")]));
      ctx.print([t("Tab", "accent"), t(" completes · ", "muted"), t("↑ ↓", "accent"), t(" history · ", "muted"), t("help <command>", "accent"), t(" for details", "muted")]);
    },
  }),

  defineCommand({
    name: "whoami",
    description: "Who is this?",
    run(ctx) {
      ctx.print([t(profile.name, "accent")], [t(profile.role)], [t(profile.tagline, "muted")], [t(`${profile.location}${profile.availability ? ` · ${profile.availability}` : ""}`, "muted")]);
      for (const p of profile.about) ctx.print([t(p)]);
    },
  }),

  defineCommand({
    name: "ls",
    description: "List projects, experience, skills, links or sections",
    args: [{ name: "what", options: () => listables }],
    run(ctx, { _: [what] }) {
      if (!what) return ctx.print([t(listables.map((l) => `${l}/`).join("  "), "accent")]);
      switch (what) {
        case "projects": {
          const w = Math.max(...projects.map((p) => p.slug.length)) + 3;
          return ctx.print(...projects.map((p): Line => [t(pad(p.slug, w), "accent"), t(`${p.title} — ${p.tagline}`), t(`  ${p.year}`, "muted")]));
        }
        case "experience": {
          const w = Math.max(...experience.map((e) => e.id.length)) + 3;
          return ctx.print(
            ...experience.map((e): Line => [t(pad(e.id, w), "accent"), t(`${e.title} · ${e.organization}`), t(`  ${formatYearMonth(e.start)} – ${formatYearMonth(e.end)}`, "muted")]),
          );
        }
        case "skills":
          return ctx.print(...skills.map((g): Line => [t(pad(g.id, 12), "accent"), t(g.skills.map((s) => s.name).join(", "), "muted")]));
        case "links":
          return ctx.print(...profile.links.map((l): Line => [t(pad(l.id, 12), "accent"), { text: l.handle, href: l.href }]));
        case "sections":
          return ctx.print(...Object.entries(site.sections).map(([id, s]): Line => [t(pad(id, 12), "accent"), t(s.title, "muted")]));
        default:
          return ctx.print([t(`ls: cannot access '${what}': no such directory`, "err")]);
      }
    },
  }),

  defineCommand({
    name: "cat",
    description: "Show a project or role in detail",
    args: [{ name: "slug", required: true, options: () => [...projectSlugs(), ...experienceIds()] }],
    run(ctx, { _: [slug] }) {
      if (!slug) return ctx.print([t("usage: cat <slug>   (try ", "muted"), t("ls projects", "accent"), t(")", "muted")]);
      const p = projects.find((x) => x.slug === slug);
      if (p) {
        return ctx.print(
          [t(`# ${p.title}`, "accent"), t(` — ${p.tagline}`)],
          [t(`${p.year} · ${p.role}`, "muted")],
          [t("problem   ", "muted"), t(p.caseStudy.problem)],
          [t("decision  ", "muted"), t(p.caseStudy.decision.title)],
          [t("tradeoff  ", "muted"), t(p.caseStudy.tradeoff.title)],
          [t("outcome   ", "muted"), t(p.caseStudy.outcome.body)],
          [t("stack     ", "muted"), t(p.stack.join(", "))],
          [t("read      ", "muted"), { text: `/work/${p.slug}`, href: `/work/${p.slug}` }],
        );
      }
      const e = experience.find((x) => x.id === slug);
      if (e) {
        return ctx.print(
          [t(`# ${e.title}`, "accent"), t(` · ${e.organization}`)],
          [t(`${formatYearMonth(e.start)} – ${formatYearMonth(e.end)} · ${e.location}`, "muted")],
          [t(e.summary)],
          ...e.highlights.map((h): Line => [t("  • ", "accent"), t(h)]),
        );
      }
      return ctx.print([t(`cat: ${slug}: No such file`, "err")]);
    },
  }),

  defineCommand({
    name: "skills",
    description: "Show skills, optionally for one category",
    flags: [{ name: "filter", description: "category id", options: () => skills.map((g) => g.id) }],
    run(ctx, { flags }) {
      const filter = typeof flags.filter === "string" ? flags.filter : undefined;
      const groups = filter ? skills.filter((g) => g.id === filter) : skills;
      if (!groups.length) {
        return ctx.print([t(`skills: unknown category '${filter}'. Categories: `, "err"), t(skills.map((g) => g.id).join(", "), "accent")]);
      }
      for (const g of groups) {
        ctx.print([t(g.label, "accent"), t(` — ${g.description}`, "muted")]);
        ctx.print(...g.skills.map((s): Line => [t(`  ${pad(s.name, 22)}`), t(meter(s.proficiency), "accent")]));
      }
    },
  }),

  defineCommand({
    name: "open",
    description: "Open a link or case study",
    args: [{ name: "target", required: true, options: () => [...linkIds(), ...projectSlugs()] }],
    run(ctx, { _: [target] }) {
      if (!target) return ctx.print([t("usage: open <target>   targets: ", "muted"), t([...linkIds(), ...projectSlugs()].join(", "), "accent")]);
      if (target === "resume" && profile.resume) {
        ctx.print([t("opening resume…", "muted")]);
        return ctx.open(profile.resume.href);
      }
      const link = profile.links.find((l) => l.id === target);
      if (link) {
        ctx.print([t(`opening ${link.handle}…`, "muted")]);
        return ctx.open(link.href);
      }
      if (projects.some((p) => p.slug === target)) {
        ctx.print([t(`navigating to /work/${target}…`, "muted")]);
        return ctx.navigate(`/work/${target}`);
      }
      return ctx.print([t(`open: unknown target '${target}'`, "err")]);
    },
  }),

  defineCommand({
    name: "cd",
    description: "Jump to a section of the page",
    args: [{ name: "section", required: true, options: sectionIds }],
    run(ctx, { _: [section] }) {
      if (!section || section === "~" || section === "/") return ctx.navigate("/");
      if (!sectionIds().includes(section)) return ctx.print([t(`cd: no such section: ${section}`, "err")]);
      ctx.navigate(`/#${section}`);
    },
  }),

  defineCommand({
    name: "theme",
    description: "Switch colour theme",
    args: [{ name: "mode", required: true, options: () => ["dark", "light"] }],
    run(ctx, { _: [mode] }) {
      if (mode !== "dark" && mode !== "light") return ctx.print([t("usage: theme <dark|light>", "muted")]);
      ctx.setTheme(mode);
      ctx.print([t(`theme set to ${mode}`, "ok")]);
    },
  }),

  defineCommand({
    name: "contact",
    aliases: ["email"],
    description: "Print contact details and copy the email",
    async run(ctx) {
      await ctx.copy(profile.email).catch(() => {});
      ctx.print([t(profile.email, "accent"), t("  (copied to clipboard)", "muted")]);
      ctx.print(...profile.links.filter((l) => !l.href.startsWith("mailto:")).map((l): Line => [t(pad(l.label, 12), "muted"), { text: l.handle, href: l.href }]));
    },
  }),

  ...(profile.resume
    ? [
        defineCommand({
          name: "resume",
          description: "Download the résumé (PDF)",
          flags: [{ name: "download" }],
          run(ctx) {
            ctx.print([t(`downloading ${profile.resume!.filename}…`, "muted")]);
            ctx.open(profile.resume!.href);
          },
        }),
      ]
    : []),

  defineCommand({
    name: "history",
    description: "Show command history",
    run(ctx) {
      ctx.print(...ctx.history().map((h, i): Line => [t(`${String(i + 1).padStart(4)}  `, "muted"), t(h)]));
    },
  }),

  defineCommand({ name: "clear", aliases: ["cls"], description: "Clear the screen", run: (ctx) => ctx.clear() }),
  defineCommand({ name: "exit", aliases: ["quit", "q"], description: "Close the terminal", run: (ctx) => ctx.close() }),

  defineCommand({ name: "echo", hidden: true, description: "Print arguments", run: (ctx, { _ }) => ctx.print(_.join(" ")) }),
  defineCommand({
    name: "sudo",
    hidden: true,
    description: "No.",
    run: (ctx) => ctx.print([t(`${profile.name.split(" ")[0]?.toLowerCase()} is not in the sudoers file. This incident will be reported.`, "warn")]),
  }),
];
