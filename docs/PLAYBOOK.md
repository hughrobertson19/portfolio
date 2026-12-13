# Playbook

How agents work in this repo. Short, and changed only when a finding is clear (see RESEARCH.md).

## The site

- One static page: `index.html` with inline CSS and JS, plus `og.png` (link preview, 1200 x 630). No build step, no framework, no third party scripts.
- **Deploy:** Cloudflare Pages Git integration. A push to `main` deploys aihugh.org; every other branch gets a preview deployment, linked from the "Cloudflare Pages" check on the commit (seen on commit 924e382). Deploy only between 11:00pm and 6:00am Chicago time, then check the home page loads.
- `_redirects` sends `/docs/*`, `/README.md` and `/tools/*` back to the home page, and a redirect wins over a file at the same path (Cloudflare docs, RESEARCH.md 27 Nov). Other repo files are served: on 27 Nov `/CLAUDE.md`, `/.gitignore`, `/.github/workflows/check-site.yml` and `/.claude/settings.json` returned the raw file, and the rest of `.github/` and `.claude/` likely is too [Likely] (issue #20). A new top level file or folder needs a `_redirects` rule (a guarded change) or it goes live.
- **After every deploy:** the home page returns 200 with the right title, and `/docs/STATE.md` returns 302 to `/`. The fleet's shell cannot reach aihugh.org, but the Composio workbench can (Python `requests`), as can the web fetch tool.

## Every night

1. Read CORRECTIONS first ([0017](decisions/0017-corrections-golden-set-shadow-run.md)), then VISION, STATE (newest first), this file and RESEARCH. A plan that repeats a logged correction fails the plan gate. When Hugh corrects a build, copy or plan, add a line to CORRECTIONS.md the same day.
2. Fold open `docs-update` issues into the right doc, then close each with a one line comment.
3. Run the site check (see README), then `npm test` in `tools/check-site` (the quoted check count still matches the tool, issue #46), and fix anything they find: HTML errors, axe accessibility violations at 390 and 1280 px in light and dark, broken links, Lighthouse below 90. axe tests WCAG 2.2 Target Size but not Focus Not Obscured (RESEARCH.md 29 Nov), so a change that adds a sticky or fixed element, a form, drag, or a sign in also gets a hand check against 2.4.11, 2.5.7, 3.3.7 and 3.3.8, including a keyboard pass at 390 and 1280: Tab through every item and confirm each is in view, uncovered and outlined.
4. Secret check: search the tree and new commits for keys and tokens. If one is found, stop, push nothing, open "SECURITY: secret found" with the file path only.
5. Up to two builds, built against each issue's own acceptance criteria (never the fleet's own), on a branch `fleet/<date>-<slug>`. Which issues: [decisions/0012](decisions/0012-what-the-fleet-builds.md).
   - **Reuse first** ([0014](decisions/0014-reuse-open-source-first.md)): spend up to 10 minutes looking for a maintained open source option before writing anything. The pull request body names what was found: name, link, licence, last release, stars or downloads, and why it was used or not. Permissive licences only (MIT, Apache-2.0, BSD, ISC), a release or commit in the last 6 months, no open advisories, pinned and in the lockfile. A new dependency in a guarded area goes to a NEEDS HUGH pull request.
   - **Plan gate** ([0013](decisions/0013-plan-gate-run-by-claude.md)): before code, post the plan as a comment on the issue (files to change, approach, tests written before code, risks). A fresh Sonnet reviewer that did not write it answers PASS or FAIL against the issue's criteria, VISION, ROADMAP, decisions, SECURITY and the guards. At most two revisions. PASS means build. Hugh is asked only when the plan touches a guard or still fails after two revisions: label `needs-hugh` with one question, recommended answer first, and move on.
6. A fresh reviewer (one that did not write the code) answers PASS or FAIL against the criteria, the checks and the guards. Every go-live pull request carries a "Hand test (2 minutes, phone)" list: up to 5 numbered steps, each saying what Hugh taps and what he should see, plus the preview link.
7. Write the run's own report to docs/STATE.md (newest entry first) and the Done log, so Hugh never pastes a summary back.

## Golden set (decision 0017)

A small frozen set of cases this site must get right, each with its expected result, run on a copy before any change reaches Hugh as a NEEDS HUGH pull request, with the output attached. Until Hugh confirms the first cases (the planner proposes them, one question, pick first), the site check's ten lines and `npm test` stand in. Proposed first cases [VERIFY with Hugh]: every claim on a page matches the approved claims list; the ten site check lines pass; a copy of the page with a broken tag fails.

## What merges and what waits for Hugh

- **Merges** (checks pass and reviewer says PASS): code, markup, links, speed, accessibility, docs.
- **Never merges:** any change to wording employers read (claims, titles, project write ups, the meta description and link preview text). It goes to a pull request titled "NEEDS HUGH: copy" with every claim listed against its source.
- Changing a screen reader label or alt text is accessibility, not copy, unless it adds a claim.

## Copy rules for drafts

- Only facts in a named source: the docs of the source repo, the Career-Business STATE (Project rules, External-claim guardrails, Changelog), or this repo's code. Otherwise [VERIFY].
- Keep "learned" and "built" apart. Shayke is "an applied learning project" with no customers. Never "Founder".
- No private repo details or links, client data, client staff names, guest data, venue names Hugh has not cleared, or criticism of any former employer.
- **Project write up format** (24 Nov 2026, RESEARCH.md; "How it was tested" added 28 Nov): Problem; For whom; What was built; One decision and its trade off; How it was tested (an eval, a baseline or a pilot check, only if on record); Result on record, or the plain status if there is none; Exhibit (a public link, or a screenshot or walkthrough Hugh approves). Lead with who it was for and what changed for them. Keep each one short.
- Public text: US English, no em or en dashes, no hyphens as punctuation.
- A review or rating result never says or implies that reviews were rewarded or filtered (Google bans incentivised reviews and review gating), and keeps its time window and number of venues beside the figure (RESEARCH.md 4 Dec).
- A live client figure shows its base, its window and the day it was read, for example "Since launch on 12 November 2026 ... (read 8 December 2026)" (Google asks for an "as of" date beside any rating or review count; RESEARCH.md 8 Dec).
- Photos (decision 0019; RESEARCH.md 10 Dec): build each photo locally into about 400, 800 and 1200 px AVIF, WebP and JPEG with all metadata stripped, run `exiftool -gps:all` on every output and publish only if it prints nothing. Each `<img>` carries width and height; the first photo gets `fetchpriority="high"` and is never lazy loaded, the rest use `loading="lazy"`; no `<link rel="preload">` for it, because an `<img>` in the HTML is already found early (RESEARCH.md 12 Dec). Alt text says who is doing what, in plain words, with no identifying police or operational detail. No Victoria Police crest, badge, patch or insignia in frame (a registered trademark), and police work is described in general terms only, never a case detail (RESEARCH.md 11 Dec, issue #102). Cloudflare Pages on the free plan does not shrink or strip images by itself.

## Access notes

- The fleet's scheduled task has no direct git push for this repo; GitHub work goes through the Composio GitHub connector (issues, branches, commits, pull requests, merges). Never force push. The shell can `git clone` and `git fetch` this public repo (28 Nov), so build and test locally, commit through the connector, then compare `git hash-object` of each local file with the blob SHAs the commit returns.
- The shell has one Chromium build preinstalled in `/opt/pw-browsers` (folders ending `-1243`, the build Playwright 1.63 expects) and cannot download another [Likely] (28 Nov). Since PR #41 the check uses Playwright 1.65.1, which looks for folders ending `-1255`. Its `playwright-core/browsers.json` asks for chromium and chromium-headless-shell revision 1255. To run it here, make a scratch folder with two symlinks, `chromium-1255` to `/opt/pw-browsers/chromium-1243` and `chromium_headless_shell-1255` to `/opt/pw-browsers/chromium_headless_shell-1243`, then run `PLAYWRIGHT_BROWSERS_PATH=<that folder> npm run check`: 9 of 9 on 30 Nov (the check does not use ffmpeg). The `check` job on GitHub, which downloads the matching browser, stays the evidence of record. After any Playwright update, read the new revision numbers in `browsers.json` and redo the symlinks. Playwright 1.66.0 (11 Dec) asks for revision 1259, so the two symlinks are `chromium-1259` and `chromium_headless_shell-1259`, still pointing at the `-1243` folders: 10 of 10 and `npm test` 55 of 55 that way on 11 Dec.
- The fleet's shell cannot open aihugh.org or Cloudflare preview links; the Composio workbench can (27 Nov), so use it for the after deploy check and for screenshots (install `chromium` with apt, then Playwright with `executable_path="/usr/bin/chromium"`, run as a script, not inside the notebook loop).
- `npm test` needs the same `PLAYWRIGHT_BROWSERS_PATH` as the site check: without it, 24 of 33 tests fail for a missing browser, not a broken page (10 Dec).
- Screenshots for a NEEDS HUGH pull request go on a separate branch `fleet/<date>-<slug>-screens`, linked from the pull request body by raw URL, so the pull request diff stays clean.
- axe can report a false contrast failure if it runs during a 0.15 s colour transition; wait 600 ms after a click before checking.
- The GitHub connector's gateway refused one upload outright (HTTP 403 "blocked by a firewall or security service", 11 Dec): a test file whose text held inline shell one-liners of the `node -e "require(...)..."` kind [Likely the cause; the same file passed once the stand-in was written as a small `.mjs` file]. Do not re-encode a refused file to get it through; write fixtures as plain files instead.
- A scheduled run's shell cannot push or call the GitHub API for a repo that is not attached to the task (11 Dec: `git push` and `gh api` both returned 403 "not in this session's authorized repository set"). Clone read only, write through the connector, and compare blob and tree SHAs with the tested local copy.
