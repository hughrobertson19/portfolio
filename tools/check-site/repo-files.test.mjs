// Tests for the "repo files" line of the site check (issue #20).
// Cloudflare Pages publishes every file in this repo, so each tracked file that is not
// part of the site must be sent home by a _redirects rule. Run from this folder: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRepoFiles, parseRedirects, trackedFiles, uncovered } from "./repo-files.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(join(here, "..", ".."));
const rules = (text) => parseRedirects(text);
const MAIN_RULES = "/docs/*  /  302\n/README.md  /  302\n/tools/*  /  302\n";
const ADDED = ["/CLAUDE.md  /  302", "/.gitignore  /  302", "/.github/*  /  302", "/.claude/*  /  302"];

test("every tracked file in this repo is either part of the site or caught by _redirects", () => {
  const open = uncovered(trackedFiles(repo), rules(readFileSync(join(repo, "_redirects"), "utf8")));
  assert.deepEqual(open, []);
});

test("checkRepoFiles passes on this repo and names the folders it covers", () => {
  const r = checkRepoFiles(repo);
  assert.equal(r.ok, true, r.detail);
  for (const top of ["/.claude", "/.github", "/.gitignore", "/CLAUDE.md", "/README.md", "/docs", "/tools"]) {
    assert.ok(r.detail.includes(top), `${top} missing from: ${r.detail}`);
  }
});

test("main's three rules leave the agent and workflow files served (the gap this fixes)", () => {
  const files = ["CLAUDE.md", ".gitignore", ".github/workflows/check-site.yml", ".claude/settings.json", "README.md", "docs/STATE.md"];
  assert.deepEqual(uncovered(files, rules(MAIN_RULES)), ["CLAUDE.md", ".gitignore", ".github/workflows/check-site.yml", ".claude/settings.json"]);
});

test("/docs/* catches decision records (Hugh, 8 Dec)", () => {
  assert.deepEqual(uncovered(["docs/decisions/0009-one-static-page.md", "docs/decisions/0018-x.md"], rules(MAIN_RULES)), []);
});

test("a new top-level file or folder is flagged", () => {
  assert.deepEqual(uncovered(["notes.txt", "scratch/a.md"], rules(MAIN_RULES + ADDED.join("\n"))), ["notes.txt", "scratch/a.md"]);
});

test("the page, Pages config files and the served page folders are not flagged", () => {
  const files = ["index.html", "og.png", "_redirects", "_headers", "for/axon/index.html", "close-out/index.html",
    "close-out/audio/base/a.mp3", "close-out/video/walkthrough.mp4", "close-out/data/x.json"];
  assert.deepEqual(uncovered(files, rules("")), []);
});

test("a stray non-page file inside a served folder is flagged", () => {
  assert.deepEqual(uncovered(["for/notes.md", "close-out/README.md", "close-out/.env"], rules("")), ["for/notes.md", "close-out/README.md", "close-out/.env"]);
});

test("the first matching rule wins, and a 200 rewrite does not hide a file", () => {
  assert.deepEqual(uncovered(["secret.md"], rules("/secret.md  /index.html  200\n/*  /  302")), ["secret.md"]);
  assert.deepEqual(uncovered(["secret.md"], rules("/secret.md  /  301\n/*  /index.html  200")), []);
});

test("an .html file is also served without its extension and as a folder index", () => {
  assert.deepEqual(uncovered(["notes/x.html"], rules("/notes/x.html  /  302")), ["notes/x.html"]);
  assert.deepEqual(uncovered(["notes/x.html"], rules("/notes/*  /  302")), []);
  assert.deepEqual(uncovered(["lab/index.html"], rules("/lab/index.html  /  302\n/lab/index  /  302")), ["lab/index.html"]);
});

test("placeholders, comments and a missing status are read the Cloudflare way", () => {
  const r = rules("# a comment\n/:name/secret.txt  /\n\n/a.md  /  302  # trailing comment");
  assert.deepEqual(uncovered(["x/secret.txt", "a.md", "x/y/secret.txt"], r), ["x/y/secret.txt"]);
});

test("_redirects keeps main's three lines and adds exactly the four from issue #20", () => {
  const lines = readFileSync(join(repo, "_redirects"), "utf8").split(/\r?\n/).filter(Boolean);
  assert.deepEqual(lines, [...MAIN_RULES.trim().split("\n"), ...ADDED]);
});

test("the site check records the repo files line", () => {
  const src = readFileSync(join(here, "check.mjs"), "utf8");
  assert.match(src, /record\(\s*\w+\.ok,\s*"repo files"/);
  assert.match(src, /^\s*checkRepo\(\);/m, "check.mjs must call checkRepo()");
});
