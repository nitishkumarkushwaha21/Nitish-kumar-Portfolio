# Goal

Redesign the portfolio in `jev-2` so a recruiter or campus reviewer can tell, within a few seconds, who you are and what you do: a **full-stack AI engineer** and a **forward deployed engineer (FDE)**, open to **full-time** roles.

The stack stays. This pass changes the story and the look around it. Real copy is not in the repo yet; sample content stays until you paste yours.

## Who it is for

- Recruiters and hiring managers scanning for a full-time candidate.
- Campus, new-grad, and internship reviewers.

The page has one job: produce full-time interview requests.

## How you are introduced

The first screen states both roles at equal weight:

- Full-stack AI engineer
- Forward deployed engineer

Neither role is a footnote. The exact name, tagline, location, and availability line wait on the copy you paste. Until then the spec uses those two titles as the positioning, not a drafted bio.

## What success looks like

The first version is done when both of these are true:

1. **A few seconds.** On first view, a visitor gets your name, both roles, and that you are looking for full-time work.
2. **Not a template.** The page reads as your site. It keeps the technical, diagram-first character, and it drops the parts that make this build feel like a stock portfolio engine (command palette, in-site terminal, code playground, sample-engineer voice).

## Decisions already made

| Topic | Decision |
|---|---|
| Scope | Look and structure both change |
| Audience | Recruiters, hiring managers, campus / new-grad / internship |
| Job of the site | Full-time interviews |
| Positioning | Full-stack AI engineer and forward deployed engineer, both visible |
| Sections that stay | Hero, work / case studies, production metrics, experience, skills, live GitHub and LeetCode, contact, `/stats` |
| Interactions that stay | Architecture diagrams, case-study overlay on a real URL, animated metrics and charts, contact form, live integrations with static fallback |
| Interactions that go | Command palette, in-site terminal, code playground |
| Visual direction | Refine type, spacing, and color inside the current diagram-first look |
| Motion | Current motion stays, including the hero scroll packet, case-study morph, and count-ups |
| Theme | Dark and light, current accent (`--accent` in `jev-2/src/app/globals.css`) |
| Content | You will paste bio, projects, experience, and links. Sample content stays until then |
| Deploy | Vercel, same path as today |
| This step | Spec only. No code |

## Stack

Unchanged:

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Framer Motion · GSAP · Zod · Vercel.

Personal data still lives in `jev-2/src/content/`. The redesign fills and reframes that content. It does not replace the engine with a different data layer.

## Out of scope

- A new framework, component library, or host.
- A new color system, or dropping dark or light mode.
- A long About page. There is no About section in the redesign.
- Freelance or client-lead positioning.
- Command palette, terminal, and in-case-study code playground.
- Treating Lighthouse score or the 300 KB gzip budget as the success test for this redesign. Those stay healthy as a side effect of keeping the stack and the motion model; they are not the goal.
