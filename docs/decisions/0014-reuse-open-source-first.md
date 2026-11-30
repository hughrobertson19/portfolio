# 0014 Reuse open source before building

Status: Accepted
Date: 2026-11-29

## Decision

Before each build, spend up to 10 minutes looking for a well maintained open source library or tool that already does the job, and use it when it fits. The pull request body records what was found: name, link, licence, last release, stars or downloads, and why it was used or not. Rules for anything used:

- Permissive licences only (MIT, Apache-2.0, BSD, ISC). No GPL or AGPL in shipped code without Hugh's yes.
- Actively maintained: a release or commit in the last 6 months.
- No known open security advisories.
- Pinned to an exact version and recorded in the lockfile.
- A new dependency in a guarded area goes to a "NEEDS HUGH" pull request (R1).

Each night's Learn step may also scan for open source tools that would replace something already built, and file one proposal issue when it would save real time.

## Why

Writing less code means less to maintain and fewer new bugs; a well kept package is usually safer than a hand rolled one.

## Source

Hugh, Today chat voice, 29 Nov 2026 (issue #35).
