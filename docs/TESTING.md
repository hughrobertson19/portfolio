# Testing

Exact commands, what gates a merge, and what the hand test covers (issue [#88](https://github.com/hughrobertson19/portfolio/issues/88)). Every build quotes the command and its raw output as evidence.

## Commands (run from `tools/check-site`)

```
cd tools/check-site
npm ci
npx playwright install chromium   # once per machine; the fleet shell has a symlinked browser, see PLAYBOOK, Access notes
npm run check          # the site check; must end "All N checks passed." and exit 0
npm run check:online   # the same plus every outbound link (not run on a schedule yet, issue #38)
npm test               # doc count test, doc privacy scan, case study and per-application page tests
node doc-privacy.mjs   # one file, line and rule per finding in the notes
node --test for-page.test.mjs   # one test file (any test file works the same way)
node --test ../../.claude/hooks/block-risky.test.mjs   # the guard hook tests, from the repo root path
node --test ../../.claude/hooks/stop-tests.test.mjs    # the Stop hook tests (issue #88)
```

`SITE_DIR=<folder>` points the site check at another copy of the page. There is no typecheck or lint step in this repo: the HTML check (html-validate) is the lint, and the page has no build step.

## What gates a merge

- `check-site` and `guard` on every pull request (`.github/workflows/`). They stop a merge only once branch protection on `main` requires them (SECURITY item 1, Hugh's setting).
- In a Claude Code session that loads this repo's `.claude/settings.json`, a Stop hook runs `npm test` before a turn that changed files can end (issue [#88](https://github.com/hughrobertson19/portfolio/issues/88)). It blocks once with the failing output, then lets the next stop through, so the pull request's `check` job stays the gate of record.
- A separate reviewer's PASS against the issue's own criteria ([0013](decisions/0013-plan-gate-run-by-claude.md)).
- Anything guarded or any wording employers read is never merged by a fleet ([0001](decisions/0001-guarded-builds.md), [0002](decisions/0002-go-live-and-visual-review.md), [0004](decisions/0004-copy-needs-hugh.md)).

## What the hand test covers

Hugh opens the Cloudflare Pages preview on his phone and runs the pull request's "Hand test (2 minutes, phone)" list: up to 5 numbered steps, each saying what he taps and what he should see. It covers what the checks cannot judge: wording, photos, layout feel and a keyboard pass at 390 and 1280 px (PLAYBOOK, Every night, step 3). A failed hand test is logged in [LESSONS.md](LESSONS.md).
