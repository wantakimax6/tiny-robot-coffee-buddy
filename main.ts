// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// What it does: ships one square PNG picture (robot-coffee-buddy.png,
// 1024x1024, under 1 MiB) of the cutest tiny robot buddy holding a cup of
// coffee, validates it against the bounty gate, and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (default /output/entry.png).
//
// The picture itself is a finished illustration generated in this build
// session: a small round cream-and-copper robot with big warm amber eyes,
// a happy smile, rosy cheeks and a glowing antenna bulb, holding a steaming
// coffee cup with both hands, coffee beans at its feet, on a warm peach
// background with soft bokeh — clean cozy indie-game icon art.
//
// Run: node main.ts  (Node 22.18+ runs TypeScript directly)

import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB gate
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "robot-coffee-buddy.png");

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

// Read the picture shipped in this repository (never from the network,
// never from outside the repo).
let bytes;
try {
  bytes = readFileSync(sourcePath);
} catch {
  fail(`could not read shipped picture at ${sourcePath}`);
}

// Gate 1: whole PNG — check the 8-byte PNG signature.
if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  fail("robot-coffee-buddy.png is not a valid PNG file (bad signature)");
}

// Gate 2: dimensions — width and height live in the IHDR chunk
// (bytes 16-19 width, 20-23 height, big-endian).
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`picture is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}

// Gate 3: size — at most 1 MiB.
if (bytes.length > MAX_BYTES) {
  fail(`picture is ${bytes.length} bytes, over the 1 MiB limit (${MAX_BYTES})`);
}

// Write the validated picture to the grader's output directory.
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const outPath = join(outDir, "entry.png");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, bytes);

// Re-read what we wrote and confirm it is the same valid picture.
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  fail("verification failed: written entry.png differs from the source picture");
}
const writtenStat = statSync(outPath);
console.log(`OK: wrote ${outPath}`);
console.log(`    PNG ${width}x${height}, ${writtenStat.size} bytes (limit ${MAX_BYTES})`);
console.log("    Subject: tiny cream-and-copper robot buddy holding a steaming coffee cup.");
