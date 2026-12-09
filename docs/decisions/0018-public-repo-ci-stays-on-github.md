# 0018 Public repo checks stay on GitHub's machines, never on Hugh's Mac

Status: Accepted
Date: 2026-12-08

## Decision

This repo is public, so its checks (`check` and `guarded-paths`) run only on GitHub-hosted runners. It never gets a self-hosted runner on Hugh's Mac. Private repos keep running their checks on the Mac (Hugh, 25 Nov). PR #81 (move CI to the Mac) is closed and must not be rebuilt.

Security comes first for this repo (Hugh, 8 Dec 2026): a public repo must never expose his machine or his information.

- No self-hosted runner, ever.
- Workflows keep a top-level `permissions:` block with the least access they need, and never use `pull_request_target`.
- No secrets, tokens or private data in the repo or in workflow logs.
- Settings > Actions > General: "Require approval for all external contributors" for fork pull requests (Hugh sets this; agents never change repo settings).

## Why

GitHub-hosted runners are free for public repos, so the Mac saves no money here. GitHub advises self-hosted runners only for private repos: anyone can open a pull request on a public repo, and a runner on Hugh's Mac could run a stranger's code next to his email, banking and Claude sessions.

## Source

Hugh, 8 Dec 2026, closing comments on PR #81 and issue #74 (they call this record 0019; it is 0018, the next free number on main); PR #81 body (GitHub docs on self-hosted runners and Actions billing).
