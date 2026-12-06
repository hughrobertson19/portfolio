# Operations

Every recurring job in the business, newest ruling wins. One row per job: who does it today, whether it runs without Hugh, and the issue that moves it one step closer to running itself. The aim (Hugh, 25 Nov 2026): Hugh sells in person by day; everything else runs in the background and reaches him as a yes or no.

Hugh's two gates never move: he approves what gets built, and nothing a venue, guest or staff member sees goes live or gets sent without his hand test or his approval of the exact text.

## Selling

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Prepare the next venue (brief, baseline, proposed never-sell list) | Nightly, one venue | A scheduled drafts-only job, to Hugh's Drive | Yes (from 2 Dec 2026) | Hugh reads the brief before a visit |
| Visit and pitch a venue | Weekday afternoons | Hugh, in person | No, and it should not | None: this is the job the rest exists to free up |
| Log the visit (what the venue has and lacks, photos) | After each visit | Hugh debriefs by voice, Claude writes the record | Partly | [HUGH TO CONFIRM] a fixed debrief form |
| Follow up after a visit | Per visit | Claude drafts, Hugh approves and sends | Partly | Daily approval batch (decision 2026-11-28, email and text rules) |
| Selling beyond the first owner's venues | Parked until after the 15 Dec review | Nobody | Parked | decision 2026-11-25, selling parked |

## Onboarding a venue

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Collect what the venue must supply (links, logo, staff first names, who gets notes) | Once per venue | Hugh, one meeting, from a printed pack | No | Intake form that sets up venue two (ROADMAP, R4c) |
| Create the venue's page and settings | Once per venue | Hugh with `npm run new-venue`, then the fleet | Partly | Intake form output feeds `new-venue` |
| Set up the counts sheet and the note relay in the venue's or our Google account | Once per venue | Hugh, by hand, from MORNING.md | No | [HUGH TO CONFIRM] one script that creates both |
| Get our own user on the venue's POS and listings | Once per venue or group, at the setup visit | Hugh asks once for the named Toast access pack at every venue in the group, the venue grants | No | The venue has to grant it; record which permissions are confirmed (decision 2026-12-02, Toast access pack) |
| Go-live check (every printed code read back, page and counts answer) | Before go-live and after each reprint | `npm run check-live`, then Hugh scans three by phone | Partly | Runs in the deploy workflow (issue 69) |
| Design the venue's page from its own brand | Once per venue, redone between seasons | Claude drafts three directions, Hugh picks | Partly | Season Two design (issue 93); then a reusable DESIGN.md per venue |

## Printing and the staff card kit

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Make the print files (card board, manager list, table and receipt codes) | Once per venue, then on staff changes | The build writes them; Hugh checks the proof | Partly | None open |
| Order, laminate and hang | Once per venue | Hugh, by hand | No | [HUGH TO CONFIRM] a print shop that ships to the venue |
| Reprint when staff join or leave | As needed | A manager tells Hugh; Hugh reprints | No | A manager form that adds a name to a spare card (idea) |

## Staff training and the monthly contest

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Launch briefing (rules, prizes, how to offer the card) | Each season start | Hugh: one email to everyone, then individual texts | No | Fleet drafts both from the rulebook; Hugh sends |
| Set the month's team goal and prizes | Monthly, by the venue's managers | The managers tell Hugh; Hugh edits config | No | Goal from the venue's `cup.json` (issue 56) |
| Scoreboard during the month | Weekly | Hugh runs `npm run cup-report` by hand | No | Scheduled draft once the report rework merges (issue 56) |
| Confirm loyalty sign-ups against the POS | Weekly and at month end | Hugh exports from the POS by hand; the tool checks | No | Issues 81 and 82; an export with no hands is [VERIFY] possible |
| Fairness checks (odd patterns, taps against new reviews) | Nightly and weekly | Nobody yet | No | Issues 73 and 49 |
| Month-end sheet, manager signs, prizes paid through the venue's payroll | Monthly | Hugh prepares, a manager signs, the venue pays | No | Month-end report from the same tool (issue 56) |
| Season rollover at 4am on the 1st | Monthly | Counting rolls over by itself; Hugh hides last month's tabs by hand | Partly | [HUGH TO CONFIRM] a rollover script |
| Changes to rules, scoring or what people see | Only between seasons | Hugh rules, the fleet builds, Hugh hand-tests | By design, no | PLAYBOOK, Rules that bind every change |

## Numbers for the venue

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Weekly numbers to the venue's managers | Weekly | Built as a script, run by hand, not yet sent to anyone | No | Issue 95, then the scheduled Monday draft and "Approve send" row (ROADMAP, R4b) |
| Monthly results text (headline numbers and the PDF link) to the owner and the venue's managers; for the owner, the one message they get | Monthly, on the 1st | Nobody yet | No | Issue 94 (owner contact rhythm) and decision 2026-12-02 (Cup feel, winner poster) |
| Before and after numbers for each venue (reviews, sign-ups, turnover) | At the start and end of each season | Hugh and Claude read them live | No | Success bar report (ROADMAP 6f) |
| Early warning when a venue's taps or sign-ups drop | Weekly | Nobody yet | No | Issue 92 |
| Mid-season review with the owner | Once per season | Hugh, in person | No, and it should not | None |

## Guest notes and alerts

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Pass a guest's note to the managers | Every note | The note relay emails the managers and Hugh | Yes (email, from 1 Dec 2026) | Texts to the manager on shift once the text service is verified (issue 77, pull request 20) |
| Keep the Workwalk copy of notes (no contact details) | Every note | The note relay | Yes | A monthly "what your guests told you" page (idea) |
| Text consent from managers | Once per manager | Hugh, a signed form at the venue | No | Issue 25 (a join page that is also the opt-in) |

## Billing

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Venue terms signed | Once per venue | Not written yet | No | [HUGH TO CONFIRM] who drafts them; nothing is billed before the 15 Dec review |
| Invoice and collect | Annual by default (not yet ruled), monthly on request | Not set up | No | Payment provider account, then one invoice template |
| Record every dollar in or out | Same day | Claude adds one row to the money inbox | Partly | None open |
| Sales rep commission | Per sale | Nobody yet (no reps) | No | decision 2026-11-29, sales reps |

## Support

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| A manager reports a problem | As it happens | They text Hugh | No | [HUGH TO CONFIRM] one support address, read by a daily job that drafts the reply |
| Know the page or the counts stopped before the venue does | All day | Nightly checks only | Partly | Issue 6 (daytime alert) |
| A broken thing fixed | As needed | The fleet builds; a fix can go live any day on Hugh's DEPLOY | Partly | Issue 69 (deploy on DEPLOY with rollback) |

## Building and keeping it running

| Job | How often | Who does it today | Runs without Hugh? | Next step |
|---|---|---|---|---|
| Turn Hugh's decisions into issues and docs | Nightly | The Planner | Yes | None |
| Build, test and review | Nightly, three waves | The fleet | Yes, up to the pull request | Fleet method v3 (issue 88) |
| Hand test and DEPLOY | Daily close-out | Hugh, on his phone | No, by design | Keep each hand test to two minutes |
| Dependencies, secrets and security checks | Nightly | The fleet | Yes | SECURITY.md, hardening list |
| Research best practice | Nightly | The fleet, into RESEARCH.md | Yes | None |
