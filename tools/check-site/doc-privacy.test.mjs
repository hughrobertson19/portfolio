// Tests that the repo's notes name nobody and carry no contact details (issue #62).
// Run from this folder: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scanText, scanRepo, notesFiles } from "./doc-privacy.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");

const rules = (text) => scanText(text).map((f) => f.rule);

test("flags an email address", () => {
  assert.deepEqual(rules("Write to someone.else@example.com for the file."), ["email"]);
});

test("flags phone numbers in US and Australian forms", () => {
  assert.deepEqual(rules("Ring 312-555-0100 after six."), ["phone"]);
  assert.deepEqual(rules("Mobile 0412 345 678."), ["phone"]);
  assert.deepEqual(rules("Office +61 2 9876 5432."), ["phone"]);
  assert.deepEqual(rules("Desk (312) 555-0100."), ["phone"]);
});

test("flags a LinkedIn profile link", () => {
  assert.deepEqual(rules("See https://www.linkedin.com/in/some-person for more."), ["linkedin"]);
});

test("flags a capitalised two word name beside chat, call, coffee, met with or interview", () => {
  for (const word of ["chat", "call", "coffee", "met with", "interview"]) {
    assert.ok(rules(`Notes from the ${word} and Jane Citizen afterwards.`).includes("name-meeting"), word);
  }
});

test("flags a date next to a chat, meeting or interview", () => {
  assert.ok(rules("Source: owner, Today chat, 25 Nov 2026.").includes("dated-meeting"));
  assert.ok(rules("Agreed in the meeting on 2026-11-30.").includes("dated-meeting"));
  assert.ok(rules("Set up a call with them for 3 Dec.").includes("dated-meeting"));
  assert.ok(rules("A chat held on the 25th November.").includes("dated-meeting"));
});

test("leaves ordinary repo notes alone", () => {
  const clean = [
    "Merged at 11:45pm CT as 32a8e5a on 2026-12-04.",
    "index.html 23757 of 40000 bytes, og.png 34914 of 100000 bytes.",
    "Cloudflare Pages deployed it after the merge call was refused.",
    "Status: Hugh's call (RESEARCH.md 27 Nov).",
    "Claude Code calls the hook before each command.",
    "Source https://example.com/blog/2026-04-16-hiring-llm-engineers-interview-what-to-know [Guessing]",
    "Site check 9 of 9 on main at the start (a3d9d63), Fri 4 Dec.",
    "Hugh, 25 Nov 2026, as recorded in the Planner scheduled task.",
  ];
  for (const line of clean) assert.deepEqual(scanText(line), [], line);
});

test("a finding gives the line and rule only, never the matched words", () => {
  const text = "first line\nAsk Jane Citizen over coffee on 4 Dec, jane@example.com, 0412 345 678.";
  const found = scanText(text);
  assert.ok(found.length >= 3);
  for (const f of found) {
    assert.deepEqual(Object.keys(f).sort(), ["line", "rule"]);
    assert.equal(f.line, 2);
    const shown = JSON.stringify(f);
    for (const secret of ["Jane", "Citizen", "jane@", "0412"]) assert.ok(!shown.includes(secret));
  }
});

test("scans every markdown file under docs/ and at the repo root", () => {
  const files = notesFiles(repo);
  for (const f of ["README.md", "CLAUDE.md", "docs/STATE.md", "docs/RESEARCH.md", "docs/decisions/0001-guarded-builds.md"]) {
    assert.ok(files.includes(f), f);
  }
  assert.ok(!files.some((f) => f.endsWith(".html")), "pages are not notes");
});

test("the repo's notes scan clean", () => {
  const found = scanRepo(repo);
  assert.deepEqual(found.map((f) => `${f.file}:${f.line} ${f.rule}`), []);
});
