import { z } from "zod";
import { sampleCalendar } from "./sample";
import { defineIntegration, type DayCount } from "./types";

export type GitHubData = {
  username: string;
  totalContributions: number;
  calendar: DayCount[];
  pinned: { name: string; description: string | null; url: string; stars: number; language: string | null }[];
  /** "pinned" = the profile's pinned repos (token path); "recent" = most recently pushed (public path). */
  reposKind: "pinned" | "recent";
  /** Share across owned, non-fork repos; top 5 + "Other". */
  languages: { name: string; share: number }[];
  /** "bytes" = by code size (token path); "repos" = by each repo's primary language (public path). */
  languageBasis: "bytes" | "repos";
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
  // v2: added reposKind and languageBasis.
  version: 2,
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
    reposKind: "pinned",
    languageBasis: "bytes",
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
    // No token: public endpoints only. Same panel, minus pinned repos and byte-level language stats.
    if (!token) return fetchPublic(username, signal);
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
      reposKind: "pinned",
      languages: topLanguages(bytes),
      languageBasis: "bytes",
      followers: user.followers.totalCount,
      publicRepos: user.repositories.totalCount,
    };
  },
});

/* ------------------------------------------------------------ public path */
// Unauthenticated REST allows 60 requests/hour per IP; with hourly revalidation this uses two.

const restUserSchema = z.object({ followers: z.number(), public_repos: z.number() });
const restReposSchema = z.array(
  z.object({
    name: z.string(),
    description: z.string().nullable(),
    html_url: z.string(),
    stargazers_count: z.number(),
    language: z.string().nullable(),
    fork: z.boolean(),
  }),
);

const PUBLIC_HEADERS = { "User-Agent": "portfolio-integration", Accept: "application/vnd.github+json" };

async function getJson(url: string, signal: AbortSignal) {
  const res = await fetch(url, { headers: PUBLIC_HEADERS, signal, cache: "no-store" });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}${res.status === 403 ? " (public rate limit)" : ""}`);
  return res.json();
}

/**
 * The calendar from github.com/users/:login/contributions, the same HTML fragment the profile page loads.
 * Each day is a <td data-date id> with a <tool-tip for=id> reading "N contributions on …" or "No contributions on …".
 * Not a documented API, so the shape is checked: if it drifts, this throws and the runner shows the fallback.
 */
async function getCalendar(username: string, signal: AbortSignal) {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
    headers: { "User-Agent": "portfolio-integration" },
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub contributions responded ${res.status}`);
  const html = await res.text();

  const dateById = new Map<string, string>();
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (date && id) dateById.set(id, date);
  }
  const days: DayCount[] = [];
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(\d+|No) contributions?\b/g)) {
    const date = dateById.get(m[1]!);
    if (date) days.push({ date, count: m[2] === "No" ? 0 : Number(m[2]) });
  }
  // A year is 365–371 cells; anything far off means the markup changed.
  if (days.length < 300) throw new Error(`contributions calendar format changed (${days.length} days parsed)`);
  days.sort((a, b) => a.date.localeCompare(b.date));

  const stated = /([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1];
  const total = stated ? Number(stated.replace(/,/g, "")) : days.reduce((n, d) => n + d.count, 0);
  return { days, total };
}

async function fetchPublic(username: string, signal: AbortSignal): Promise<GitHubData> {
  const login = encodeURIComponent(username);
  const [user, repos, cal] = await Promise.all([
    getJson(`https://api.github.com/users/${login}`, signal).then((j) => restUserSchema.parse(j)),
    getJson(`https://api.github.com/users/${login}/repos?per_page=100&type=owner&sort=pushed`, signal).then((j) => restReposSchema.parse(j)),
    getCalendar(username, signal),
  ]);

  // Owned, non-fork repos; the profile-README repo (named after the user) isn't a project.
  const own = repos.filter((r) => !r.fork && r.name.toLowerCase() !== username.toLowerCase());
  const counts = new Map<string, number>();
  for (const r of own) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);

  return {
    username,
    totalContributions: cal.total,
    calendar: cal.days,
    // Already sorted by last push: what he's working on now.
    pinned: own.slice(0, 4).map((r) => ({ name: r.name, description: r.description, url: r.html_url, stars: r.stargazers_count, language: r.language })),
    reposKind: "recent",
    languages: topLanguages(counts),
    languageBasis: "repos",
    followers: user.followers,
    publicRepos: user.public_repos,
  };
}
