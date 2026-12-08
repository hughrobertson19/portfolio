// Every GitHub workflow runs on Hugh's Mac runner, never on a GitHub-hosted machine (issue #74,
// decision 0018). Reads the workflow files as plain text, so it needs no YAML library.
// Run: node --test ci-workflows.test.mjs (part of npm test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const workflowsDir = process.env.WORKFLOWS_DIR || join(here, '..', '..', '.github', 'workflows');
const MAC = '[self-hosted, macOS, ARM64]';
const FORK_GUARD =
  "if: github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository";

const files = readdirSync(workflowsDir).filter((f) => /\.ya?ml$/.test(f)).sort();

// Splits a workflow into its jobs: { name, lines } for each key indented two spaces under "jobs:".
function jobsOf(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (start === -1) return [];
  const jobs = [];
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const m = line.match(/^  ([A-Za-z0-9_-]+):\s*$/);
    if (m) jobs.push({ name: m[1], lines: [] });
    else if (jobs.length) jobs[jobs.length - 1].lines.push(line);
  }
  return jobs;
}

// Splits a job's steps: each step starts with "      - " (six spaces, a dash).
function stepsOf(jobLines) {
  const steps = [];
  let inSteps = false;
  for (const line of jobLines) {
    if (/^    steps:\s*$/.test(line)) { inSteps = true; continue; }
    if (!inSteps) continue;
    if (/^    \S/.test(line)) break;
    if (/^      - /.test(line)) steps.push([line]);
    else if (steps.length) steps[steps.length - 1].push(line);
  }
  return steps;
}

const noComments = (text) => text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');

test('there are workflow files to check', () => {
  assert.ok(files.length >= 2, `found ${files.length} in ${workflowsDir}`);
});

for (const file of files) {
  const text = noComments(readFileSync(join(workflowsDir, file), 'utf8'));
  const jobs = jobsOf(text);

  test(`${file}: no GitHub-hosted runner label`, () => {
    for (const label of ['ubuntu-', 'windows-', 'macos-latest', 'macos-1', 'macos-2']) {
      assert.ok(!text.includes(label), `${file} names "${label}"`);
    }
  });

  test(`${file}: every job runs on ${MAC} behind the fork guard, with a time limit`, () => {
    assert.ok(jobs.length > 0, `${file} has no jobs`);
    for (const job of jobs) {
      const body = job.lines.join('\n');
      const runsOn = job.lines.filter((l) => /^    runs-on:/.test(l)).map((l) => l.replace(/^    runs-on:\s*/, '').trim());
      assert.deepEqual(runsOn, [MAC], `${file} job ${job.name} runs-on`);
      assert.ok(job.lines.some((l) => l.trim() === FORK_GUARD), `${file} job ${job.name} has no fork guard`);
      assert.ok(/^    timeout-minutes: \d+/m.test(body), `${file} job ${job.name} has no job time limit`);
    }
  });

  test(`${file}: every step has its own time limit`, () => {
    for (const job of jobs) {
      const steps = stepsOf(job.lines);
      assert.ok(steps.length > 0, `${file} job ${job.name} has no steps`);
      steps.forEach((step, i) => {
        assert.ok(step.some((l) => /^        timeout-minutes: \d+/.test(l) || /^      - timeout-minutes: \d+/.test(l)),
          `${file} job ${job.name} step ${i + 1} (${step[0].trim()}) has no timeout-minutes`);
      });
    }
  });

  test(`${file}: no Linux-only install flag and no GNU timeout command`, () => {
    assert.ok(!text.includes('--with-deps'), `${file} uses --with-deps (apt, Linux only)`);
    assert.ok(!/(^|[\s;|&(])timeout\s+\d/m.test(text), `${file} calls GNU timeout (not on stock macOS)`);
  });
}
