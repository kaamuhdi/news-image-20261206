// news-image-20261206 entry: copy the front-page image beside this file to
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR when set, for local runs).
// Node 22, standard library only, no network. The image is a fixed asset, so
// both runs write identical bytes.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const here = new URL(".", import.meta.url);
const source = new URL("./entry.png", here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Local sanity report: the gate refuses an image over 1 MiB or over
// 1024x1024 px, so say plainly when this copy would fail it. A clean copy
// prints one line and nothing on stderr.
const bytes = statSync(target).size;
const head = readFileSync(source).subarray(0, 24);
const isPng =
  head.length >= 24 &&
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const width = isPng ? head.readUInt32BE(16) : -1;
const height = isPng ? head.readUInt32BE(20) : -1;
console.log(`copied entry.png -> ${target} (${bytes} bytes, ${width}x${height})`);
if (bytes > 1048576) console.error("gate: entry.png is over the 1 MiB cap");
if (width > 1024 || height > 1024)
  console.error("gate: entry.png is over the 1024x1024 cap");
