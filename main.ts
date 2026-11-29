// news-image-20261129 entry program.
// The entry image lives in this repository. This program copies it to the
// output directory as entry.png. It runs offline and writes the same bytes
// on every run.
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname ?? process.cwd();
const outDir = process.argv[2] ?? "/output";

// Prefer entry.png; otherwise fall back to the largest image file committed
// alongside this program (the image may have been uploaded under another
// name from a phone).
function findImage(): string {
  const preferred = join(here, "entry.png");
  if (existsSync(preferred)) return preferred;
  const candidates = readdirSync(here)
    .filter((f) => /\.(png|jpe?g)$/i.test(f))
    .map((f) => join(here, f))
    .sort((a, b) => statSync(b).size - statSync(a).size);
  if (candidates.length === 0) throw new Error("no entry image found in repo");
  return candidates[0];
}

copyFileSync(findImage(), join(outDir, "entry.png"));
console.log("wrote entry.png");
