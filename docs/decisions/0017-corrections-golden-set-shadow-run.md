# 0017 Corrections file, golden set and shadow run

Status: Accepted
Date: 2026-12-07

**Decision:** keep `docs/CORRECTIONS.md`: every time Hugh corrects a build, copy or plan, the agent logs the date, what it produced, what Hugh changed it to and the rule to carry forward in one line, the same day. Every planner run, build plan and reviewer reads it first, and a plan that repeats a logged correction fails review. Keep a golden set (a small frozen set of cases this site must get right, each with its expected result, listed in PLAYBOOK) and run every change against it before it reaches Hugh as a NEEDS HUGH pull request.

**Why:** Hugh should never have to correct the same thing twice, and a frozen set catches a change that quietly makes the site worse.

Source: Hugh by voice, 7 Dec 2026, "yes to both", recorded on issue #78. [VERIFY] the first golden cases are not yet chosen; the site check's nine lines are the obvious starting point.
