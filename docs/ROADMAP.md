# Roadmap

The plan for aihugh.org. The Planner and Hugh own this file; the fleet builds only from approved-tonight issues or planned issues inside the current milestone below. Next milestones need Hugh's yes before any work starts. Ship rules: [R1 guarded builds](decisions/0001-guarded-builds.md), [R2 go live and visual review](decisions/0002-go-live-and-visual-review.md), [R3 usage low](decisions/0003-credits-low.md). How a build runs: [plan gate](decisions/0013-plan-gate-run-by-claude.md) and [reuse first](decisions/0014-reuse-open-source-first.md).

## Current milestone (confirmed by Hugh, 24 Nov 2026, issue #9)

**Current roles and recent projects live.** Target: Fri 4 Dec 2026.

Done when:

1. Pull request 4 is reviewed by Hugh and merged or replaced.
2. The page lists the current target roles and the recent projects.
3. The line saying the agent fleet is paused is corrected.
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

- An exhibit per project (a screenshot or short walkthrough Hugh approves), since the source repos are private (VISION.md). Needs Hugh's yes.
- A watch on aihugh.org itself once the fleet's network can reach it. Needs Hugh's yes.

## Backlog

Ordered by the priorities (landing a job first). Lanes: PRODUCT, AUTOMATE, MAINTAIN, SECURITY. Status: idea, planned, approved, built.

1. **Full copy refresh (roles and three project write ups).** PRODUCT. The page employers open is a month out of date; milestone items 1 and 2. Status: built, PR #4, waiting for Hugh (issue #1).
2. **Correct the agent fleet status line.** PRODUCT. A stale claim on the page undercuts every true one; milestone item 3. Status: built, PR #26, waiting for Hugh (issue #15).
3. **Keep repo files off aihugh.org: redirect `/CLAUDE.md`, `/.gitignore`, `/.github/*` and `/.claude/*`, with a check that every repo file is covered.** SECURITY (SECURITY.md item 10); milestone item 5. Touches `_redirects`, so R1. Status: built, PR #30, not merged (issue #20). The lasting alternative, a `site/` folder as the Cloudflare build output directory, is a Cloudflare setting and Hugh's call (RESEARCH.md 27 Nov). After a merge, decision 0009 needs "9 of 9" changed to 10 of 10.
4. **Commit a lockfile for tools/check-site, install with npm ci.** SECURITY (SECURITY.md item 9). Status: built and merged, PR #33, 29 Nov (issue #16, open for Hugh to close).
5. **Branch protection on `main` requiring `guard` and `check-site`.** SECURITY (SECURITY.md item 1). Without it the two workflows report but cannot stop a merge. A repo setting only Hugh changes. Status: idea, waiting on Hugh.
6. **LinkedIn, resume and a short call line in the PR #4 review.** PRODUCT. Recruiters look for a way to reach Hugh (RESEARCH.md 27 Nov). Public wording, so Hugh decides in the PR #4 review session. Status: idea (proposal #25).
7. **Weekly draft of project write up updates from the other repos' STATE stories.** AUTOMATE. Stops the page drifting out of date again (VISION.md "Current"). Public wording and a new automation, so R1 and R2, never merged by the fleet. Status: idea, needs Hugh's yes (proposal #23).
8. **Weekly scheduled link check.** AUTOMATE. Runs `npm run check:online` so a dead outbound link is caught without anyone opening the page (VISION.md "Links work"). New automation and a `.github/` file, so R1 and R2. Status: planned, not approved (second guarded item tonight; issue #38).
9. **Exhibit per project.** PRODUCT. Private repos mean a stranger cannot open the code (RESEARCH.md, 24 and 26 Nov). Next milestone, needs Hugh's yes. Status: idea.
10. **Staff contest board exhibit with made up data.** PRODUCT. A game mechanic shown on the page, so Hugh designs it. Status: idea (proposal #22), with item 9.
11. **One page or a page per project.** PRODUCT. Research is thin and mixed (RESEARCH.md, 25 Nov); Hugh decides. Status: idea.
12. **Playwright 1.63.0 to 1.65.1 in `tools/check-site`.** MAINTAIN. Minor update, only `package.json` and the lockfile; GitHub's runner is the proof because the fleet shell cannot download a newer browser. Status: built and merged 30 Nov (PR #41, normal merge rules; issue #37).
13. **Dependabot version updates for `tools/check-site` (npm, weekly, no majors).** SECURITY (SECURITY.md item 8). The repo API shows `dependabot_security_updates` disabled on 29 Nov; alerts [VERIFY in settings]. Adds `.github/dependabot.yml`, so R1. Status: built 30 Nov, PR #42 "NEEDS HUGH: Dependabot version updates for the site check", waiting for Hugh; never merged by the fleet (issue #39, approved-tonight removed 30 Nov).
15. **Test: the site check count quoted in docs always matches `tools/check-site`.** MAINTAIN. Stops "All 9 checks passed" drifting once PR #30 makes it 10. Tests and docs only. Status: approved tonight, 1 Dec (issue #46); normal merge rules.
14. **Delete branches `fleet/2026-11-25-guard-dryrun` and, once PR #26 is decided, `fleet/2026-11-27-pr15-screens`.** MAINTAIN. The fleet only deletes branches it merged, so these are Hugh's. Status: idea.

Built and merged: required docs (PR #18), html-validate 11 (PR #17), html-validate 11.23 (PR #27), site check on every PR (PR #10), lockfile and `npm ci` (PR #33).

16. **Home page leads with the bar pilot and Close-Out, and lists forward deployed engineer.** PRODUCT. Hugh, 4 Dec. Public wording about Hugh, so an unmerged "NEEDS HUGH: go live" pull request with a preview and a 2 minute phone hand test (R1 and R2). Status: approved tonight, set by Hugh ([#60](https://github.com/hughrobertson19/portfolio/issues/60)).
17. **Docs: remove names, employers and meeting dates from this public repo's docs, and add a check.** SECURITY. Decision 0007. Approved tonight, normal merge rules ([#62](https://github.com/hughrobertson19/portfolio/issues/62); source [#61](https://github.com/hughrobertson19/portfolio/issues/61)).
18. **Per-application pages: an unlisted `for/<company>/` page that leads with the build that fits that company.** PRODUCT. Hugh's 4 Dec ruling ([decision 0016](decisions/0016-per-application-pages.md)); contract on [#58](https://github.com/hughrobertson19/portfolio/issues/58); not approved tonight (visible, and the pile-up rule holds).

## Planner notes (4 Dec 2026)

- Milestone "Current roles and recent projects live" is confirmed (#9), target Fri 4 Dec (today). Item 4 is met. Close-Out is live one level down (merged 4 Dec per the issue #59 note); items 1, 2, 3 and 5 still wait on Hugh: PR #4, PR #26, PR #30 (and PR #42 Dependabot). Hugh decides at the close-out whether the date moves. When PRs #4, #26 and #30 are decided, the planner proposes the next milestone.
- Approved tonight (2, one by the planner): #60 (home page leads with the pilot and Close-Out; Hugh's, guarded public wording, unmerged NEEDS HUGH go live pull request) and #62 (docs scrub, SECURITY, planner). Hard labels: none.
- Queue hygiene: no approved-tonight issue has a pull request.
- Pile-up check: four NEEDS HUGH pull requests wait (#4, #26, #30, #42). #60 is Hugh's own request; the planner adds no other visible item.
- Docs are public: this note names no person or employer on purpose (decision 0007, [decision 0015](decisions/0015-public-docs-name-nobody.md)).
- Needs Hugh as issues: none.
- Usage: the 3 Dec 22:05 Usage check was not readable, so the low-usage rule is not applied.
- Access: Composio GitHub tools (`mcp__claude-code-remote__add_repo` is not in the session; no existing checkout).
