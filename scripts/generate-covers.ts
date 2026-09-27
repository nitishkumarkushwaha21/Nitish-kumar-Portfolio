/**
 * `npx tsx scripts/generate-covers.ts` — renders a cover image for every project
 * from its own architecture config (the same layout engine as <SystemDiagram>).
 * Skips projects whose cover file already exists, so real screenshots are never
 * overwritten; pass --force to regenerate.
 *
 * Covers are text-free on purpose: no font dependency, and they read at card size.
 */
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { projects } from "../src/content/projects";
import { layoutDiagram } from "../src/lib/diagram";

const W = 1600;
const H = 1000;
const force = process.argv.includes("--force");
const ACCENT = "#f08a3c"; // ≈ oklch(0.74 0.16 52), the default --accent

function coverSvg(project: (typeof projects)[number]): string {
  const layout = layoutDiagram(project.caseStudy.architecture);
  const scale = Math.min((W * 0.84) / layout.width, (H * 0.74) / layout.height);
  const ox = (W - layout.width * scale) / 2;
  const oy = (H - layout.height * scale) / 2 + 20;

  const grid = Array.from({ length: Math.ceil(W / 40) }, (_, i) => `<path d="M${i * 40} 0V${H}" />`).join("") +
    Array.from({ length: Math.ceil(H / 40) }, (_, i) => `<path d="M0 ${i * 40}H${W}" />`).join("");

  const groups = layout.groups
    .map(
      (g) =>
        `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="${g.kind === "cloud" ? 20 : 14}" fill="${g.kind === "cloud" ? "#15151a" : "none"}" stroke="#34343c" ${g.kind !== "cloud" ? 'stroke-dasharray="5 5"' : ""}/>` +
        `<rect x="${g.x + 14}" y="${g.y + 10}" width="${Math.min(160, g.label.length * 6)}" height="6" rx="3" fill="#2c2c33"/>`,
    )
    .join("");
  const edges = layout.edges
    .map((e) => `<path d="${e.d}" fill="none" stroke="#3a3a43" stroke-width="1.5" ${e.dashed ? 'stroke-dasharray="4 4"' : ""}/>`)
    .join("");
  const nodes = layout.nodes
    .map((n, i) => {
      const hot = project.caseStudy.architecture.request.includes(n.id);
      return (
        `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="#1b1b21" stroke="${hot ? ACCENT : "#34343c"}" stroke-opacity="${hot ? 0.9 : 1}" stroke-width="1.5"/>` +
        `<rect x="${n.x + 14}" y="${n.cy - 10}" width="${60 + ((i * 37) % 50)}" height="7" rx="3.5" fill="#d9d9e0" fill-opacity="0.85"/>` +
        `<rect x="${n.x + 14}" y="${n.cy + 5}" width="${40 + ((i * 23) % 40)}" height="5" rx="2.5" fill="#6d6d78"/>` +
        `<circle cx="${n.x + n.w - 18}" cy="${n.cy}" r="5" fill="none" stroke="${hot ? ACCENT : "#6d6d78"}" stroke-width="1.5"/>`
      );
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="62%" cy="40%" r="70%">
      <stop offset="0" stop-color="${ACCENT}" stop-opacity="0.16"/>
      <stop offset="0.5" stop-color="${ACCENT}" stop-opacity="0.03"/>
      <stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#0e0e12"/>
  <g stroke="#ffffff" stroke-opacity="0.035">${grid}</g>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g transform="translate(${ox} ${oy}) scale(${scale})">
    ${groups}${edges}
    <path d="${layout.request.d}" fill="none" stroke="${ACCENT}" stroke-width="6" stroke-opacity="0.35" filter="url(#blur)"/>
    <path d="${layout.request.d}" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    ${nodes}
  </g>
</svg>`;
}

for (const project of projects) {
  const out = join(process.cwd(), "public", project.cover.src);
  if (existsSync(out) && !force) {
    console.log(`• ${project.cover.src} exists — skipped`);
    continue;
  }
  mkdirSync(dirname(out), { recursive: true });
  await sharp(Buffer.from(coverSvg(project))).png({ compressionLevel: 9 }).toFile(out);
  console.log(`✓ ${project.cover.src}`);
}
