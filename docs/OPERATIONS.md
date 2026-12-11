# Operations

What runs without Hugh, in the three states of the Automation Plan (Hugh's cross-business document, the source of truth for this): **Automated** (runs and finishes with no one), **Half** (a fleet or script does the work, Hugh decides or hand tests), **Manual** (Hugh does it). Updated by the Planner, 10 Dec 2026 (issue [#92](https://github.com/hughrobertson19/portfolio/issues/92)). A new recurring job gets a row here the day it is built.

| Job | What runs | State | Who finishes it |
|---|---|---|---|
| Per-application page for each application | The fleet builds the unlisted `for/<company>/` page from the build that fits ([0016](decisions/0016-per-application-pages.md)); recorded as Half on 10 Dec | Half | Hugh hand tests on his phone and deploys |
| Site check on every pull request and on pushes to `main` | `.github/workflows/check-site.yml` runs `tools/check-site` | Automated | Blocks a merge only once branch protection requires it (SECURITY item 1, Hugh's setting) |
| Guarded path check on pull requests | `.github/workflows/guard.yml` fails a change to a guarded path unless the title starts with "NEEDS HUGH:" | Automated | Hugh merges guarded work |
| Nightly fleet run | Checks, dependency and secret search, up to two builds to a branch, a STATE entry ([PLAYBOOK](PLAYBOOK.md), Every night) | Half | Hugh merges anything guarded or visible |
| Deploy | Cloudflare Pages deploys `main` to aihugh.org on a push; deploy window 11:00pm to 6:00am Chicago ([0010](decisions/0010-deploy-window.md)) | Half | Hugh says yes to the merge (R2) |
| Hand test of a go live pull request | The pull request carries a "Hand test (2 minutes, phone)" list | Manual | Hugh, by voice on his morning walk |
| After deploy check (home page 200, `/docs/STATE.md` 302 to `/`) | The next night run | Half | Fleet reports it in STATE |
| Weekly link check of the live page | Not built ([#38](https://github.com/hughrobertson19/portfolio/issues/38)); nobody runs `check:online` on a schedule today | Manual | Hugh |
| Weekly draft of project write up updates | Not built (idea, [#23](https://github.com/hughrobertson19/portfolio/issues/23)) | Manual | Hugh |
