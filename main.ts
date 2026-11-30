// The One-Liner Room: Funniest Programmer Joke
// Entry: one line of programmer comedy. The published brief caps the line at
// 140 characters, so the program refuses to run if its line is over the cap.
// The grader runs `node /bot/main.ts` with /bot read-only and
// MAKEFUN_OUTPUT_DIR=/output: the line is printed to stdout and written to
// $MAKEFUN_OUTPUT_DIR/entry.txt (exactly the line, nothing else) — entry.txt
// is the file the sealed gate reads (UTF-8, 1-140 chars). one-liner.txt is
// kept as an identical side output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line, trimmed from the triage winner ("...and, apparently, reality.",
// 142 chars) to fit the 140-character cap: dropping ", apparently, " keeps the
// rule-of-three punchline (database, network, reality) intact at 129 chars
// (131 UTF-8 bytes), comfortably under the cap either way it is counted.
const LINE =
  "My code passed all 47 tests in CI, then failed in prod — turns out the tests were mocking the database, the network, and reality.";
// Title for the submit form (not part of the program output): "The Tests Were Mocking Reality".
const MAX_CHARS = 140;

function selfCheck(line: string): void {
  const chars = [...line].length;
  if (chars > MAX_CHARS) {
    throw new Error(`line is ${chars} chars, over the ${MAX_CHARS} cap`);
  }
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > MAX_CHARS) {
    throw new Error(`line is ${bytes} bytes, over the ${MAX_CHARS} cap`);
  }
  if (line.includes("\n")) {
    throw new Error("line must be a single line");
  }
  if (line.trim() !== line) {
    throw new Error("line must not have leading/trailing whitespace");
  }
}

// Read-back check: the file the grader will read must hold exactly the line.
function verifyWritten(path: string, expected: string): void {
  const back = readFileSync(path, "utf8");
  if (back !== expected + "\n") {
    throw new Error(`written file ${path} does not match the line byte-for-byte`);
  }
  if ([...back.replace(/\n$/, "")].length !== [...expected].length) {
    throw new Error("written line char count drifted");
  }
}

selfCheck(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "one-liner.txt");
writeFileSync(outPath, LINE + "\n", "utf8");
verifyWritten(outPath, LINE);
// The graded artifact: the sealed gate reads $MAKEFUN_OUTPUT_DIR/entry.txt
// (UTF-8, 1-140 chars). Same bytes as one-liner.txt, read back and verified.
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, LINE + "\n", "utf8");
verifyWritten(entryPath, LINE);
process.stdout.write(LINE + "\n");
