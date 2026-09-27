/** layoutIds shared by a project card and its case-study header. */
export const sharedIds = (slug: string) => ({
  cover: `cs-${slug}-cover`,
  title: `cs-${slug}-title`,
  tagline: `cs-${slug}-tagline`,
  tag: (i: number) => `cs-${slug}-tag-${i}`,
});

/** Same `sizes` for card and header so the morph reuses the already-decoded image. */
export const COVER_SIZES = "(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw";
