import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outputDir = mkdtempSync(join(tmpdir(), "portfolio-resumes-"));
const engine = process.env.XELATEX ?? "xelatex";

try {
  for (const role of ["sde", "fde"]) {
    const source = join(root, "scripts", `resume-${role}.tex`);
    const result = spawnSync(
      engine,
      ["-interaction=nonstopmode", "-halt-on-error", "-output-directory", outputDir, source],
      { cwd: root, encoding: "utf8" },
    );

    if (result.error) throw result.error;
    if (result.status !== 0) {
      process.stderr.write(result.stdout ?? "");
      process.stderr.write(result.stderr ?? "");
      throw new Error(`XeLaTeX failed while building the ${role.toUpperCase()} résumé.`);
    }

    const generated = join(outputDir, `resume-${role}.pdf`);
    if (!existsSync(generated)) throw new Error(`XeLaTeX did not produce ${generated}.`);
    copyFileSync(generated, join(root, "public", `nitish-kushwaha-${role}-resume.pdf`));
    console.log(`✓ public/nitish-kushwaha-${role}-resume.pdf`);
  }
} finally {
  rmSync(outputDir, { recursive: true, force: true });
}
