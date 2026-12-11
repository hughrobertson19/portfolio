# 0009 One static page, checked before every merge

Status: Accepted
Date: 2026-11-24

## Decision

The site stays one static page (`index.html` with inline CSS and JS, plus `og.png`): no build step, no framework, no third party scripts, no trackers. Every change passes the one command site check (`npm run check` in `tools/check-site`, 10 of 10) before it merges: valid HTML, no axe violations at 390 and 1280 px in light and dark, every diagram button works, every anchor resolves, and size budgets hold. Lighthouse scored 100 on mobile and desktop at the 24 Nov 2026 baseline, which is the goal (docs/VISION.md); a score below 90 is a fault to fix that night (docs/PLAYBOOK.md, Every night, step 3).

**Amended 4 Dec 2026 by [0016](0016-per-application-pages.md):** the site also serves `close-out/` (live since 4 Dec, PR #56) and will serve unlisted `for/<company>/` pages; the home page stays the single listed page, and the site check still covers it (folded from issue #59).

## Why

Hugh wants the page fast, working and current before he applies anywhere (fleet portfolio scheduled task, PRIORITY, 23 Nov 2026; docs/VISION.md "Why it exists").

## Source

Hugh, fleet portfolio scheduled task (PRIORITY: fast, working and current, 23 Nov 2026); docs/VISION.md "Fast and accessible"; README "Checks"; issue #5 (site check, merged in PR #6).
