// Tests that the site check count quoted in the docs matches what the check really runs.
// Run from this folder: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { countDrift, quotedCounts, DOCS } from "./doc-counts.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");

// The number of checks comes from a real run of the tool, never from this file.
function checksRun() {
  let out;
  try {
    out = execFileSync(process.execPath, [join(here, "check.mjs")], { cwd: here, encoding: "utf8", timeout: 300_000, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    out = e.stdout || ""; // a failing or drifting run still prints its result lines
  }
  const lines = out.split("\n").filter((l) => /^(PASS|FAIL) {2}/.test(l)).length;
  const summary = out.match(/All (\d+) checks passed\./);
  if (summary) assert.equal(Number(summary[1]), lines, "summary line and result lines disagree");
  assert.ok(lines > 0, `no result lines in the check output:\n${out}`);
  return lines;
}

// A scratch copy of the two docs, with one edit applied.
function scratch(edit) {
  const dir = mkdtempSync(join(tmpdir(), "doc-counts-"));
  for (const file of DOCS) {
    cpSync(join(repo, file), join(dir, file), { recursive: true });
  }
  if (edit) {
    const path = join(dir, edit.file);
    const text = readFileSync(path, "utf8");
    const next = text.replace(edit.from, edit.to);
    assert.notEqual(next, text, `edit did not apply to ${edit.file}`);
    writeFileSync(path, next);
  }
  return dir;
}

const N = checksRun();

test("the real docs quote the number of checks the tool runs", () => {
  assert.deepEqual(countDrift(repo, N), []);
  assert.ok(quotedCounts(repo).length >= 3, "expected at least three quotes");
});

const EDITS = [
  { name: "CLAUDE.md All N checks passed", file: "CLAUDE.md", from: /All \d+ checks passed/, to: () => `All ${N + 1} checks passed` },
  { name: "CLAUDE.md passes N of N", file: "CLAUDE.md", from: /passes \d+ of \d+/, to: () => `passes ${N + 1} of ${N + 1}` },
  { name: "0009 N of N", file: "docs/decisions/0009-one-static-page.md", from: /\b\d+ of \d+\b/, to: () => `${N + 1} of ${N + 1}` },
  { name: "0009 N of N with two numbers", file: "docs/decisions/0009-one-static-page.md", from: /\b\d+ of \d+\b/, to: () => `${N} of ${N + 1}` },
];

for (const edit of EDITS) {
  test(`a changed copy fails: ${edit.name}`, () => {
    const dir = scratch(edit);
    try {
      const drift = countDrift(dir, N);
      assert.ok(drift.length > 0, "drift was not caught");
      assert.ok(drift.some((m) => m.startsWith(edit.file + ":")), `message does not name ${edit.file}: ${drift.join(" | ")}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

for (const file of ["CLAUDE.md", "docs/decisions/0009-one-static-page.md"]) {
  test(`a copy with no count in ${file} fails`, () => {
    const dir = scratch({ file, from: /[^\n]*(\d+ of \d+|All \d+ checks passed)[^\n]*\n/g, to: "" });
    try {
      const drift = countDrift(dir, N);
      assert.ok(drift.some((m) => m.startsWith(file + ":") && /no check count/.test(m)), `missing count not caught: ${drift.join(" | ")}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
