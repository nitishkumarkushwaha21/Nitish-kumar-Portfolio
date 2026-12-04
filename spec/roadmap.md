# Roadmap

Sequence for the redesign. Step 0 is this spec. Later steps are not started until you ask for them.

Copy in `jev-2/src/content/` stays the sample profile until you paste real bio, projects, experience, and links. Structure and visual work can proceed on sample data. Publishing your name on the site cannot.

## Step 0 — Spec

**Status:** done in this pass.

- [docs/goal.md](./goal.md) — audience, positioning, success, stack, out of scope.
- [docs/plan.md](./plan.md) — section order, hero, removals, visual refine, content checklist.
- This file — build order.

No code changes.

## Step 1 — Remove the engine chrome

Drop the interactions the plan cuts, and point every former entry at something that stays.

- Remove the command palette, terminal, command registry, command bus, and code playground (files listed in the plan).
- Header keeps the theme toggle only.
- Hero secondary action becomes résumé or contact.
- 404 offers home and contact.
- Case-study schema no longer accepts a `code-playground` block. Sample projects lose those blocks so `content:check` passes.

**Done when:** the home page, a case study, and the 404 render with no palette, terminal, or playground, and theme switching still works.

## Step 2 — Retell the page

Reorder the home page and nav to the plan:

Hero → Work → Experience → Skills → Production → Live → Contact.

Reframe section headings so the page speaks to full-time hiring for a full-stack AI engineer and a forward deployed engineer. With sample data still in place, the new headings can land in `site.ts` while names and project bodies stay sample.

**Done when:** the scroll and the header nav follow that order, and the production dashboard is below experience and skills.

## Step 3 — Hero identity

Make the first viewport carry name, both roles, one sentence, full-time availability, and the two actions.

Keep the architecture diagram and the scroll-linked packet on the hero. Keep the reduced-motion path (no pin, static diagram).

**Done when:** a first view answers who you are and that you want full-time work, and the diagram still runs for anyone who has motion enabled.

## Step 4 — Visual refine

Adjust type scale, section spacing, and accent usage inside the current tokens. Dark and light both stay. `--accent` stays `oklch(0.74 0.16 52)`.

**Done when:** the seven sections read as one sequence, the role line is legible at a glance in both themes, and no second brand color has been added.

## Step 5 — Your content

Blocked on your paste (checklist in the plan).

- Replace profile, projects, experience, skills, metrics, and integration usernames.
- Add your résumé under `jev-2/public/` and point `profile.resume` at it.
- Set `profile.isSample` to `false` so the sample banner drops and the site can be indexed.
- Generate or drop cover images for the real projects.

**Done when:** a search of the repo shows no “Avery Example” sample identity on the rendered site, `content:check` passes, and `isSample` is false.

## Step 6 — Check the hiring path

Browser pass on the real content, desktop and a phone-width viewport:

- First screen: name, both roles, full-time availability.
- Open a case study, confirm the URL, go Back, confirm scroll position.
- Toggle theme.
- Submit contact (or confirm the email fallback if Resend is unset).
- Open Live and `/stats`.

Fix anything that fails that pass before calling the redesign done.

## Later, only if you ask

Not part of this roadmap unless you add them:

- A dedicated About section.
- New integrations beyond GitHub and LeetCode.
- A palette or terminal brought back in a different form.
- Deploy changes. Vercel stays as it is.

## Dependency

```
Step 0 Spec
   → Step 1 Remove chrome
   → Step 2 Page order
   → Step 3 Hero
   → Step 4 Visual refine
   → Step 5 Your content   (waits on the paste; can slot in any time after Step 0)
   → Step 6 Browser check  (after Step 5 if the check is on real content)
```

Steps 1–4 can ship against sample content. Step 6 on your real name waits on Step 5.
