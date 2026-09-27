/**
 * `npm run content:check` — validates src/content without a full build.
 * Runs first in `npm run build` so content errors surface before compilation.
 */
try {
  // Dynamic import: the content module validates on load, so errors land in this catch.
  const { content: c } = await import("../src/content/index");
  console.log(
    `✓ content valid — ${c.projects.length} projects, ${c.experience.length} timeline entries, ` +
      `${c.skills.length} skill groups, ${c.metrics.length} metrics`,
  );
} catch (error) {
  console.error(`\n${(error as Error).message}\n`);
  process.exit(1);
}

export {};
