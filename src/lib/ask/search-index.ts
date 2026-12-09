/**
 * A BM25 index over the corpus chunks. Built once on the server when /ask renders,
 * then handed to the browser as a plain JSON prop. Queries run client-side.
 */
import type { Chunk, CorpusMeta } from "./corpus";
import { terms, type WeightedTerm } from "./text";

/** Standard BM25 constants. */
const K1 = 1.2;
const B = 0.75;
/** Title and tag terms count double: they say what a chunk is about. */
const FIELD_BOOST = 2;

export type SearchIndex = {
  chunks: Chunk[];
  /** Document frequency per term. */
  df: Record<string, number>;
  /** Weighted term frequency per chunk. */
  tf: Record<string, number>[];
  len: number[];
  avgLen: number;
  meta: CorpusMeta;
};

export type Hit = {
  index: number;
  chunk: Chunk;
  score: number;
  /** Query terms that matched this chunk, original (not expanded) ones first. */
  matched: string[];
};

export function buildIndex(chunks: Chunk[], meta: CorpusMeta): SearchIndex {
  const df: Record<string, number> = {};
  const tf: Record<string, number>[] = [];
  const len: number[] = [];
  for (const c of chunks) {
    const freq: Record<string, number> = {};
    const add = (ts: string[], w: number) => {
      for (const t of ts) freq[t] = (freq[t] ?? 0) + w;
    };
    add(terms(c.title), FIELD_BOOST);
    add(terms(c.tags.join(" ")), FIELD_BOOST);
    add(terms(c.text), 1);
    tf.push(freq);
    len.push(Object.values(freq).reduce((a, b) => a + b, 0));
    for (const t of Object.keys(freq)) df[t] = (df[t] ?? 0) + 1;
  }
  const avgLen = len.reduce((a, b) => a + b, 0) / Math.max(1, len.length);
  return { chunks, df, tf, len, avgLen, meta };
}

export function idf(index: SearchIndex, term: string): number {
  const n = index.chunks.length;
  const d = index.df[term] ?? 0;
  return Math.log(1 + (n - d + 0.5) / (d + 0.5));
}

/**
 * Score every chunk against the query. `boost(chunk)` multiplies a chunk's score,
 * which is how intents and follow-up context steer retrieval.
 */
export function search(
  index: SearchIndex,
  query: readonly WeightedTerm[],
  boost: (chunk: Chunk) => number = () => 1,
): Hit[] {
  const hits: Hit[] = [];
  const weights = query.map((q) => ({ ...q, idf: idf(index, q.term) }));
  index.chunks.forEach((chunk, i) => {
    const freq = index.tf[i] ?? {};
    const norm = K1 * (1 - B + (B * (index.len[i] ?? 0)) / index.avgLen);
    let score = 0;
    const matched: string[] = [];
    for (const q of weights) {
      const f = freq[q.term];
      if (!f) continue;
      score += q.weight * q.idf * ((f * (K1 + 1)) / (f + norm));
      if (!q.expanded) matched.unshift(q.term);
      else matched.push(q.term);
    }
    if (score > 0) hits.push({ index: i, chunk, score: score * boost(chunk), matched });
  });
  return hits.sort((a, b) => b.score - a.score);
}
