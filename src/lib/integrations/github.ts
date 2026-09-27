import { z } from "zod";
import { sampleCalendar } from "./sample";
import { defineIntegration, type DayCount } from "./types";

export type GitHubData = {
  username: string;
  totalContributions: number;
  calendar: DayCount[];
  pinned: { name: string; description: string | null; url: string; stars: number; language: string | null }[];
  /** Share of bytes across owned, non-fork repos; top 5 + "Other". */
  languages: { name: string; share: number }[];
  followers: number;
  publicRepos: number;
};

const QUERY = /* GraphQL */ `
  query portfolio($login: String!) {
    user(login: $login) {
      followers { totalCount }
      repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
        totalCount
        nodes { languages(first: 8, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
      }
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes { ... on Repository { name description url stargazerCount primaryLanguage { name } } }
      }
      contributionsCollection {
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      }
    }
  }
`;

const responseSchema = z.object({
  data: z.object({
    user: z
      .object({
        followers: z.object({ totalCount: z.number() }),
        repositories: z.object({
          totalCount: z.number(),
          nodes: z.array(z.object({ languages: z.object({ edges: z.array(z.object({ size: z.number(), node: z.object({ name: z.string() }) })) }) })),
        }),
        pinnedItems: z.object({
          nodes: z.array(
            z.object({ name: z.string(), description: z.string().nullable(), url: z.string(), stargazerCount: z.number(), primaryLanguage: z.object({ name: z.string() }).nullable() }),
          ),
        }),
        contributionsCollection: z.object({
          contributionCalendar: z.object({
            totalContributions: z.number(),
            weeks: z.array(z.object({ contributionDays: z.array(z.object({ date: z.string(), contributionCount: z.number() })) })),
          }),
        }),
      })
      .nullable(),
  }),
});

/** Top five languages by bytes; everything else folds into "Other" (never a sixth hue). */
function topLanguages(totals: Map<string, number>) {
  const sum = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5).map(([name, bytes]) => ({ name, share: bytes / sum }));
  const rest = sorted.slice(5).reduce((a, [, b]) => a + b, 0);
  return rest > 0 ? [...top, { name: "Other", share: rest / sum }] : top;
}

const FALLBACK_AS_OF = "2026-09-01";
const calendar = sampleCalendar(FALLBACK_AS_OF, 42, 1.6);

export const github = defineIntegration<{ username: string }, GitHubData>({
  id: "github",
  label: "GitHub",
  revalidate: 3600,
  fallbackAsOf: FALLBACK_AS_OF,
  fallback: {
    username: "sample",
    totalContributions: calendar.reduce((n, d) => n + d.count, 0),
    calendar,
    pinned: [
      { name: "atlas", description: "Microservices learning platform — gateway, 3 services, Compose deploy.", url: "https://github.com/your-github/atlas", stars: 48, language: "TypeScript" },
      { name: "conveyor", description: "Queue-backed LLM job pipeline with live progress over WebSockets.", url: "https://github.com/your-github/conveyor", stars: 31, language: "TypeScript" },
      { name: "ledger", description: "Idempotent payment webhooks → invoices.", url: "https://github.com/your-github/ledger", stars: 17, language: "JavaScript" },
      { name: "dotfiles", description: "Shell, editor and git config.", url: "https://github.com/your-github/dotfiles", stars: 6, language: "Shell" },
    ],
    languages: [
      { name: "TypeScript", share: 0.58 },
      { name: "JavaScript", share: 0.17 },
      { name: "C++", share: 0.1 },
      { name: "Python", share: 0.07 },
      { name: "CSS", share: 0.05 },
      { name: "Other", share: 0.03 },
    ],
    followers: 64,
    publicRepos: 38,
  },
  async fetch({ username }, signal) {
    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error("GITHUB_TOKEN not set");
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-integration" },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
      signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const user = responseSchema.parse(await res.json()).data.user;
    if (!user) throw new Error(`GitHub user "${username}" not found`);

    const bytes = new Map<string, number>();
    for (const repo of user.repositories.nodes)
      for (const e of repo.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) ?? 0) + e.size);

    const cal = user.contributionsCollection.contributionCalendar;
    return {
      username,
      totalContributions: cal.totalContributions,
      calendar: cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))),
      pinned: user.pinnedItems.nodes.map((r) => ({ name: r.name, description: r.description, url: r.url, stars: r.stargazerCount, language: r.primaryLanguage?.name ?? null })),
      languages: topLanguages(bytes),
      followers: user.followers.totalCount,
      publicRepos: user.repositories.totalCount,
    };
  },
});
