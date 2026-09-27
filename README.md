# Portfolio engine

A developer portfolio built as a **content-driven engine**: every personal detail lives in typed, Zod-validated files under `src/content/`, and every feature (the hero diagram, case studies, dashboard, command palette, terminal, sitemap, OG images, JSON-LD) is generated from them. Swap the content; the engine stays the same.

> Ships with clearly-marked **sample content** ("Avery Example", Contoso/Fabrikam/Northwind). A banner and `noindex` stay on until you set `profile.isSample = false`.

**Stack:** Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 · shadcn/ui (Radix) · Framer Motion · GSAP ScrollTrigger · cmdk · Zod · Vercel.

```bash
npm install
npm run dev            # http://localhost:3000
npm run content:check  # validate src/content without building
npm run build          # content check → next build → bundle budget gate
```

---

## Change the content

Everything personal is in `src/content/`:

| File | What it holds |
|---|---|
| `profile.ts` | name, role, tagline, links, résumé, integration usernames, hero settings, SEO |
| `projects.ts` | projects + their case studies (problem → constraints → architecture → decision → trade-off → outcome) and embeddable blocks |
| `experience.ts` | roles and education, newest first |
| `skills.ts` | grouped skills with an icon and 1–5 proficiency |
| `metrics.ts` | generic metric cards + the home dashboard |
| `commands.ts` | the terminal's command registry |
| `site.ts` | section copy (headings, nav labels) |
| `schema.ts` | the Zod schemas — the contract for all of the above |

Content is validated at build time. Every problem is reported at once, with its file and exact path, and the build stops:

```
Invalid content (2 issues):
  ✖ src/content/projects.ts → projects[0].links[0].href
      must be an absolute http(s) URL, a mailto: link, or a site-relative path starting with /
  ✖ src/content/metrics.ts → dashboard.metricIds[3]
      unknown metric "webhook-p9" (known: payment-volume, transactions, …)
```

Cross-file references are checked too (metric ids used by the dashboard and case studies, `hero.diagramProject`, diagram edges and request hops, duplicate ids).

**Replace the résumé** at `public/sample-resume.pdf` (or point `profile.resume.href` elsewhere).

**Re-theme** by changing one line in `src/app/globals.css`:

```css
--accent: oklch(0.74 0.16 52);
```

Both themes derive from it, including the light theme's darker text variant, the heatmap ramp and the focus rings.

### Add a project

Add one object to `projects.ts`. That's it: the card, `/work/<slug>` (statically generated), its OG image, the sitemap entry, the palette entry, `ls projects`, `cat <slug>` and `open <slug>` all pick it up.

The architecture diagram is plain config:

```ts
architecture: {
  nodes: [
    { id: "client",  label: "Web client",  sublabel: "React SPA", kind: "client",  col: 0,   row: 1 },
    { id: "gateway", label: "API Gateway", kind: "gateway",                      col: 1.3, row: 1 },
    { id: "db",      label: "PostgreSQL",  kind: "database",                     col: 2.6, row: 1 },
  ],
  edges: [{ from: "client", to: "gateway", label: "HTTPS" }, { from: "gateway", to: "db" }],
  groups: [{ id: "vm", label: "cloud vm", kind: "cloud", contains: ["gateway", "db"] }],
  request: ["client", "gateway", "db", "gateway", "client"], // one round trip; animated as a packet
}
```

Optional blocks go in `caseStudy.blocks`, each with a `placement` (`architecture` | `decision` | `outcome`):

- `{ type: "code-playground", title, code }`: an editable editor (Monaco, lazy-loaded) whose code runs in a sandboxed Web Worker.
- `{ type: "flow", flow: { stages: [a, b, [ok, failed]] } }`: an animated state machine; an array is a branch with weighted outcomes.
- `{ type: "metrics", metricIds: [...] }`: animated metric cards from `metrics.ts`.

Cover images: drop a screenshot at `cover.src`, or run `npx tsx scripts/generate-covers.ts` to render one from the project's own architecture (existing files are never overwritten unless you pass `--force`).

### Add a terminal command

Add one object to `src/content/commands.ts`:

```ts
defineCommand({
  name: "uptime",
  description: "How long I've been shipping",
  args: [{ name: "unit", options: () => ["days", "years"] }], // drives tab completion + "did you mean"
  run(ctx, { _: [unit] }) {
    ctx.print([{ text: "since 2021", tone: "accent" }]);
  },
}),
```

`ctx` gives you `print`, `clear`, `open`, `navigate`, `setTheme`, `copy`, `history`, `close` and the full command list. Tab completion, `help`, and Levenshtein "did you mean…?" suggestions (for both command names and argument values) come from the spec automatically.

### Add a data integration

Create one file in `src/lib/integrations/`:

```ts
export const wakatime = defineIntegration<{ username: string }, WakaData>({
  id: "wakatime",
  label: "WakaTime",
  revalidate: 3600,              // seconds, via the Next data cache
  fallback: { /* static snapshot */ },
  fallbackAsOf: "2026-09-01",
  async fetch({ username }, signal) { /* throw on any failure */ },
});
```

Then add one line to `src/lib/integrations/index.ts` to map it to its config in `profile.ts`. The runner handles caching, timeouts and falling back, and returns `{ status: "live" | "fallback", updatedAt, reason, data }`. The UI always labels which one it got ("live · updated 12 minutes ago" / "fallback · snapshot …, reason: …"), so a fallback is never silent.

Included: **LeetCode** (unofficial GraphQL; the response is schema-validated so API drift falls back instead of crashing) and **GitHub** (GraphQL; needs `GITHUB_TOKEN`).

---

## Environment

See `.env.example`.

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY`, `CONTACT_FROM` | the contact form. Without them the form says delivery is off and shows your email |
| `GITHUB_TOKEN` | live GitHub data (a fine-grained token with no extra scopes is enough) |
| `NEXT_PUBLIC_SITE_URL` | absolute URLs in the sitemap/OG/JSON-LD (Vercel's production URL is used automatically) |

Deploy: import the repo in Vercel. No other configuration is needed.

---

## How it's built (and why)

```
src/
  app/                      routes, metadata routes (robots, sitemap, OG), server action
  components/
    ui/                     shadcn primitives (Button, Badge, Tabs, Input, …)
    motion/                 MotionProvider (LazyMotion + MotionConfig)
    features/               hero, diagram, case-study, work, metrics, charts, live,
                            palette, terminal, playground, skills, experience, contact, stats, shell
  content/                  typed, validated content (the only place personal data lives)
  lib/                      diagram layout, integrations, terminal engine, theme, formatting
scripts/                    content check, bundle budget, cover generator, font subsetting
```

- **Content as data without shipping Zod.** Data files import only *types* from `schema.ts`. Validation runs in `src/content/index.ts`, imported only by Server Components and the build script, so the browser gets plain objects and never the Zod runtime. The schemas avoid `.default()`/`.transform()`, so raw data *is* the parsed shape.
- **Server Components by default.** Sections render on the server; client islands are the interactive leaves (diagram, charts, tabs, form, palette, terminal).
- **One layout engine for every diagram.** `lib/diagram.ts` is pure (no DOM), so the hero, case studies, cover generator and OG images share it and SSR matches hydration exactly. On portrait screens the graph is transposed so labels stay legible.
- **Scroll-linked packet.** The hero pins for one extra viewport. A spring-smoothed `useScroll` value drives the packet's `offsetDistance` along one continuous path (through every node centre) and the trail's `pathLength`. Nodes light up as the packet passes, derived from exact path-length fractions. Framer defaults SVG elements to `transform-box: fill-box`, which silently breaks `offset-path`; the packet pins `view-box`.
- **Shared-element case studies that survive Back/Forward.** A card click pushes the real URL (`/work/<slug>`) with `history.pushState`, which Next 15 syncs into `usePathname`. A layer in the root layout renders the case study in an `AnimatePresence` overlay whose header shares `layoutId`s with the card. The home page stays mounted, so the morph works in both directions, and Back returns you to the exact scroll position. Reloading the URL renders the statically generated page. Two details make it exact: the overlay module is held in a synchronous store (not `next/dynamic`, which suspends one commit late), and cards subscribe to the pathname so Framer re-measures them in the same commit the overlay mounts. No `layoutRoot`/`layoutScroll` on the fixed layer: they put the two sides in different coordinate spaces.
- **Accessibility.** The overlay is a Radix Dialog (focus trap, Esc, inert background), and focus returns to the originating card even when closed via the browser's Back button. The palette is cmdk on Radix Dialog; the terminal is a labelled non-modal dialog with a `role="log"` output and a real `<input>` under its block-cursor mirror. Skills use Radix Tabs. There's a skip link, landmarks, visible focus rings, and screen-reader tables behind the charts.
- **Motion.** Springs (`lib/motion.ts`), staggered children, ≤ 600 ms. `MotionConfig reducedMotion="user"` plus explicit checks: under reduced motion the hero doesn't pin, the diagram is static, loops stop, count-ups show final values and the terminal prints instantly. GSAP ScrollTrigger is used once, for the experience timeline's scrubbed rail, and is imported inside an effect, so it's never in first-load JS.
- **Charts** follow a validated categorical palette (checked for colour-vision deficiency separation in both themes), single-hue alpha ramps for magnitude, a stacked bar rather than a donut for part-to-whole, hover tooltips, and direct labels.

## Performance, measured

`npm run build` ends with `scripts/bundle-report.mjs`. It computes gzipped first-load JS per route from Next's manifests, **including the root layout's chunks** (stricter than the column `next build` prints), writes `public/build-stats.json` for `/stats`, and **fails the build** above 300 KB.

| Route | First-load JS (gzip) |
|---|---|
| `/` | 199.9 KB |
| `/work/[slug]` | 192.5 KB |
| `/stats` | 142.5 KB |

Kept off the critical path: the command palette, terminal, case-study overlay, Monaco, GSAP and Framer's layout engine are all separate chunks, loaded on intent (hover/focus) or when visible. Fonts are self-hosted variable Geist, subset to Latin + UI symbols (`scripts/subset-fonts.sh`, 140 KB → 74 KB), with size-adjusted fallbacks. CSS is inlined. Below-the-fold sections are separate Suspense boundaries, so React hydrates them in chunks rather than in one long task.

Lighthouse (local production build, Lighthouse 12):

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Desktop (`/`, `/work/atlas`, `/stats`) | 100 | 100 | 100 | 100* |
| Mobile, simulated slow 4G + 4× CPU | 91–93 | 100 | 100 | 100* |

\*SEO reads 66–69 while `isSample` is true, because sample content is deliberately `noindex`; the only failing audit is `is-crawlable`. CLS is 0 on every route. On mobile, the simulated LCP (~2.9 s, while the observed LCP is ~130 ms after first byte) is dominated by downloading the ~200 KB of JS on a simulated 1.6 Mbps link. Getting to 100 there would mean moving the hero's scroll animation off Framer to CSS scroll-driven animations.

`/stats` shows your own visit's Core Web Vitals (via `useReportWebVitals`, stored only in `sessionStorage`) and the table above from the latest build.

## Known limitations

- The contact form's rate limit is per server instance (in memory). Put Upstash/Redis behind it if it's ever abused.
- LeetCode's GraphQL API is unofficial; when it changes, the panel falls back and says why.
- Monaco loads from jsDelivr; if that's unreachable, the playground stays a plain editable textarea (still runnable).
