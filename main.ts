// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// What it does: ships one square PNG picture (robot-coffee-buddy.png,
// 1024x1024, under 1 MiB) of the cutest tiny robot buddy holding a cup of
// coffee, validates it against the bounty gate (signature, IHDR
// dimensions, CRC-32 of every chunk, at most 1 MiB), and writes it to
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

// Gate 2b (added in the revision pass): walk every PNG chunk and verify
// its CRC-32 (type + data, PNG polynomial 0xEDB88320). The gates above
// only check the signature and the dimensions at a fixed offset, so a file
// with a corrupted IDAT payload, a second IHDR, or trailing bytes glued
// after IEND would still pass them. The chunk walk closes that gap: it
// rejects a bad CRC on any chunk, a duplicate IHDR, a missing IDAT or
// IEND, a truncated/overrunning chunk, and any data after IEND.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (const b of buf) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

{
  let offset = 8; // just after the 8-byte signature
  let first = true;
  let seenIdat = false;
  let seenIend = false;
  while (offset < bytes.length) {
    if (offset + 8 > bytes.length) {
      fail("PNG is truncated: incomplete chunk header");
    }
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString("ascii");
    if (offset + 12 + length > bytes.length) {
      fail(`PNG chunk ${type} overruns the end of the file`);
    }
    const storedCrc = bytes.readUInt32BE(offset + 8 + length);
    const computedCrc = crc32(bytes.subarray(offset + 4, offset + 8 + length));
    if (storedCrc !== computedCrc) {
      fail(
        `PNG chunk ${type} has a bad CRC (stored 0x${storedCrc.toString(16).padStart(8, "0")}, ` +
          `computed 0x${computedCrc.toString(16).padStart(8, "0")}) — file is corrupted`,
      );
    }
    if (first) {
      if (type !== "IHDR" || length !== 13) {
        fail(`first PNG chunk must be a 13-byte IHDR, got ${type} (${length} bytes)`);
      }
      first = false;
    } else if (type === "IHDR") {
      fail("PNG has a second IHDR chunk");
    }
    if (type === "IDAT") seenIdat = true;
    if (type === "IEND") {
      if (length !== 0) fail("IEND chunk must be empty");
      if (offset + 12 + length !== bytes.length) {
        fail("PNG has trailing data after the IEND chunk");
      }
      seenIend = true;
    }
    offset += 12 + length;
  }
  if (!seenIdat) fail("PNG has no IDAT chunk (no image data)");
  if (!seenIend) fail("PNG is missing its IEND chunk");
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
