// news-image-20261129 entry program.
// The entry image lives in this repository. This program copies it to the
// output directory as entry.png. It runs offline and writes the same bytes
// on every run.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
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

const src = findImage();
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);

// Sanity check the copy: the bounty accepts a PNG or a JPEG (by first
// bytes) of at most 1 MiB, so fail loudly here rather than at judging.
const head = readFileSync(dest).subarray(0, 3);
const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
const size = statSync(dest).size;
if (!isPng && !isJpeg) throw new Error("entry image is neither PNG nor JPEG");
if (size > 1024 * 1024) throw new Error(`entry image too large: ${size} bytes`);
console.log(`wrote entry.png (${size} bytes, ${isPng ? "PNG" : "JPEG"})`);
