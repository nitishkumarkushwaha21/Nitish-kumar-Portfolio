/**
 * Text pipeline for the /ask agent: normalise → tokenise → drop stopwords → stem → expand.
 * Pure functions, no DOM: the same code runs on the server (index build), in the
 * browser (queries) and in scripts/ask-eval.ts, so index and query terms always agree.
 */

/** Words that carry no meaning for retrieval, including question scaffolding. */
const STOPWORDS = new Set(
  (
    "a an the and or but if then so of to in on at by for from with without into onto over under about as is are was were be been being " +
    "do does did doing done have has had having can could would should will shall may might must " +
    "i me my mine we us our you your he him his she her they them their it its this that these those there here " +
    "what which who whom whose when where why how whats hows wheres " +
    "any some all each every no not only also just very more most much many such than too " +
    "tell show give share explain describe say know knows knew please want wants like use used uses using " +
    "nitish nitishs kushwaha kumar candidate guy person someone anything something thing things " +
    "ever yet still really actually kind sort lot"
  ).split(/\s+/),
);

/** Lowercase, fold typographic quotes and accents, keep letters, digits, + and # (C++, C#). */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // résumé → resume
    .replace(/[’‘`]/g, "'")
    .replace(/(\w)'s\b/g, "$1") // his team's → team
    .replace(/\.(?=[a-z0-9])/g, "") // node.js → nodejs, next.js → nextjs
    .replace(/[^a-z0-9+#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Raw word tokens after normalisation (no stopword removal, no stemming). */
export function words(input: string): string[] {
  const n = normalize(input);
  return n ? n.split(" ") : [];
}

/**
 * A deliberately small suffix stemmer. It is not linguistically correct; it only
 * has to map a word and its common inflections to the same key, the same way
 * every time (payments/payment, shipped/ship, invoices/invoice/invoicing).
 */
export function stem(word: string): string {
  let w = word;
  if (w.length <= 3 || /[0-9+#]/.test(w)) return w;
  if (w.endsWith("ies") && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (w.endsWith("sses")) w = w.slice(0, -2);
  else if (w.endsWith("s") && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
  if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2);
  if (/([b-df-hj-np-tv-z])\1$/.test(w) && !/(ll|ss|zz)$/.test(w)) w = w.slice(0, -1); // shipp → ship
  if (w.endsWith("e") && w.length > 4) w = w.slice(0, -1);
  return w;
}

/** Meaningful, stemmed terms of a text. */
export function terms(input: string): string[] {
  return words(input)
    .filter((w) => !STOPWORDS.has(w) && w.length > 1)
    .map(stem);
}

/**
 * Query expansion. Keys and values are plain words; both sides are stemmed at load
 * so they line up with indexed terms. Expansions score at half weight.
 */
const SYNONYM_SOURCE: Record<string, string[]> = {
  payment: ["razorpay", "cashfree", "checkout", "billing", "invoice", "gateway", "zoho"],
  pay: ["razorpay", "cashfree", "checkout", "payment"],
  billing: ["invoice", "zoho", "razorpay", "payment"],
  invoice: ["zoho", "billing", "gst"],
  ai: ["llm", "claude", "rag", "mcp", "openrouter", "gemini", "openai", "agent", "prompt"],
  llm: ["ai", "claude", "openrouter", "gemini", "openai", "rag"],
  genai: ["ai", "llm", "rag"],
  ml: ["ai", "llm"],
  agent: ["mcp", "ai", "tool", "workflow"],
  fde: ["client", "customer", "integration", "requirement", "deployment"],
  forward: ["client", "customer", "integration"],
  client: ["customer", "requirement", "user"],
  customer: ["client", "user", "requirement"],
  deploy: ["docker", "aws", "ec2", "vercel", "deployment", "production"],
  devop: ["docker", "aws", "ec2", "deployment", "nginx"],
  cloud: ["aws", "ec2", "vercel", "docker"],
  debug: ["datadog", "log", "incident", "repro", "isolate", "fault"],
  bug: ["debug", "fault", "fail", "datadog", "incident"],
  monitor: ["datadog", "posthog", "clarity", "observability"],
  observability: ["datadog", "posthog", "monitor"],
  backend: ["node", "express", "api", "rest", "server"],
  frontend: ["react", "nextjs", "tailwind", "ui"],
  fullstack: ["react", "node", "nextjs", "express", "api"],
  database: ["mongodb", "postgresql", "redis", "supabase", "mysql"],
  db: ["mongodb", "postgresql", "redis", "database"],
  sql: ["postgresql", "mysql"],
  queue: ["bullmq", "redis", "worker"],
  automation: ["n8n", "zoho", "workflow"],
  workflow: ["n8n", "automation", "zoho"],
  mobile: ["react", "native", "expo"],
  scale: ["queue", "worker", "microservice"],
  microservice: ["gateway", "service", "docker"],
  impact: ["outcome", "processed", "reduced", "cut"],
  result: ["outcome", "impact"],
  intern: ["internship"],
  internship: ["intern"],
  dsa: ["leetcode", "algorithm", "contest"],
  algorithm: ["leetcode", "contest"],
};

export const SYNONYMS: ReadonlyMap<string, string[]> = new Map(
  Object.entries(SYNONYM_SOURCE).map(([k, v]) => [stem(k), [...new Set(v.map(stem))]]),
);

export type WeightedTerm = { term: string; weight: number; expanded: boolean };

/** Query terms plus their synonyms (half weight), de-duplicated, originals winning. */
export function expand(base: readonly string[]): WeightedTerm[] {
  const out = new Map<string, WeightedTerm>();
  for (const t of base) out.set(t, { term: t, weight: 1, expanded: false });
  for (const t of base) {
    for (const s of SYNONYMS.get(t) ?? []) {
      if (!out.has(s)) out.set(s, { term: s, weight: 0.5, expanded: true });
    }
  }
  return [...out.values()];
}

/** Sentences of a text, keeping figures like "INR 10L+" and "6–8 hours" intact. */
export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9₹"(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}
