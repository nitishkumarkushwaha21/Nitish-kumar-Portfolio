/** One call from validated content to the index the /ask page ships to the browser. */
import { buildCorpus, type CorpusInput } from "./corpus";
import { buildIndex, type SearchIndex } from "./search-index";

export function buildAskIndex(input: CorpusInput): SearchIndex {
  const { chunks, meta } = buildCorpus(input);
  return buildIndex(chunks, meta);
}
