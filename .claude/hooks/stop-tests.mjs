#!/usr/bin/env node
// Stop hook. Before Claude Code finishes a turn in which files changed, run the repo's tests
// (npm test in tools/check-site) and, if they fail, ask Claude to keep going instead of stopping.
// It blocks by printing {"decision":"block","reason":"..."} on stdout and exiting 0, the form
// Claude Code documents for Stop hooks. It blocks at most once in a row: when the hook input says
// stop_hook_active, the stop goes through, so a failure that cannot be fixed never traps a session.
// Wired in .claude/settings.json. Tested by stop-tests.test.mjs (node --test .claude/hooks/stop-tests.test.mjs).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, openSync, closeSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT_MS = 240_000; // the hook's own timeout in settings.json is 300 seconds
const TAIL_LINES = 30;
const FAIL_LINES = 15;
const COMMAND = "cd tools/check-site && npm test";

// True when the working tree differs from origin/main: uncommitted or untracked files, or commits
// that origin/main does not have. If git cannot say, assume something changed.
export function hasChanges(root) {
  const status = spawnSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" });
  if (status.status !== 0) return true;
  if (status.stdout.trim() !== "") return true;
  const ahead = spawnSync("git", ["rev-list", "--count", "origin/main..HEAD"], { cwd: root, encoding: "utf8" });
  if (ahead.status !== 0) return true;
  return Number(ahead.stdout.trim()) !== 0;
}

export function modulesPresent(root) {
  return existsSync(join(root, "tools", "check-site", "node_modules"));
}

// Run the tests in their own process group with output sent to a temp file, so that at the limit
// the whole group (npm, node and any browser it started) can be stopped and nothing holds a pipe open.
export function runTests({ root, limitMs = LIMIT_MS }) {
  return new Promise((done) => {
    const scratch = mkdtempSync(join(tmpdir(), "stop-tests-"));
    const logPath = join(scratch, "out.log");
    const fd = openSync(logPath, "w");
    const finish = (ok, timedOut) => {
      try { closeSync(fd); } catch {}
      let output = "";
      try { output = readFileSync(logPath, "utf8"); } catch {}
      rmSync(scratch, { recursive: true, force: true });
      done({ ok, timedOut, output });
    };
    let child;
    try {
      child = spawn("npm", ["test"], { cwd: join(root, "tools", "check-site"), stdio: ["ignore", fd, fd], detached: true });
    } catch (err) {
      finish(false, false);
      return;
    }
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { process.kill(-child.pid, "SIGKILL"); } catch {}
      try { child.kill("SIGKILL"); } catch {}
    }, limitMs);
    child.on("error", () => { clearTimeout(timer); finish(false, false); });
    child.on("exit", (code) => { clearTimeout(timer); finish(!timedOut && code === 0, timedOut); });
  });
}

function tail(text) {
  const lines = text.replace(/\s+$/, "").split("\n");
  return lines.slice(-TAIL_LINES).join("\n");
}

// node --test prints one "not ok" line per failing test, often far above the tail.
function failingLines(text) {
  const hits = text.split("\n").filter((line) => /^\s*not ok \d+/.test(line)).map((line) => line.trim());
  if (hits.length === 0) return "";
  const shown = hits.slice(0, FAIL_LINES);
  const more = hits.length > shown.length ? `\n(and ${hits.length - shown.length} more)` : "";
  return `Failing tests:\n${shown.join("\n")}${more}\n\n`;
}

// The decision, kept apart from the process plumbing so it can be tested with stand-ins.
export async function decide({ input, changed, modulesPresent: present, run }) {
  if (input && input.stop_hook_active === true) return { block: false };
  if (!changed()) return { block: false };
  if (!present()) {
    return {
      block: true,
      reason: "Files changed but the tests have not run: tools/check-site/node_modules is missing. Run `npm ci` in tools/check-site, then `npm test` (docs/TESTING.md), and report the result before finishing.",
    };
  }
  const result = await run();
  if (result.ok) return { block: false };
  const why = result.timedOut ? `timed out after ${Math.round(LIMIT_MS / 1000)} seconds` : "failed";
  return {
    block: true,
    reason:
      `The tests ${why} (${COMMAND}). Fix the cause and run the command again, or say plainly that it still fails. ` +
      "This hook checks once per stop and will not run again after this message, so rerun the command yourself. " +
      "If every browser test fails for a missing browser, set PLAYWRIGHT_BROWSERS_PATH as docs/PLAYBOOK.md (Access notes) says.\n\n" +
      `${failingLines(result.output)}Last lines of output:\n${tail(result.output)}`,
  };
}

async function main() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.stderr.write("Stop hook: could not read the hook input, so the tests were not run.\n");
    process.exit(0);
  }
  const root = process.env.CLAUDE_PROJECT_DIR || resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const out = await decide({
    input,
    changed: () => hasChanges(root),
    modulesPresent: () => modulesPresent(root),
    run: () => runTests({ root }),
  });
  if (out.block) process.stdout.write(JSON.stringify({ decision: "block", reason: out.reason }) + "\n");
  process.exit(0);
}

const isEntryPoint = (() => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (isEntryPoint) main();
