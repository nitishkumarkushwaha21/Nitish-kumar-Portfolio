/**
 * The /ask agent: question in, sourced answer out. No model, no network.
 *
 *   parse → intent → search (BM25 over every source) → rank (threshold) → compose
 *
 * Answers are assembled from sentences that are on record; nothing is generated.
 * When the best match is too weak, the agent says the answer isn't on record and
 * points to the contact page. `trace` records each step with its real timing so
 * the UI can replay it as the node workflow.
 */
import { SOURCES, type Chunk, type EntityEntry, type SkillEntry, type Source, skillKey } from "./corpus";
import { idf, search, type Hit, type SearchIndex } from "./search-index";
import { expand, normalize, sentences, stem, SYNONYMS, terms, words, type WeightedTerm } from "./text";

export const MAX_QUESTION_LENGTH = 300;
/** Minimum BM25 score of the best chunk for a search answer. Tuned with `npm run ask:check`. */
export const THRESHOLD = 3;

export type Intent =
  | "help"
  | "off-record"
  | "resume"
  | "contact"
  | "availability"
  | "education"
  | "why-fde"
  | "strengths"
  | "customer"
  | "working-style"
  | "ai"
  | "entity"
  | "skill-check"
  | "search";

export type SourceRef = { label: string; href: string; source: Source };

export type StepId = "parse" | "intent" | "search" | "fanout" | "rank" | "answer";
export type TraceStep = {
  id: StepId;
  label: string;
  /** Measured duration of the step in milliseconds. */
  ms: number;
  /** For `fanout`: how many of the top hits came from each source. */
  hits?: Partial<Record<Source, number>>;
  tone?: "ok" | "warn";
};

export type AskContext = { entity?: string };

export type AskResult = {
  status: "answered" | "not-on-record";
  intent: Intent;
  lead: string;
  bullets: string[];
  sources: SourceRef[];
  suggestions: string[];
  trace: TraceStep[];
  /** What the answer was about, so "it" in the next question can refer to it. */
  entity?: string;
  /** Chunks the answer was built from, best first. */
  chunkIds: string[];
  /** Set when the lines are quoted from first-person site copy, e.g. "From the AlgoNote case study". */
  quoted?: string;
  topScore: number;
};

/* ---------------------------------------------------------------- intent rules */

const OFF_RECORD =
  /\b(salary|salaries|ctc|compensation|lpa|stipend|expected pay|pay expectations?|age|how old|born|birthday|married|marital|wife|girlfriend|boyfriend|religion|religious|caste|politics|political|vote|visa|sponsor|sponsorship|favou?rite|hobby|hobbies|weight|height|phone|whatsapp|mobile number|phone number)\b/;
const GREETING =
  /^(hi|hello|hey|hiya|yo|namaste|good (morning|afternoon|evening))( there)?$|^(who are you|what are you|what can you (do|answer)|help|what can i ask)$/;
const RESUME = /\b(resume|resumes|cv)\b/;
const CONTACT = /\b(contact|reach( out)?|email|e mail|get in touch|linkedin|hire him|connect with)\b/;
const AVAILABILITY =
  /\b(available|availability|relocat\w*|notice period|start date|joining|open to work|remote|onsite|on site|location|located|where (does|is) he (live|based|located)|based in|where is he)\b/;
const EDUCATION = /\b(education|degree|college|university|iiit|studied|study|graduat\w*|btech|b tech|cgpa|gpa|school)\b/;
const WHY_FDE = /\b(fde|forward deployed|why (should|would) (we|i|you) hire|good fit|right fit|fit for)\b/;
const STRENGTHS =
  /\b(best problem|hardest|toughest|tricky|trickiest|proud\w*|strengths?|strongest|biggest (win|challenge)|bugs?|incidents?|debug\w*|challeng\w*)\b/;
const CUSTOMER = /\b(customers?|clients?|stakeholders?|non technical|requirements?)\b/;
const WORKING_STYLE = /\b(work(ing)? style|how (does|do) he work|approach to work|collaborat\w*|teamwork|how he works)\b/;
const AI = /\b(ai|llm|llms|genai|gpt|claude|rag|agents?|agentic|mcp|machine learning|ml|anthropic)\b/;
const SKILL_CHECK =
  /\b(know|knows|familiar|proficien\w*|comfortable|good at|skilled|expert|experience (with|in)|experienced (with|in)|worked with|work with|used|use|uses|using|written|write|code in|coded in)\b/;
const PRONOUN = /\b(it|its|that|this|there|they|them|the project|that project|this project|that role|the role)\b/;

const ASPECTS = [
  ["tradeoff", /\b(trade ?offs?|downsides?|costs?|limitations?|weakness\w*|risks?|gave up)\b/],
  ["outcome", /\b(how (much|many)|volume|scale|processed|outcomes?|results?|impact|metrics?|numbers?|users|success\w*|happened|ship\w*|launch\w*)\b/],
  ["stack", /\b(stack|tech|technolog\w*|tools?|languages?|frameworks?|built with|built on|use|used|using)\b/],
  ["problem", /\b(problem|why|challeng\w*|constraints?|goal|purpose)\b/],
  ["decision", /\b(how|architecture|design\w*|decisions?|approach)\b/],
] as const;
type Aspect = (typeof ASPECTS)[number][0] | "overview";

/** Short names people type for skills in the catalog. Keys and values are skill keys. */
const SKILL_ALIASES: Record<string, string> = {
  node: "nodejs",
  postgres: "postgresql",
  psql: "postgresql",
  mongo: "mongodb",
  js: "javascript",
  ts: "typescript",
  tailwind: "tailwindcss",
  rest: "restapis",
  restapi: "restapis",
  claude: "claudeapi",
  anthropic: "claudeapi",
  socket: "socketio",
  websocket: "socketio",
  websockets: "socketio",
  webhook: "webhooks",
  aws: "awsec2",
  ec2: "awsec2",
  rn: "reactnative",
  cpp: "c++",
  embedding: "embeddings",
  vector: "vectorsearch",
  vectordb: "vectorsearch",
  zoho: "zohobooks",
  bull: "bullmq",
  express: "express",
  expressjs: "express",
  reactjs: "react",
  nextjs: "nextjs",
  next: "nextjs",
};
/** Skill-check words that are not the technology being asked about. */
const SKILL_WORDS = new Set(
  "know knows familiar proficient proficiency comfortable good skilled expert experience experienced worked work use used uses using written write code coded build built program programming language framework tool tech technology skill skills level".split(
    " ",
  ),
);

const NOT_ON_RECORD_SUGGESTIONS = ["Has he built payment systems?", "Why does he fit an FDE role?", "Does he know Docker?"];
const HELP_SUGGESTIONS = ["What AI has he shipped?", "What's the toughest bug he fixed?", "Is he open to relocation?"];

/* ---------------------------------------------------------------- helpers */

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

const has = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `);

const stemmed = (text: string) => words(text).map(stem).join(" ");

function sourceOfHref(href: string): Source {
  if (href.startsWith("/work") || href.startsWith("/tools") || href.startsWith("/#work") || href.startsWith("/#metrics") || /^https?:/.test(href))
    return "projects";
  if (href.startsWith("/#experience")) return "experience";
  if (href.startsWith("/#skills")) return "skills";
  return "profile";
}

/** "Built X" → "built X", but leave names like "LeetCode" or "MongoDB" alone. */
function lcFirst(s: string) {
  return /^[A-Z][a-z]+\b/.test(s) && !/^[A-Z][a-z]*[A-Z]/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s;
}

/** "Title: sentence", unless the sentence already starts with the title. */
function labelled(title: string, sentence: string) {
  return sentence.startsWith(title) ? sentence : `${title}: ${sentence}`;
}

function list(items: readonly string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The sentence of a chunk that covers the most query weight; the first one on a tie. */
function bestSentence(index: SearchIndex, chunk: Chunk, query: readonly WeightedTerm[]) {
  const all = sentences(chunk.text);
  let best = all[0] ?? chunk.text;
  let bestScore = -1;
  for (const s of all) {
    const ts = new Set(terms(s));
    const score = query.reduce((sum, q) => sum + (ts.has(q.term) ? q.weight * idf(index, q.term) : 0), 0);
    if (score > bestScore) {
      best = s;
      bestScore = score;
    }
  }
  return best;
}

function refsOf(chunk: Chunk): SourceRef[] {
  if (chunk.links?.length) return chunk.links.map((l) => ({ ...l, source: l.href.startsWith("mailto:") ? "profile" : chunk.kind === "story" ? sourceOfHref(l.href) : chunk.source }));
  const label = chunk.kind === "case" || chunk.kind === "highlight" ? (chunk.title.split(" · ")[0] ?? chunk.title) : chunk.title;
  return [{ label, href: chunk.href, source: chunk.source }];
}

function dedupeRefs(refs: SourceRef[], max = 5) {
  const seen = new Set<string>();
  return refs.filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true))).slice(0, max);
}

/** Named projects or roles in the question, longest key first so "ai chat" beats nothing. */
function findEntity(index: SearchIndex, q: string): EntityEntry | undefined {
  const qs = stemmed(q);
  let found: { e: EntityEntry; len: number } | undefined;
  for (const e of index.meta.entities)
    for (const key of e.keys) {
      if ((has(q, key) || has(qs, stemmed(key))) && key.length > (found?.len ?? 0)) found = { e, len: key.length };
    }
  return found?.e;
}

/** Skills in the catalog named in the question; "react native" wins over "react". */
function findSkills(index: SearchIndex, q: string): SkillEntry[] {
  const ws = q.split(" ");
  const grams = new Set<string>();
  for (let n = 1; n <= 3; n++) for (let i = 0; i + n <= ws.length; i++) grams.add(ws.slice(i, i + n).join(""));
  const byKey = new Map(index.meta.skills.map((s) => [s.key, s]));
  const matched = new Map<string, SkillEntry>();
  for (const g of grams) {
    const s = byKey.get(g) ?? byKey.get(SKILL_ALIASES[g] ?? "");
    if (s) matched.set(s.key, s);
  }
  const keys = [...matched.keys()];
  return [...matched.values()].filter((s) => !keys.some((k) => k !== s.key && k.length > s.key.length && (k.startsWith(s.key) || k.endsWith(s.key))));
}

const LEVEL: Record<number, (name: string) => string> = {
  5: (n) => `has shipped with ${n} many times`,
  4: (n) => `has shipped with ${n}`,
  3: (n) => `has used ${n} in production or in a project`,
  2: (n) => `has some exposure to ${n}`,
  1: (n) => `is familiar with ${n}`,
};

/* ---------------------------------------------------------------- the agent */

export function answer(question: string, index: SearchIndex, context: AskContext = {}): AskResult {
  const trace: TraceStep[] = [];
  const firstName = index.meta.firstName;

  /* parse */
  let t = now();
  const raw = question.slice(0, MAX_QUESTION_LENGTH);
  const q = normalize(raw);
  const base = [...new Set(terms(raw))];
  /* A word that isn't in the corpus is replaced by its synonyms at full weight ("internships" → "intern"). */
  const query = expand(base).map((w) =>
    w.expanded && base.some((o) => !index.df[o] && SYNONYMS.get(o)?.includes(w.term)) ? { ...w, weight: 1 } : w,
  );
  const synonyms = query.filter((w) => w.expanded).length;
  trace.push({ id: "parse", label: `parse · ${base.length} term${base.length === 1 ? "" : "s"}${synonyms ? ` · +${synonyms} synonyms` : ""}`, ms: now() - t });

  /* intent */
  t = now();
  let intent: Intent = "search";
  let entity: EntityEntry | undefined;
  let skills: SkillEntry[] = [];
  let unknownTerm: string | undefined;
  const explicit = findEntity(index, q);
  const unknownWord = () =>
    words(raw).find((w) => {
      const s = stem(w);
      return w.length > 1 && !SKILL_WORDS.has(w) && base.includes(s) && !index.df[s];
    });
  /** Nothing in the question, synonyms included, exists in the corpus (skill words aside). */
  const nothingKnown = () => !query.some((w) => index.df[w.term] && !SKILL_WORDS.has(w.term));
  const isFollowUp = () =>
    !!context.entity && (PRONOUN.test(q) || (base.length <= 3 && ASPECTS.some(([, re]) => re.test(q))));

  if (!q || base.length === 0 || GREETING.test(q)) intent = "help";
  else if (OFF_RECORD.test(q)) intent = "off-record";
  else if (RESUME.test(q)) intent = "resume";
  else if (explicit) {
    intent = "entity";
    entity = explicit;
  } else if (CONTACT.test(q)) intent = "contact";
  else if (AVAILABILITY.test(q)) intent = "availability";
  else if (EDUCATION.test(q)) {
    intent = "education";
    entity = index.meta.entities.find((e) => index.chunks.some((c) => c.id === `role:${e.id}` && c.tags.includes("education")));
  } else if (WHY_FDE.test(q)) intent = "why-fde";
  else if ((skills = findSkills(index, q)).length && (SKILL_CHECK.test(q) || base.length <= 2)) intent = "skill-check";
  else if (SKILL_CHECK.test(q) && nothingKnown() && (unknownTerm = unknownWord())) intent = "skill-check";
  else if (isFollowUp() && (entity = index.meta.entities.find((e) => e.id === context.entity))) intent = "entity";
  else if (STRENGTHS.test(q)) intent = "strengths";
  else if (CUSTOMER.test(q)) intent = "customer";
  else if (WORKING_STYLE.test(q)) intent = "working-style";
  else if (AI.test(q)) intent = "ai";
  trace.push({
    id: "intent",
    label: `intent · ${intent}${entity ? ` → ${entity.label}` : ""}${skills.length ? ` → ${skills.map((s) => s.name).join(", ")}` : ""}`,
    ms: now() - t,
  });

  /* search: always runs, so the trace shows real retrieval numbers */
  t = now();
  const storyIntent = ["why-fde", "strengths", "customer", "working-style", "ai"].includes(intent) ? intent : undefined;
  const hits = search(index, query, (c) => {
    let b = 1;
    if (c.kind === "fact" && !["contact", "availability", "resume"].includes(intent)) b *= 0.6;
    if (entity && c.entity === entity.id) b *= 2;
    if (storyIntent && c.intents?.includes(storyIntent)) b *= 3;
    return b;
  });
  const top = hits.slice(0, 10);
  trace.push({ id: "search", label: `bm25 · ${index.chunks.length} chunks · ${hits.length} hits`, ms: now() - t });

  /* compose */
  t = now();
  const composed = compose({ index, intent, entity, skills, unknownTerm, hits, query, raw, q, firstName });
  const composeMs = now() - t;

  const notOnRecord = composed.status === "not-on-record";
  t = now();
  const fan: Partial<Record<Source, number>> = {};
  if (!notOnRecord) {
    for (const h of top) fan[h.chunk.source] = (fan[h.chunk.source] ?? 0) + 1;
    for (const id of composed.chunkIds) {
      const c = index.chunks.find((x) => x.id === id);
      if (c && !fan[c.source]) fan[c.source] = 1;
    }
  }
  const sourcesHit = SOURCES.filter((s) => fan[s]);
  trace.push({
    id: "fanout",
    label: notOnRecord ? "no source above threshold · falling back to contact" : sourcesHit.map((s) => `${s} ${fan[s]}`).join(" · "),
    ms: now() - t,
    hits: notOnRecord ? { profile: 0 } : fan,
    tone: notOnRecord ? "warn" : "ok",
  });
  t = now();
  const topScore = hits[0]?.score ?? 0;
  trace.push({
    id: "rank",
    label: notOnRecord ? `rank · best ${topScore.toFixed(2)} · not on record` : `rank · best ${topScore.toFixed(2)} · threshold ${THRESHOLD}`,
    ms: now() - t,
    tone: notOnRecord ? "warn" : "ok",
  });
  const lines = composed.bullets.length + 1;
  const sourceCount = composed.sources.length;
  trace.push({
    id: "answer",
    label: notOnRecord
      ? "answer · not on record"
      : `answer · ${lines} line${lines === 1 ? "" : "s"} · ${sourceCount} source${sourceCount === 1 ? "" : "s"}`,
    ms: composeMs,
    tone: notOnRecord ? "warn" : "ok",
  });

  return {
    ...composed,
    intent,
    trace,
    topScore,
    entity: composed.entity ?? (notOnRecord ? undefined : hits[0]?.chunk.entity),
  };
}

type ComposeInput = {
  index: SearchIndex;
  intent: Intent;
  entity?: EntityEntry;
  skills: SkillEntry[];
  unknownTerm?: string;
  hits: Hit[];
  query: WeightedTerm[];
  raw: string;
  q: string;
  firstName: string;
};
type Composed = Pick<AskResult, "status" | "lead" | "bullets" | "sources" | "suggestions" | "chunkIds" | "quoted"> & { entity?: string };

function compose(input: ComposeInput): Composed {
  const { index, intent, entity, skills, unknownTerm, hits, query, q, firstName } = input;
  const byId = (id: string) => index.chunks.find((c) => c.id === id);
  const contactRef: SourceRef = { label: "Contact", href: "/contact", source: "profile" };
  const notOnRecord = (lead: string): Composed => ({
    status: "not-on-record",
    lead,
    bullets: [],
    sources: [contactRef],
    suggestions: NOT_ON_RECORD_SUGGESTIONS,
    chunkIds: [],
  });
  const fromFact = (id: string): Composed => {
    const c = byId(id);
    if (!c) return notOnRecord("That isn't on record here.");
    const [lead = c.text, ...rest] = sentences(c.text);
    return { status: "answered", lead, bullets: rest.slice(0, 3), sources: dedupeRefs(refsOf(c)), suggestions: [], chunkIds: [c.id] };
  };

  switch (intent) {
    case "help":
      return {
        status: "answered",
        lead: `I answer questions about ${firstName}'s work, using only what's on this site. Ask about a project, a skill, his experience, or why he fits a role.`,
        bullets: [],
        sources: [],
        suggestions: HELP_SUGGESTIONS,
        chunkIds: [],
      };
    case "off-record":
      return notOnRecord(`That isn't on record here. This agent only answers from what's published on the site, and ${firstName} hasn't published that. You can ask him directly.`);
    case "resume":
      return fromFact("fact:resume");
    case "contact":
      return fromFact("fact:contact");
    case "availability":
      return fromFact("fact:availability");
    case "skill-check":
      return skillAnswer(index, skills, unknownTerm, notOnRecord);
    case "entity":
    case "education":
      if (entity) return entityAnswer(index, entity, q, query, hits);
      break;
    case "why-fde":
    case "strengths":
    case "customer":
    case "working-style":
    case "ai": {
      const story = hits.find((h) => h.chunk.kind === "story" && h.chunk.intents?.includes(intent))?.chunk ?? index.chunks.find((c) => c.kind === "story" && c.intents?.includes(intent));
      if (story) {
        const [lead = story.text, ...rest] = story.parts ?? sentences(story.text);
        return { status: "answered", lead, bullets: rest.slice(0, 3), sources: dedupeRefs(refsOf(story)), suggestions: [], chunkIds: [story.id] };
      }
      break;
    }
  }

  /* plain retrieval */
  const best = hits[0];
  const originals = query.filter((w) => !w.expanded);
  if (!best || best.score < THRESHOLD) {
    const missing = originals.filter((w) => !index.df[w.term]).sort((a, b) => b.term.length - a.term.length)[0];
    const word = missing ? input.raw.split(/\s+/).find((w) => stem(normalize(w)) === missing.term) : undefined;
    return notOnRecord(
      word
        ? `Nothing on record answers that. "${normalize(word)}" doesn't appear anywhere on this site.`
        : "Nothing on record answers that well enough. Rather than guess, here's how to ask him directly.",
    );
  }

  const picked: Hit[] = [];
  const perEntity = new Map<string, number>();
  for (const h of hits) {
    if (picked.length === 4) break;
    if (h.score < best.score * 0.35) break;
    const key = h.chunk.entity ?? h.chunk.id;
    if ((perEntity.get(key) ?? 0) >= 2) continue;
    perEntity.set(key, (perEntity.get(key) ?? 0) + 1);
    picked.push(h);
  }
  const [first, ...rest] = picked;
  const leadSentence = bestSentence(index, first!.chunk, query);
  const head = first!.chunk.title.split(" · ")[0]!;
  const lead =
    first!.chunk.kind === "highlight" && first!.chunk.tags.includes("work")
      ? `At ${head}, ${lcFirst(leadSentence)}`
      : ["highlight", "case", "skill", "metric"].includes(first!.chunk.kind)
        ? labelled(head, leadSentence)
        : leadSentence;
  const bullets = rest.map((h) => labelled(h.chunk.title.split(" · ")[0]!, bestSentence(index, h.chunk, query)));
  return {
    status: "answered",
    lead,
    bullets: [...new Set(bullets)].filter((b) => !b.endsWith(leadSentence)),
    sources: dedupeRefs(picked.flatMap((h) => refsOf(h.chunk)).filter((r) => !r.href.startsWith("http"))),
    suggestions: [],
    chunkIds: picked.map((h) => h.chunk.id),
    entity: first!.chunk.entity,
  };
}

function skillAnswer(
  index: SearchIndex,
  skills: SkillEntry[],
  unknownTerm: string | undefined,
  notOnRecord: (lead: string) => Composed,
): Composed {
  if (!skills.length)
    return notOnRecord(
      `${unknownTerm ? `"${unknownTerm}"` : "That"} isn't on record. It isn't in his skills or in any project's stack on this site, so this agent won't claim it.`,
    );
  const [main, ...others] = skills;
  const phrase = (s: SkillEntry) =>
    s.level ? (LEVEL[s.level] ?? LEVEL[3]!)(s.name) : `has ${s.name} in the stack of ${s.usedIn[0]?.label ?? "a project"}`;
  const rated = (s: SkillEntry) =>
    s.level && s.group ? [`Rated ${s.level} of 5 under “${s.group}” in his skills${s.note ? ` (${s.note})` : ""}.`] : [];
  const lead = `Yes. ${index.meta.firstName} ${phrase(main!)}.`;
  const bullets = [
    ...rated(main!),
    ...others.map((s) => `Also: he ${phrase(s)}.`),
    ...(main!.usedIn.length ? [`${main!.name} is used in ${list(main!.usedIn.slice(0, 4).map((u) => u.label))}.`] : []),
  ].slice(0, 3);
  const refs: SourceRef[] = [
    ...skills.flatMap((s) => s.usedIn.slice(0, 3).map((u) => ({ ...u, source: sourceOfHref(u.href) }))),
    { label: "Skills", href: "/#skills", source: "skills" },
  ];
  const chunkIds = [
    ...new Set([
      ...skills.flatMap((s) => (s.groupId ? [`skill:${s.groupId}`] : [])),
      ...skills.flatMap((s) => s.usedIn.filter((u) => u.href.startsWith("/work/")).map((u) => `project:${u.href.slice(6)}`)),
    ]),
  ];
  return { status: "answered", lead, bullets, sources: dedupeRefs(refs), suggestions: [], chunkIds };
}

function entityAnswer(index: SearchIndex, entity: EntityEntry, q: string, query: WeightedTerm[], hits: Hit[]): Composed {
  const byId = (id: string) => index.chunks.find((c) => c.id === id);
  const aspect: Aspect = ASPECTS.find(([, re]) => re.test(q))?.[0] ?? "overview";

  if (entity.kind === "experience") {
    const role = byId(`role:${entity.id}`);
    const ranked = hits.filter((h) => h.chunk.entity === entity.id && h.chunk.kind === "highlight").map((h) => h.chunk);
    const all = index.chunks.filter((c) => c.entity === entity.id && c.kind === "highlight");
    const highlights = [...ranked, ...all.filter((c) => !ranked.includes(c))].slice(0, 3);
    const lead =
      aspect === "stack" && role?.stack?.length
        ? `As ${entity.label.replace(" · ", " at ")}, he worked with ${list(role.stack)}.`
        : (sentences(role?.text ?? "").slice(0, 2).join(" ") || entity.label);
    return {
      status: "answered",
      lead,
      bullets: highlights.map((c) => c.text),
      sources: [{ label: entity.label, href: entity.href, source: "experience" }],
      suggestions: [],
      chunkIds: [`role:${entity.id}`, ...highlights.map((c) => c.id)],
      entity: entity.id,
    };
  }

  const project = byId(`project:${entity.id}`);
  if (!project) return { status: "not-on-record", lead: "That isn't on record here.", bullets: [], sources: [], suggestions: [], chunkIds: [] };
  const refs = dedupeRefs(refsOf(project));
  const follow = [
    ["stack", "What stack did it use?"],
    ["tradeoff", "What was the tradeoff?"],
    ["outcome", "What was the outcome?"],
    ["decision", "How was it built?"],
  ]
    .filter(([a]) => a !== aspect)
    .map(([, s]) => s!)
    .slice(0, 3);
  const base = { status: "answered" as const, sources: refs, suggestions: follow, entity: entity.id };

  if (aspect === "stack")
    return {
      ...base,
      lead: `${project.title} was built with ${list(project.stack ?? [])}.`,
      bullets: sentences(byId(`case:${entity.id}:decision`)?.text ?? "").slice(0, 2),
      quoted: `Stack from the project card; the lines below quote the ${project.title} case study`,
      chunkIds: [project.id, `case:${entity.id}:decision`],
    };
  if (aspect !== "overview") {
    const c = byId(`case:${entity.id}:${aspect}`);
    if (c) {
      const [lead = c.text, ...rest] = sentences(c.text);
      const heading = c.title.split(" · ")[1];
      return {
        ...base,
        quoted: `From the ${project.title} case study`,
        lead: aspect === "decision" || aspect === "tradeoff" ? `${heading}. ${lead}` : lead,
        bullets: rest.slice(0, 3),
        chunkIds: [c.id, project.id],
      };
    }
  }
  const [lead = project.title, summary] = sentences(project.text);
  const decision = byId(`case:${entity.id}:decision`);
  const outcome = byId(`case:${entity.id}:outcome`);
  return {
    ...base,
    lead,
    bullets: [
      ...(summary ? [summary] : []),
      // The title alone: it states the decision. The body's first sentence is often setup ("the integration was done…"),
      // which reads as a non sequitur out of context. "What was the key decision?" returns the full story.
      ...(decision?.title.includes(" · ") ? [`Key decision: ${decision.title.split(" · ")[1]}.`] : []),
      ...(outcome ? [`Outcome: ${sentences(outcome.text)[0] ?? ""}`] : []),
    ],
    chunkIds: [project.id, ...(decision ? [decision.id] : []), ...(outcome ? [outcome.id] : [])],
  };
}

/** Exposed for the eval script and tests. */
export { skillKey };
