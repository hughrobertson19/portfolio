// Tests for the Status line in the claims list (issue #15, decision 0004).
// Run from this folder: npm test
// The line is public wording, so it changes only through a NEEDS HUGH: copy pull request,
// and this test changes with it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.SITE_DIR || join(here, "..", ".."));
const html = readFileSync(join(root, "index.html"), "utf8");

const EXPECTED =
  "Since 24 Nov 2026, a coding agent checks and maintains this site every night. Every wording change waits for my review.";
const BANNED = /runs itself|self[- ]?improv|\blearns\b|all tests pass/i;

function statusItems() {
  const list = html.match(/<ul class="claims">([\s\S]*?)<\/ul>/);
  assert.ok(list, "claims list not found");
  const items = [...list[1].matchAll(/<li><span class="tag">Status<\/span><div>([\s\S]*?)<\/div><\/li>/g)];
  return items.map((m) => m[1].replace(/<[^>]+>/g, "").trim());
}

test("the claims list has exactly one Status line", () => {
  assert.equal(statusItems().length, 1);
});

test("the Status line no longer says the fleet is paused", () => {
  assert.doesNotMatch(statusItems()[0], /paused/i);
});

test("the Status line reads as the proposed wording in the pull request", () => {
  assert.equal(statusItems()[0], EXPECTED);
});

test("the Status line has no em or en dash and no banned public claims", () => {
  const line = statusItems()[0];
  assert.doesNotMatch(line, /[\u2013\u2014]/);
  assert.doesNotMatch(line, BANNED);
});
