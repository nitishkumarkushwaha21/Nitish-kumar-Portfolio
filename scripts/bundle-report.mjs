/**
 * Runs after `next build`: computes gzipped first-load JS for every page route
 * from Next's own build manifests, writes public/build-stats.json (rendered on
 * /stats), and FAILS the build if any route exceeds the budget.
 *
 * First-load = root main files + the root layout's chunks + the page's chunks
 * (polyfills excluded — they're `nomodule`, never loaded by modern browsers).
 * This is deliberately stricter than the "First Load JS" column `next build`
 * prints, which leaves out the root layout's client chunks even though every
 * page downloads them.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const BUDGET_KB = 300;
const next = join(process.cwd(), ".next");
const appManifest = JSON.parse(readFileSync(join(next, "app-build-manifest.json"), "utf8"));
const buildManifest = JSON.parse(readFileSync(join(next, "build-manifest.json"), "utf8"));
const { version: nextVersion } = JSON.parse(readFileSync(join(process.cwd(), "node_modules/next/package.json"), "utf8"));

const sizeCache = new Map();
function size(file) {
  if (!sizeCache.has(file)) {
    const buf = readFileSync(join(next, file));
    sizeCache.set(file, { gzip: gzipSync(buf, { level: 9 }).length, raw: buf.length });
  }
  return sizeCache.get(file);
}
const kb = (bytes) => Math.round((bytes / 1000) * 10) / 10;
const js = (files) => files.filter((f) => f.endsWith(".js"));

const shared = new Set(js(buildManifest.rootMainFiles));
const layout = js(appManifest.pages["/layout"] ?? []);

const routes = Object.keys(appManifest.pages)
  .filter((key) => key.endsWith("/page") && !key.startsWith("/_"))
  .map((key) => {
    const files = new Set([...shared, ...layout, ...js(appManifest.pages[key])]);
    const totals = [...files].reduce((acc, f) => ({ gzip: acc.gzip + size(f).gzip, raw: acc.raw + size(f).raw }), { gzip: 0, raw: 0 });
    const route = key.replace(/\/page$/, "") || "/";
    return { route, firstLoadKb: kb(totals.gzip), rawKb: kb(totals.raw), files: files.size };
  })
  .sort((a, b) => b.firstLoadKb - a.firstLoadKb);

const sharedGzip = [...shared].reduce((n, f) => n + size(f).gzip, 0);
const report = {
  generatedAt: new Date().toISOString(),
  nextVersion,
  budgetKb: BUDGET_KB,
  routes,
  shared: { kb: kb(sharedGzip), files: shared.size },
};
writeFileSync(join(process.cwd(), "public", "build-stats.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(`\nFirst-load JS (gzip) · budget ${BUDGET_KB} KB`);
for (const r of routes) {
  const bar = "█".repeat(Math.round((r.firstLoadKb / BUDGET_KB) * 30)).padEnd(30, "·");
  console.log(`  ${r.firstLoadKb > BUDGET_KB ? "✖" : "✓"} ${r.route.padEnd(18)} ${bar} ${r.firstLoadKb.toFixed(1)} KB`);
}

const over = routes.filter((r) => r.firstLoadKb > BUDGET_KB);
if (over.length) {
  console.error(`\n✖ Performance budget exceeded: ${over.map((r) => `${r.route} (${r.firstLoadKb} KB)`).join(", ")}\n`);
  process.exit(1);
}
console.log(`✓ All routes within budget — wrote public/build-stats.json\n`);
