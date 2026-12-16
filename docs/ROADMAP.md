# Roadmap

The plan for aihugh.org. The Planner and Hugh own this file; the fleet builds only from approved-tonight issues or planned issues inside the current milestone below. Next milestones need Hugh's yes before any work starts. Ship rules: [R1 guarded builds](decisions/0001-guarded-builds.md), [R2 go live and visual review](decisions/0002-go-live-and-visual-review.md), [R3 usage low](decisions/0003-credits-low.md). How a build runs: [plan gate](decisions/0013-plan-gate-run-by-claude.md) and [reuse first](decisions/0014-reuse-open-source-first.md).

**Researched plan:** [RESEARCH.md, 15 Dec 2026](RESEARCH.md) has Claude's recommended path for this repo and the open questions for its next project call ([0022](decisions/0022-priority-and-researched-plan.md)).

## Current milestone (confirmed by Hugh, 24 Nov 2026, issue #9)

**Current roles and recent projects live.** Target: Fri 4 Dec 2026.

Done when:

1. Pull request 4 is reviewed by Hugh and merged or replaced.
2. The page lists the current target roles and the recent projects.
3. The line saying the agent fleet is paused is corrected. Done 11 Dec: PR #94 merged.
4. The site check runs on every pull request.
5. This repository holds only public material.

Status on 30 Nov 2026 (Planner; the 29 Nov notes below still hold unless corrected here): PRs #4, #26, #30 and #42 are all open and wait for Hugh; nothing in this milestone is left for a fleet to build.

Status on 29 Nov 2026 (Planner):

- Item 1: waits for Hugh (PR #4, review session Tasks row 560, due Mon 30 Nov).
- Item 2: drafted in PR #4; ships when Hugh merges it.
- Item 3: built, PR #26 "NEEDS HUGH: copy" (issue #15), with three questions for Hugh; waits for his yes.
- Item 4: met. PR #10 merged 25 Nov 2026; `.github/workflows/check-site.yml` runs on every pull request and on pushes to `main`. It blocks a merge only once branch protection requires it (docs/SECURITY.md item 1, Hugh's setting).
- Item 5: built, waits for Hugh. PR #30 "NEEDS HUGH: keep repo files off the site" (issue #20) redirects `/CLAUDE.md`, `/.gitignore`, `/.github/*` and `/.claude/*` and adds a tenth site check line. Also open: where private ops notes live [VERIFY with Hugh, due Mon 30 Nov].

## Next milestones (need Hugh's yes)

- **(draft: needs Hugh's yes) Home story page and the first build page.** The home page becomes Hugh's story with one photograph per part; each build gets its own page with a flow diagram and a simplified demo ([0019](decisions/0019-home-is-the-story-builds-get-pages.md)). First build page: the bar pilot. Done when (draft): the home story page is live after Hugh's hand test; one build page is live in the new format; both pass the site check; every photo has been seen by Hugh in a preview. Replaces "an exhibit per project" and the one page or page per project question. Raised as a question for Hugh.
- A watch on aihugh.org itself once the fleet's network can reach it. Needs Hugh's yes.

## Backlog

Ordered by the priorities (landing a job first). Lanes: PRODUCT, AUTOMATE, MAINTAIN, SECURITY. Status: idea, planned, approved, built.

1. **Full copy refresh (roles and three project write ups).** PRODUCT. The page employers open is a month out of date; milestone items 1 and 2. Status: PR #4 closed unmerged; overtaken by [0019](decisions/0019-home-is-the-story-builds-get-pages.md) (issue #1).
2. **Correct the agent fleet status line.** PRODUCT. A stale claim on the page undercuts every true one; milestone item 3. Status: built and merged 11 Dec as PR #94 (the rebuild of PR #26, which was closed on 7 Dec); issue #15 done.
3. **Keep repo files off aihugh.org: redirect `/CLAUDE.md`, `/.gitignore`, `/.github/*` and `/.claude/*`, with a check that every repo file is covered.** SECURITY (SECURITY.md item 10); milestone item 5. Touches `_redirects`, so R1. Status: built and merged, PR #89 (the rebuild of PR #30, which is closed; issue #20); `approved-tonight` removed 10 Dec. The lasting alternative, a `site/` folder as the Cloudflare build output directory, is a Cloudflare setting and Hugh's call (RESEARCH.md 27 Nov). The PR updates the quoted count to 10 of 10.
4. **Commit a lockfile for tools/check-site, install with npm ci.** SECURITY (SECURITY.md item 9). Status: built and merged, PR #33, 29 Nov (issue #16, open for Hugh to close; approved-tonight removed 7 Dec).
5. **Branch protection on `main` requiring `guard` and `check-site`.** SECURITY (SECURITY.md item 1). Without it the two workflows report but cannot stop a merge. A repo setting only Hugh changes. Status: idea, waiting on Hugh.
6. **LinkedIn, resume and a short call line in the PR #4 review.** PRODUCT. Recruiters look for a way to reach Hugh (RESEARCH.md 27 Nov). Public wording, so Hugh decides in the PR #4 review session. Status: idea (proposal #25).
7. **Weekly draft of project write up updates from the other repos' STATE stories.** AUTOMATE. Stops the page drifting out of date again (VISION.md "Current"). Public wording and a new automation, so R1 and R2, never merged by the fleet. Status: idea, needs Hugh's yes (proposal #23).
8. **Weekly scheduled link check.** AUTOMATE. Runs `npm run check:online` so a dead outbound link is caught without anyone opening the page (VISION.md "Links work"). New automation and a `.github/` file, so R1 and R2. Status: planned, not approved (second guarded item tonight; issue #38).
9. **Exhibit per project.** PRODUCT. Private repos mean a stranger cannot open the code (RESEARCH.md, 24 and 26 Nov). Next milestone, needs Hugh's yes. Status: idea.
10. **Staff contest board exhibit with made up data.** PRODUCT. A game mechanic shown on the page, so Hugh designs it. Status: idea (proposal #22), with item 9.
11. **One page or a page per project.** PRODUCT. Research is thin and mixed (RESEARCH.md, 25 Nov); Hugh decides. Status: idea.
12. **Playwright 1.63.0 to 1.65.1 in `tools/check-site`.** MAINTAIN. Minor update, only `package.json` and the lockfile; GitHub's runner is the proof because the fleet shell cannot download a newer browser. Status: built and merged 30 Nov (PR #41, normal merge rules; issue #37).
13. **Dependabot version updates for `tools/check-site` (npm, weekly, no majors).** SECURITY (SECURITY.md item 8). The repo API shows `dependabot_security_updates` disabled on 29 Nov; alerts [VERIFY in settings]. Adds `.github/dependabot.yml`, so R1. Status: built 30 Nov as PR #42 "NEEDS HUGH: Dependabot version updates for the site check", now merged (issue #39, approved-tonight removed 30 Nov).
15. **Test: the site check count quoted in docs always matches `tools/check-site`.** MAINTAIN. Stops "All 9 checks passed" drifting once PR #30 makes it 10. Tests and docs only. Status: built and merged 1 Dec (PR #47, issue #46); normal merge rules.
14. **Delete branches `fleet/2026-11-25-guard-dryrun` and, once PR #26 is decided, `fleet/2026-11-27-pr15-screens`.** MAINTAIN. The fleet only deletes branches it merged, so these are Hugh's. Status: idea.

Built and merged: required docs (PR #18), html-validate 11 (PR #17), html-validate 11.23 (PR #27), site check on every PR (PR #10), lockfile and `npm ci` (PR #33).

16. **Home page leads with the bar pilot and Close-Out, and lists forward deployed engineer.** PRODUCT. Hugh, 4 Dec. Public wording about Hugh, so an unmerged "NEEDS HUGH: go live" pull request with a preview and a 2 minute phone hand test (R1 and R2). Status: built, PR #86 (rebuild of PR #64), unmerged. **On hold 10 Dec: superseded by [0019](decisions/0019-home-is-the-story-builds-get-pages.md)** ([#60](https://github.com/hughrobertson19/portfolio/issues/60), [#91](https://github.com/hughrobertson19/portfolio/issues/91)).
17. **Docs: remove names, employers and meeting dates from this public repo's docs, and add a check.** SECURITY. Decision 0007. Built and merged 5 Dec (PR #68; [#62](https://github.com/hughrobertson19/portfolio/issues/62); source [#61](https://github.com/hughrobertson19/portfolio/issues/61)).
18. **Per-application pages: an unlisted `for/<company>/` page that leads with the build that fits that company.** PRODUCT. Hugh's 4 Dec ruling ([decision 0016](decisions/0016-per-application-pages.md)); contract on [#58](https://github.com/hughrobertson19/portfolio/issues/58); not approved tonight (visible, and the pile-up rule holds; that rule is superseded by [0021](decisions/0021-no-cap-on-open-pull-requests.md), 12 Dec).

19. **Unlisted page for one application (the first per-application page).** PRODUCT. Hugh's 7 Dec request, built under decision 0016. Public wording about Hugh, so an unmerged "NEEDS HUGH: go live" pull request (R1 and R2). Status: built and merged, PR #76 ([#75](https://github.com/hughrobertson19/portfolio/issues/75)).
20. **Run CI on the Mac runner.** MAINTAIN. Same change as in the other repos; touches `.github/`, so R1. Status: superseded by [0018](decisions/0018-public-repo-ci-stays-on-github.md): CI for this public repo stays on GitHub; #74 is not open.
21. **Corrections file, golden set and shadow run.** MAINTAIN. Hugh's 7 Dec ruling, [decision 0017](decisions/0017-corrections-golden-set-shadow-run.md); the docs-update issue is [#78](https://github.com/hughrobertson19/portfolio/issues/78).


## Backlog, added 10 Dec 2026

22. **Home story page (decision 0019).** PRODUCT. Public wording and photographs about Hugh, so R1 and R2, never merged by the fleet. Idea; not built until Hugh answers the open questions in 0019 and confirms the next milestone ([#91](https://github.com/hughrobertson19/portfolio/issues/91)).
23. **A build page in the new format (flow diagram plus simplified demo), the bar pilot first.** PRODUCT. Idea; same gate as item 22.
24. **Per-application pages pitch at entry level ([0020](decisions/0020-entry-level-pitch.md)).** PRODUCT. A forward deployed engineer page may come next once the level asked is checked; no page is approved to build ([#92](https://github.com/hughrobertson19/portfolio/issues/92)).
25. **Fleet foolproofing ([#88](https://github.com/hughrobertson19/portfolio/issues/88)).** MAINTAIN. Docs part built by the Planner 10 Dec (LESSONS, TESTING, OPERATIONS, SECURITY data map, CLAUDE.md). Open: `.claude/settings.json` deny rules, a Stop hook, CI and a ruleset in one NEEDS HUGH pull request (guarded: `.claude/` and `.github/`, so not tonight's slot).

26. **First screen test in the site check (name, role line, one photo with alt text, no call to action above them, at 390 x 844).** MAINTAIN. Hugh approved 12 Dec ([#100](https://github.com/hughrobertson19/portfolio/issues/100)). Status: built and merged 12 Dec (PR #105; the first screen check prints pending until the story page has a photo); normal merge rules.

27. **Diagram tool for build pages (Mermaid CLI to static SVG, with a safety check).** MAINTAIN. Hugh approved 15 Dec ([#113](https://github.com/hughrobertson19/portfolio/issues/113)); the security and bug check passed first. Status: built 15 Dec in `tools/diagrams/`; nothing ships to the site.

## Planner notes (12 Dec 2026)

- Milestone "Current roles and recent projects live" is confirmed (#9); its 4 Dec target has passed. Lines 3 and 4 are met (PR #94 merged 11 Dec; the site check runs on every pull request). Line 5: PR #89 is now merged, so the redirects are done; where private ops notes live is still [VERIFY with Hugh] (SECURITY item 10). Lines 1 and 2 are overtaken: PR #4 closed unmerged and the home page becomes the story (0019). Hugh decides whether the date moves or the draft milestone above replaces it; the question stays on the morning call (the four-question cap is full across the repos, so no new needs-hugh issue is opened).
- Approved tonight: #100 (first screen test in the site check; Hugh, 12 Dec, 3:03pm: "yes. Approved to build"). 1 of the cap of 2. MAINTAIN, tests only, not guarded, not hard; fits milestone line 4. Contract appended to the issue: the live `index.html` has no photo and opens with the Close-Out heading [VERIFY on the rendered page], so the check ships as tested code plus a "pending, not counted" line unless the page already passes. Nothing else qualifies: every other planned issue is outside the milestone, guarded or public wording.
- Queue hygiene: no other `approved-tonight` label is open. Merged since 11 Dec: #89, #76, #42, #96, #99; roadmap statuses corrected above.
- Pile-up (superseded by [0021](decisions/0021-no-cap-on-open-pull-requests.md): the number of open NEEDS HUGH pull requests no longer limits approvals or builds): go-live pull requests waiting on Hugh are #86 (on hold under 0019) and the guarded #97 (Stop hook and deny rules, issue #88): under the four-or-more line. Guarded builds tonight: none. Hard labels: none.
- Contracts ready, not approved: #38 (weekly link check, a `.github/` file, outside the milestone), #58 (per-application pages, public wording). Proposals left for Hugh: #98, #85, #55, #54, #53, #22, #103.
- Usage: Hugh said on 11 Dec his weekly usage had just reset (Career-Business STATE); no meter was read, so the low usage rule is not applied [VERIFY].
- Access: Composio GitHub tools for every write; `git clone` of this public repo works read only.

## Planner notes (14 Dec 2026)

- Queue hygiene: `approved-tonight` removed from #16 (lockfile). It was built and merged as PR #33 on 29 Nov, `tools/check-site/package-lock.json` is on `main`, and SECURITY item 9 is ticked. #16 and #39 (built as PR #42) stay open only for Hugh to close.
- Approved tonight: none (0 of the cap of 2; no guarded item; no hard label). Every other planned issue is outside the confirmed milestone or touches a guarded path: #38 (weekly link check, adds a `.github/` workflow, AUTOMATE) and #58 (per-application pages, public wording). Their contracts are complete and ready if Hugh wants either approved. Maintenance the fleet does without an issue (html-validate 11.29.0, held a day by the dependency age rule) continues.
- The confirmed milestone ("Current roles and recent projects live", issue #9): lines 3, 4 and 5 are met; lines 1 and 2 are overtaken by [0019](decisions/0019-home-is-the-story-builds-get-pages.md). Proposed question for Hugh, not raised tonight because the four-question cap is full across the repos: confirm the draft next milestone above (home story page and the first build page) as the current one. Until he says yes, nothing visible is approved.
- Applications (Career-Business STATE changelog, 14 Dec 2026): bulk applications reuse the pages that already exist, and only the strongest application each week gets a new build. No new per-application page is approved by this plan. Decision [0016](decisions/0016-per-application-pages.md) stands.
- Contracts ready, not approved: #38, #58. Proposals left for Hugh: #98, #101, #85, #55, #54, #53, #25, #23, #22, #103.
- Go-live pull requests waiting on Hugh: #86 (home page leads with the bar pilot, on hold under 0019, working preview link per STATE) and #97 (Stop hook and deny rules, guarded, working preview link per STATE). Neither needs more work from the fleet.
- Usage: no weekly limit reading exists and nobody has said "usage low", so the low usage rule is not applied [VERIFY].
- Access: Composio GitHub tools for every write. `git clone` of this public repo works read only; `gh api` returned 403; `add_repo` is not offered to a scheduled run.
