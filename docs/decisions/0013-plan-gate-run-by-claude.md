# 0013 Plan gate, run by Claude, not Hugh

Status: Accepted
Date: 2026-11-29

## Decision

Hugh no longer approves build plans. Every build, in a fleet run or an attended Claude Code session, follows this gate:

1. Plan first: files to change, approach, tests written before code, risks. Post it as a comment on the issue (or in the session's plan file).
2. A fresh Sonnet reviewer that did not write the plan checks it against the issue's acceptance criteria, docs/VISION.md, docs/ROADMAP.md, docs/decisions/, docs/SECURITY.md and the guards, and answers PASS or FAIL with reasons. At most two revisions.
3. PASS means build. Hugh is asked only when the plan touches a guard (public employer facing wording, personal data, secrets, sending messages, a new paid tool, VISION or a milestone) or still fails after two revisions: label `needs-hugh` with one question, recommended answer first, and move on.
4. After the build: the site check, a separate code reviewer, and the ship rules unchanged (R1 and R2; copy changes stay "NEEDS HUGH: copy"). Every go-live pull request carries a "Hand test (2 minutes, phone)" list of up to 5 numbered steps, each saying what Hugh taps and what he should see, plus the preview link.
5. The run writes its own report to docs/STATE.md and the Done log, so Hugh never pastes a summary back.

## Why

Hugh wants the fleets to move without waiting on him, and to spend his attention only on guarded work and on seeing the result.

## Source

Hugh, Today chat, 29 Nov 2026 (issue #36).
