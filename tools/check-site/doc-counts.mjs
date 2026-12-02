// Finds the site check count quoted in the docs, so a test can compare it with a real run.
// The tool itself has no constant: the count is results.length in the last line of check.mjs.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const DOCS = ["CLAUDE.md", "docs/decisions/0009-one-static-page.md"];

// "All 9 checks passed" and "9 of 9" (also "passes 9 of 9").
const PATTERNS = [/All (\d+) checks passed/g, /\b(\d+) of (\d+)\b/g];

export function quotedCounts(repoDir) {
  const quotes = [];
  for (const file of DOCS) {
    const lines = readFileSync(join(repoDir, file), "utf8").split(/\r?\n/);
    lines.forEach((text, i) => {
      for (const re of PATTERNS) {
        for (const m of text.matchAll(re)) {
          quotes.push({ file, line: i + 1, quote: m[0], numbers: m.slice(1).map(Number) });
        }
      }
    });
  }
  return quotes;
}

// One message per quote that differs from the number of checks the tool ran,
// and one per file that quotes no count at all (so deleting the line cannot pass).
export function countDrift(repoDir, actual) {
  const quotes = quotedCounts(repoDir);
  const drift = [];
  for (const file of DOCS) {
    if (!quotes.some((q) => q.file === file)) drift.push(`${file}: no check count found; expected "${actual} of ${actual}" or "All ${actual} checks passed"`);
  }
  for (const q of quotes) {
    if (q.numbers.some((n) => n !== actual)) drift.push(`${q.file}:${q.line} says "${q.quote}", the site check runs ${actual} checks`);
  }
  return drift;
}
