import { z } from "zod";
import { dayKey, longestStreak } from "./sample";
import { defineIntegration, type DayCount } from "./types";

export type LeetCodeData = {
  username: string;
  solved: { easy: number; medium: number; hard: number; total: number };
  available: { easy: number; medium: number; hard: number };
  ranking: number | null;
  contest: { rating: number | null; attended: number; topPercentage: number | null; history: { date: string; rating: number; title: string }[] };
  calendar: DayCount[];
  activeDays: number;
  longestStreak: number;
};

const QUERY = /* GraphQL */ `
  query portfolio($username: String!) {
    allQuestionsCount { difficulty count }
    matchedUser(username: $username) {
      profile { ranking }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      userCalendar { streak totalActiveDays submissionCalendar }
    }
    userContestRanking(username: $username) { attendedContestsCount rating topPercentage }
    userContestRankingHistory(username: $username) { attended rating contest { title startTime } }
  }
`;

// Validate the response: LeetCode's API is unofficial, so schema drift must fall back, not crash.
const byDifficulty = z.array(z.object({ difficulty: z.string(), count: z.number() }));
const responseSchema = z.object({
  data: z.object({
    allQuestionsCount: byDifficulty,
    matchedUser: z
      .object({
        profile: z.object({ ranking: z.number().nullable() }),
        submitStatsGlobal: z.object({ acSubmissionNum: byDifficulty }),
        userCalendar: z.object({ streak: z.number(), totalActiveDays: z.number(), submissionCalendar: z.string() }),
      })
      .nullable(),
    userContestRanking: z
      .object({ attendedContestsCount: z.number(), rating: z.number(), topPercentage: z.number().nullable() })
      .nullable(),
    userContestRankingHistory: z
      .array(z.object({ attended: z.boolean(), rating: z.number(), contest: z.object({ title: z.string(), startTime: z.number() }) }))
      .nullable(),
  }),
});

const pick = (rows: z.infer<typeof byDifficulty>, d: string) => rows.find((r) => r.difficulty === d)?.count ?? 0;

/** Fill a dense 365-day series ending today from LeetCode's sparse {unixSeconds: count} map. */
function denseCalendar(sparse: Record<string, number>): DayCount[] {
  const counts = new Map<string, number>();
  for (const [ts, n] of Object.entries(sparse)) {
    const key = dayKey(Number(ts));
    counts.set(key, (counts.get(key) ?? 0) + n);
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return Array.from({ length: 365 }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - (364 - i));
    const date = d.toISOString().slice(0, 10);
    return { date, count: counts.get(date) ?? 0 };
  });
}

// Fallback = only the figures on the résumé (430+ solved, 1,799 rating, 40+ contests).
// No difficulty split, rating history, or calendar is on record, so those stay empty
// and the panel hides their charts instead of drawing invented data.
const FALLBACK_AS_OF = "2026-12-05";

export const leetcode = defineIntegration<{ username: string }, LeetCodeData>({
  id: "leetcode",
  label: "LeetCode",
  revalidate: 3600,
  fallbackAsOf: FALLBACK_AS_OF,
  fallback: {
    username: "nitishkumarkushwaha",
    solved: { easy: 0, medium: 0, hard: 0, total: 430 },
    available: { easy: 0, medium: 0, hard: 0 },
    ranking: null,
    contest: { rating: 1799, attended: 40, topPercentage: null, history: [] },
    calendar: [],
    activeDays: 0,
    longestStreak: 0,
  },
  async fetch({ username }, signal) {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: `https://leetcode.com/u/${username}/`,
        "User-Agent": "Mozilla/5.0 (portfolio integration)",
      },
      body: JSON.stringify({ query: QUERY, variables: { username } }),
      signal,
      cache: "no-store", // caching happens one level up, in runIntegration
    });
    if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);
    const json = responseSchema.parse(await res.json()).data;
    if (!json.matchedUser) throw new Error(`LeetCode user "${username}" not found`);

    const ac = json.matchedUser.submitStatsGlobal.acSubmissionNum;
    const all = json.allQuestionsCount;
    const cal = denseCalendar(JSON.parse(json.matchedUser.userCalendar.submissionCalendar) as Record<string, number>);
    return {
      username,
      solved: { easy: pick(ac, "Easy"), medium: pick(ac, "Medium"), hard: pick(ac, "Hard"), total: pick(ac, "All") },
      available: { easy: pick(all, "Easy"), medium: pick(all, "Medium"), hard: pick(all, "Hard") },
      ranking: json.matchedUser.profile.ranking,
      contest: {
        rating: json.userContestRanking ? Math.round(json.userContestRanking.rating) : null,
        attended: json.userContestRanking?.attendedContestsCount ?? 0,
        topPercentage: json.userContestRanking?.topPercentage ?? null,
        history: (json.userContestRankingHistory ?? [])
          .filter((h) => h.attended)
          .map((h) => ({ date: dayKey(h.contest.startTime), rating: Math.round(h.rating), title: h.contest.title })),
      },
      calendar: cal,
      activeDays: json.matchedUser.userCalendar.totalActiveDays,
      longestStreak: Math.max(json.matchedUser.userCalendar.streak, longestStreak(cal)),
    };
  },
});
