// Tests for the Stop hook (stop-tests.mjs) and the settings that wire it in.
// Run from the repo root: node --test .claude/hooks/stop-tests.test.mjs
// Every end to end case runs the hook against a throwaway git repo in a temp folder,
// so nothing here depends on the state of this checkout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const HOOK = join(here, "stop-tests.mjs");
const SETTINGS = join(here, "..", "settings.json");

const GIT = ["-c", "user.name=Hook Test", "-c", "user.email=hook-test@example.invalid", "-c", "commit.gpgsign=false", "-c", "init.defaultBranch=main"];
function git(cwd, ...args) {
  const r = spawnSync("git", [...GIT, ...args], { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, `git ${args.join(" ")} failed: ${r.stderr}`);
  return r.stdout;
}

// A stand-in for the real suite, written into each throwaway repo. "pass" and "fail" leave a
// marker file so a test can tell whether the suite ran; "hang" starts a second process that
// would leave its own marker after 3 seconds, then waits for a minute.
const FAKE_SUITE = [
  'import { writeFileSync } from "node:fs";',
  'import { spawn } from "node:child_process";',
  "const mode = process.argv[2];",
  'if (mode === "hang") {',
  '  spawn(process.execPath, ["late.mjs"], { stdio: "inherit" });',
  "  setTimeout(() => {}, 60000);",
  "} else {",
  '  writeFileSync("../../ran.marker", "x");',
  '  if (mode === "fail") {',
  '    console.log("not ok 3 - the page title");',
  "    process.exit(1);",
  "  }",
  '  console.log("all good");',
  "}",
  "",
].join("\n");
const LATE = 'import { writeFileSync } from "node:fs";\nsetTimeout(() => writeFileSync("../../late.marker", "x"), 3000);\n';

// A throwaway repo with one commit, an origin/main ref at that commit, and a
// tools/check-site folder whose "test" script runs the stand-in suite in the given mode.
function makeRepo({ testScript, withModules = true }) {
  const dir = mkdtempSync(join(tmpdir(), "stop-hook-"));
  mkdirSync(join(dir, "tools", "check-site"), { recursive: true });
  writeFileSync(join(dir, "tools", "check-site", "package.json"), JSON.stringify({ name: "fake", private: true, type: "module", scripts: { test: testScript } }));
  writeFileSync(join(dir, "tools", "check-site", "fake-suite.mjs"), FAKE_SUITE);
  writeFileSync(join(dir, "tools", "check-site", "late.mjs"), LATE);
  writeFileSync(join(dir, ".gitignore"), "node_modules/\nran.marker\n");
  writeFileSync(join(dir, "page.txt"), "one\n");
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "first");
  git(dir, "update-ref", "refs/remotes/origin/main", "HEAD");
  if (withModules) mkdirSync(join(dir, "tools", "check-site", "node_modules"));
  return dir;
}
const PASSING = "node fake-suite.mjs pass";
const FAILING = "node fake-suite.mjs fail";
const HANGING = "node fake-suite.mjs hang";
const ran = (dir) => existsSync(join(dir, "ran.marker"));
const dirty = (dir) => writeFileSync(join(dir, "page.txt"), "two\n");

function runHook(dir, input) {
  const stdin = typeof input === "string" ? input : JSON.stringify({ hook_event_name: "Stop", stop_hook_active: false, cwd: dir, ...input });
  const r = spawnSync("node", [HOOK], { input: stdin, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, timeout: 60000 });
  return r;
}
function blockOf(r) {
  if (!r.stdout.trim()) return null;
  const out = JSON.parse(r.stdout);
  assert.equal(out.decision, "block");
  assert.equal(typeof out.reason, "string");
  return out.reason;
}

test("already continuing from a stop hook: lets the stop through and does not run the suite", () => {
  const dir = makeRepo({ testScript: FAILING });
  dirty(dir);
  const r = runHook(dir, { stop_hook_active: true });
  assert.equal(r.status, 0);
  assert.equal(blockOf(r), null);
  assert.equal(ran(dir), false);
  rmSync(dir, { recursive: true, force: true });
});

test("clean tree level with origin/main: lets the stop through and does not run the suite", () => {
  const dir = makeRepo({ testScript: FAILING });
  const r = runHook(dir, {});
  assert.equal(r.status, 0);
  assert.equal(blockOf(r), null);
  assert.equal(ran(dir), false);
  rmSync(dir, { recursive: true, force: true });
});

test("changed files and a passing suite: runs it and lets the stop through, stdout empty", () => {
  const dir = makeRepo({ testScript: PASSING });
  dirty(dir);
  const r = runHook(dir, {});
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.equal(ran(dir), true);
  rmSync(dir, { recursive: true, force: true });
});

test("changed files and a failing suite: blocks with the command and the tail of the output", () => {
  const dir = makeRepo({ testScript: FAILING });
  dirty(dir);
  const r = runHook(dir, {});
  assert.equal(r.status, 0);
  const reason = blockOf(r);
  assert.ok(reason, "expected a block");
  assert.match(reason, /npm test/);
  assert.match(reason, /not ok 3 - the page title/);
  assert.equal(ran(dir), true);
  rmSync(dir, { recursive: true, force: true });
});

test("a new untracked file counts as a change", () => {
  const dir = makeRepo({ testScript: FAILING });
  writeFileSync(join(dir, "new-note.txt"), "x\n");
  const r = runHook(dir, {});
  assert.ok(blockOf(r), "expected a block");
  rmSync(dir, { recursive: true, force: true });
});

test("clean tree but a commit ahead of origin/main, failing suite: blocks", () => {
  const dir = makeRepo({ testScript: FAILING });
  dirty(dir);
  git(dir, "commit", "-q", "-am", "second");
  const r = runHook(dir, {});
  assert.equal(r.status, 0);
  assert.ok(blockOf(r), "expected a block");
  rmSync(dir, { recursive: true, force: true });
});

test("no origin/main to compare with: treated as changed, so the suite runs", () => {
  const dir = makeRepo({ testScript: FAILING });
  git(dir, "update-ref", "-d", "refs/remotes/origin/main");
  const r = runHook(dir, {});
  assert.ok(blockOf(r), "expected a block");
  assert.equal(ran(dir), true);
  rmSync(dir, { recursive: true, force: true });
});

test("changed files but node_modules missing: blocks and names npm ci", () => {
  const dir = makeRepo({ testScript: PASSING, withModules: false });
  dirty(dir);
  const r = runHook(dir, {});
  assert.equal(r.status, 0);
  const reason = blockOf(r);
  assert.ok(reason, "expected a block");
  assert.match(reason, /npm ci/);
  assert.equal(ran(dir), false);
  rmSync(dir, { recursive: true, force: true });
});

test("unreadable input: lets the stop through (fails open) and says so on stderr", () => {
  const dir = makeRepo({ testScript: FAILING });
  dirty(dir);
  const r = runHook(dir, "this is not json");
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.match(r.stderr, /could not read/i);
  assert.equal(ran(dir), false);
  rmSync(dir, { recursive: true, force: true });
});

test("decide(): a run that passes the limit is a block that says it timed out", async () => {
  const { decide } = await import("./stop-tests.mjs");
  const out = await decide({
    input: { stop_hook_active: false },
    changed: () => true,
    modulesPresent: () => true,
    run: () => ({ ok: false, timedOut: true, output: "still going" }),
  });
  assert.equal(out.block, true);
  assert.match(out.reason, /timed out/i);
});

test("decide(): a failing test far above the tail is still named in the reason", async () => {
  const { decide } = await import("./stop-tests.mjs");
  const filler = Array.from({ length: 80 }, (_, i) => `  detail line ${i}`).join("\n");
  const output = `ok 1 - first\nnot ok 2 - the size budget\n${filler}\n# fail 1`;
  const out = await decide({ input: {}, changed: () => true, modulesPresent: () => true, run: () => ({ ok: false, timedOut: false, output }) });
  assert.equal(out.block, true);
  assert.match(out.reason, /not ok 2 - the size budget/);
  assert.match(out.reason, /# fail 1/);
  assert.doesNotMatch(out.reason, /detail line 10\b/);
});

test("decide(): the suite is not run when nothing changed or the hook is already active", async () => {
  const { decide } = await import("./stop-tests.mjs");
  let runs = 0;
  const run = () => { runs += 1; return { ok: true, timedOut: false, output: "" }; };
  assert.equal((await decide({ input: { stop_hook_active: true }, changed: () => true, modulesPresent: () => true, run })).block, false);
  assert.equal((await decide({ input: {}, changed: () => false, modulesPresent: () => true, run })).block, false);
  assert.equal(runs, 0);
  assert.equal((await decide({ input: {}, changed: () => true, modulesPresent: () => true, run })).block, false);
  assert.equal(runs, 1);
});

test("runTests(): a suite that hangs is stopped at the limit, with its child processes", async () => {
  const { runTests } = await import("./stop-tests.mjs");
  // The stand-in suite starts a second process that would write a marker after 3 seconds, then hangs.
  const dir = makeRepo({ testScript: HANGING });
  const started = Date.now();
  const res = await runTests({ root: dir, limitMs: 1000 });
  const took = Date.now() - started;
  assert.equal(res.ok, false);
  assert.equal(res.timedOut, true);
  assert.ok(took < 15000, `expected to return soon after the limit, took ${took} ms`);
  await new Promise((r) => setTimeout(r, 3500));
  assert.equal(existsSync(join(dir, "late.marker")), false, "the grandchild should have been stopped with the suite");
  rmSync(dir, { recursive: true, force: true });
});

test("settings.json wires the Stop hook, adds the secrets rules and keeps every earlier rule", () => {
  const s = JSON.parse(readFileSync(SETTINGS, "utf8"));
  const stop = s.hooks.Stop;
  assert.equal(stop.length, 1);
  assert.equal(stop[0].matcher, undefined);
  assert.equal(stop[0].hooks.length, 1);
  assert.equal(stop[0].hooks[0].type, "command");
  assert.equal(stop[0].hooks[0].command, 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/stop-tests.mjs"');
  assert.equal(stop[0].hooks[0].timeout, 300);

  const deny = s.permissions.deny;
  for (const rule of ["Read(./secrets/**)", "Read(./**/secrets/**)", "Read(./**/*.pem)", "Read(./**/*.key)"]) {
    assert.ok(deny.includes(rule), `missing deny rule ${rule}`);
  }
  // The 22 deny rules on main on 11 Dec 2026. None may be dropped or reworded.
  const before = [
    "Bash(git push origin main)", "Bash(git push origin main:*)", "Bash(git push origin HEAD:main)", "Bash(git push origin master)",
    "Bash(git push --force:*)", "Bash(git push -f:*)", "Bash(git push --force-with-lease:*)",
    "Bash(gh api repos/hughrobertson19/portfolio/branches:*)", "Bash(gh api repos/hughrobertson19/portfolio/rulesets:*)",
    "Bash(gh api -X PUT repos/hughrobertson19/portfolio/branches:*)", "Bash(gh api -X DELETE repos/hughrobertson19/portfolio/branches:*)",
    "Bash(gh pr merge:*)",
    "Edit(./.claude/**)", "Edit(./.github/**)", "Edit(/.claude/**)", "Edit(/.github/**)",
    "Read(./.env)", "Read(./.env.*)", "Read(./**/.env)", "Read(./**/.env.*)", "Read(/**/.env)", "Read(/**/.env.*)",
  ];
  assert.equal(before.length, 22);
  for (const rule of before) assert.ok(deny.includes(rule), `deny rule dropped: ${rule}`);
  assert.equal(deny.length, 26);
  assert.equal(new Set(deny).size, deny.length, "no duplicate deny rules");
  assert.equal(s.permissions.allow, undefined, "this build adds no allow rule");
  assert.equal(s.permissions.ask, undefined, "this build adds no ask rule");

  assert.deepEqual(s.hooks.PreToolUse, [
    { matcher: "Bash", hooks: [{ type: "command", command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/block-risky.mjs"', timeout: 10 }] },
  ]);
});
