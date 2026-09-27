/**
 * Opens a case study as an overlay *on top of the current page* by pushing the
 * real URL (/work/<slug>) onto history. Next.js (≥14.1) syncs native pushState
 * into usePathname, so <CaseStudyLayer> sees the new path while the page
 * underneath — and the card the header morphs out of — stays mounted.
 *
 * Back/forward then just move between these entries; a reload renders the
 * statically generated page at the same URL.
 */
export const caseStudyHref = (slug: string) => `/work/${slug}`;

export function openCaseStudy(slug: string, { replace = false } = {}) {
  const url = caseStudyHref(slug);
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

export const closeCaseStudy = () => window.history.back();

/** True for a plain primary click — modified clicks keep native link behaviour (new tab, etc.). */
export const isPlainClick = (e: React.MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
