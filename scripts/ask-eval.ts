/**
 * `npm run ask:check`: golden questions for the /ask agent.
 *
 * A case passes when one of the answer's first three source chunks starts with an
 * expected id prefix, or when the agent correctly says the answer isn't on record.
 * Exits 1 on any failure, so a content edit that breaks retrieval is caught.
 */
import { content } from "../src/content/index";
import { buildAskIndex } from "../src/lib/ask/build";
import { answer, type AskResult } from "../src/lib/ask/engine";

type Case = {
  q: string;
  /** Chunk id prefixes; any of them in the top three passes. */
  expect?: string[];
  status?: AskResult["status"];
  /** Entity from the previous turn, for follow-up questions. */
  context?: string;
};

const NOR = "not-on-record" as const;

const cases: Case[] = [
  // projects
  { q: "Has he built payment systems?", expect: ["project:payments", "case:payments"] },
  { q: "Tell me about the payments work", expect: ["project:payments", "case:payments"] },
  { q: "How much payment volume has he handled?", expect: ["case:payments:outcome", "metric:inr-volume"] },
  { q: "Tell me about OpenClaw", expect: ["project:openclaw"] },
  { q: "What is the Veda AI project?", expect: ["project:veda-ai"] },
  { q: "How did the AI onboarding fix work?", expect: ["case:ai-onboarding", "project:ai-onboarding"] },
  // follow-ups
  { q: "What stack did it use?", context: "algonote", expect: ["project:algonote"] },
  { q: "What was the tradeoff?", context: "veda-ai", expect: ["case:veda-ai:tradeoff"] },
  { q: "And what was the outcome there?", context: "payments", expect: ["case:payments:outcome"] },
  // stories
  { q: "Why does he fit an FDE role?", expect: ["story:why-fde"] },
  { q: "What AI has he shipped?", expect: ["story:ai-work"] },
  { q: "What's the toughest bug he fixed?", expect: ["story:best-problem"] },
  { q: "Has he worked with customers?", expect: ["story:customer-problem", "story:how-he-works"] },
  // skills
  { q: "Does he know Docker?", expect: ["skill:infra"] },
  { q: "Has he used MCP?", expect: ["project:openclaw", "skill:ai"] },
  { q: "Does he have experience with React Native?", expect: ["skill:product"] },
  { q: "Has he used AWS?", expect: ["skill:infra", "project:algonote"] },
  { q: "How did he use n8n?", expect: ["skill:integrations", "project:payments", "project:job-search"] },
  { q: "Which databases has he used?", expect: ["skill:data"] },
  // experience and profile
  { q: "What internships has he done?", expect: ["role:nexisparkx", "role:reelife", "highlight:nexisparkx", "highlight:reelife"] },
  { q: "What did he do at Bigintsolutions?", expect: ["role:bigintsolutions"] },
  { q: "Where did he study?", expect: ["role:iiit-ranchi"] },
  { q: "What's his LeetCode rating?", expect: ["highlight:iiit-ranchi"] },
  { q: "Is he open to relocation?", expect: ["fact:availability"] },
  { q: "How can I contact him?", expect: ["fact:contact"] },
  { q: "Can I download his resume?", expect: ["fact:resume"] },
  // not on record
  { q: "Does he know Kubernetes?", status: NOR },
  { q: "Does he know Rust?", status: NOR },
  { q: "What are his salary expectations?", status: NOR },
  { q: "What's his favourite movie?", status: NOR },
  { q: "How old is he?", status: NOR },
  { q: "What is his phone number?", status: NOR },
  { q: "Does he speak Japanese?", status: NOR },
  { q: "hello", status: "answered" },
];

const index = buildAskIndex(content);
const verbose = process.argv.includes("--verbose");
let failed = 0;

for (const c of cases) {
  const r = answer(c.q, index, { entity: c.context });
  const top = r.chunkIds.slice(0, 3);
  const ok = c.status
    ? r.status === c.status
    : r.status === "answered" && top.some((id) => c.expect!.some((p) => id.startsWith(p)));
  if (!ok) failed++;
  const mark = ok ? "✓" : "✖";
  console.log(`${mark} ${c.q}${c.context ? `  [after ${c.context}]` : ""}`);
  if (!ok || verbose) {
    console.log(`    intent ${r.intent} · ${r.status} · best ${r.topScore.toFixed(2)} · top ${top.join(", ") || "none"}`);
    if (!ok) console.log(`    expected ${c.status ?? c.expect!.join(" | ")}`);
    console.log(`    ${r.lead}`);
    if (verbose) for (const b of r.bullets) console.log(`      • ${b}`);
  }
}

console.log(
  `\n${cases.length - failed}/${cases.length} passed · ${index.chunks.length} chunks · ` +
    `${Object.keys(index.df).length} terms · index ${(JSON.stringify(index).length / 1024).toFixed(1)} KB`,
);
if (failed) process.exit(1);
