# Plan

How the redesign in `jev-2` gets from the current sample portfolio to the goal in [goal.md](./goal.md). No implementation in this step. Build order is in [roadmap.md](./roadmap.md).

## Current page

Home (`jev-2/src/app/page.tsx`) is a single scroll:

1. Hero — name, role, tagline, and an architecture diagram that owns the viewport
2. Work — case studies
3. Production — metric dashboard
4. Experience
5. Skills
6. Live — GitHub and LeetCode
7. Contact

Also: `/work/[slug]` (and the morphing overlay from the card), `/stats`, dark and light theme, command palette, terminal, and a code playground inside case studies.

Copy, projects, and the profile are still the sample set (“Avery Example”, `profile.isSample = true`). While that flag is true the site is `noindex`.

The hero’s second action is “Search everything”, which opens the command palette. The header’s extra controls open the palette and the terminal.

## Narrative structure

Same sections, new order, new emphasis. Recruiters and campus reviewers should hit identity, proof, and background before the dashboard.

| Order | Section | Job on the page |
|---|---|---|
| 1 | Hero | Name, both roles, one line on what you do, full-time availability, two actions |
| 2 | Work | Case studies. This is the proof, directly under the intro |
| 3 | Experience | Roles and education, newest first. Campus review needs this early |
| 4 | Skills | Grouped skills, with AI, full-stack, and deployed-work visible in the groups |
| 5 | Production | Outcome numbers. Present, and no longer the second thing on the page |
| 6 | Live | GitHub and LeetCode as evidence, with the existing live-or-fallback labeling |
| 7 | Contact | Start a full-time conversation |

`/stats` stays a separate route. It is not a home section.

Nav labels in `jev-2/src/content/site.ts` follow this order. Section headings get rewritten when your copy arrives, so they speak as a full-stack AI engineer and a forward deployed engineer. The sample lines (“Numbers from systems I've run”, “The dashboard I'd want open during an incident”) do not survive into the real site.

### Hero

The first viewport leads with identity:

- Name
- Role line that contains both titles: full-stack AI engineer, and forward deployed engineer
- One sentence
- Availability for full-time work
- Primary action into Work
- Secondary action to the résumé or contact

The architecture diagram stays on the hero. The scroll-linked packet stays. The diagram supports the introduction; the introduction is what a reviewer can read immediately.

The palette hint in `hero.tsx` and on `not-found.tsx` goes away with the palette. The hero’s second action becomes résumé or contact. The 404 page gets a plain link home and a link to contact.

### Case studies

The overlay stays: card click updates the real URL (`/work/[slug]`), the home page stays mounted, Back returns to the same scroll position, and a hard load renders the static page.

Each case study keeps the existing shape: problem, constraints, architecture, decision, trade-off, outcome. Architecture diagrams and metric blocks stay. `code-playground` blocks are removed from the schema, the renderer, and the sample projects.

Projects themselves are whatever you paste. The spec does not invent titles, metrics, or employers.

## What is removed

These features are out. Removing them is part of the structure change.

| Piece | Where it lives today |
|---|---|
| Command palette | `components/features/palette/`, `CommandCenter`, header `CommandButtons`, hero and 404 `PaletteHint` |
| Terminal | `components/features/terminal/`, `lib/terminal/`, `content/commands.ts`, `lib/command-bus.ts` |
| Code playground | `components/features/playground/`, `code-playground` block in `content/schema.ts` and `case-study/blocks.tsx` |

Header keeps the theme toggle. After the palette and terminal are gone, `CommandCenter` and the command bus have nothing left to mount.

## What stays

- Stack listed in [goal.md](./goal.md).
- Typed content in `jev-2/src/content/`, validated by the existing Zod schemas and `npm run content:check`.
- Routes `/`, `/work/[slug]`, `/stats`.
- Dark default, light via `data-theme`, accent token unchanged: `--accent: oklch(0.74 0.16 52)`. Both themes keep deriving from that token.
- Motion already in the app: hero pin and packet, shared-element case study, count-ups, springs at or under 600 ms, and the reduced-motion path (static diagram, no pin, final numbers, no loops).
- Diagrams, charts, contact form (Resend; without keys the form still shows the email), GitHub and LeetCode integrations with a visible fallback.
- Vercel deploy: import the repo, env vars from `jev-2/.env.example`. No new host config.
- Sample banner and `noindex` until `profile.isSample` is set false, which happens only after your real copy is in.

## Visual refine

Same technical, diagram-first site. The refine is type, spacing, and how the accent is used.

- Type: the hero role line has to carry two titles and still read in one glance. Section titles and eyebrows get a consistent scale so the new order feels like one page.
- Spacing: more air between the seven sections, tighter grouping inside a section, so the scroll reads as chapters.
- Color: keep the current accent and the dark/light token sets. Use the accent for the role line, primary action, and diagram highlights. Do not introduce a second brand hue.

No new theme, no illustration system, no alternate layout for “creative” vs “technical”.

## Content you will paste

Implementation of real copy waits on this. Send it in chat in any form; it gets normalized into `src/content/`.

- **Profile:** name, initials, role line (both titles), tagline, location, full-time availability, email, résumé file, links (GitHub, LinkedIn, LeetCode, anything else).
- **SEO:** title, description, keywords aimed at full-time full-stack AI and forward-deployed roles.
- **Projects:** for each one, slug, title, tagline, year, your role, stack, links, cover or a note to generate one, and the case-study fields (problem, constraints, architecture, decision, trade-off, outcome).
- **Experience:** roles and education, newest first.
- **Skills:** groups, with AI work, full-stack work, and customer-facing or deployed work called out.
- **Metrics:** only numbers you want public, and which project or dashboard they belong to.
- **Integration usernames:** GitHub and LeetCode handles, if those panels should go live.

Until that paste lands, `profile.isSample` stays `true` and the sample projects stay. The redesign can be built against sample data and swapped when the paste arrives.

## Acceptance for the build (later)

Checked in the browser, desktop and a narrow viewport:

- First screen shows name, both roles, and full-time availability without scrolling.
- Home order matches the table above. Palette, terminal, and playground are gone. Theme toggle still switches dark and light.
- Opening a project morphs into the case study, the URL is `/work/<slug>`, and Back returns to the same place on the home scroll.
- Contact either sends through Resend or shows the email when the key is absent.
- Live panels show live data or a labeled fallback.
- `/stats` still loads.
- With sample content, the sample banner and `noindex` are still on. They come off only when your copy replaces the sample and `isSample` is false.
