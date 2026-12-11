# Security

How this repo stops an unattended run from shipping a guarded change, and what to harden next. Ranked: most protection for the least effort first. Ticked items are in the repo; the rest wait for Hugh or a later issue.

## Guarded paths

`index.html`, `og.png`, `_redirects`, `.github/`, `.claude/`. A change to any of them goes to a pull request titled "NEEDS HUGH: ..." and only Hugh merges it.

## Hardening list

1. [ ] **Branch protection on `main`** (Hugh sets this in repo settings; the fleet never changes settings). Require a pull request, require the `guard` and `check-site` checks to pass, and block force pushes and deletion. Without it the two workflows below report but cannot stop a merge.
2. [x] **Guard workflow** (`.github/workflows/guard.yml`, issue #8). Fails any pull request that changes a guarded path unless the title starts with "NEEDS HUGH:". Renames count on both sides, unusual file names are read intact, and it runs again when the title is edited.
3. [x] **Site check on every pull request** (`.github/workflows/check-site.yml`, issue #8). Runs `tools/check-site` (HTML, accessibility, interaction, links, size budgets) and the guard hook tests.
4. [x] **PreToolUse hook** (`.claude/hooks/block-risky.mjs`, issue #8). Exits 2, so Claude Code refuses the command, on deploys, publishes, database migrations or pushes, pushes to `main` (including `git -C <dir> push`, `--all` and `--mirror`), force pushes, `gh pr merge`, writes to repo contents or refs through `gh api`, and calls to the branch protection or rulesets API. If it cannot read its input it blocks. Tested by `node --test .claude/hooks/block-risky.test.mjs` (53 cases).
5. [x] **Permission deny rules** (`.claude/settings.json`, issue #8). Deny pushing to `main`, force pushes, `gh pr merge`, the branch protection and rulesets API, editing `.claude/` or `.github/`, and reading `.env` files. Since issue #88 they also deny reading any `secrets/` folder and any `.pem` or `.key` file; a `Read` deny also blocks Edit and Write on the same path (Claude Code permissions page, read 11 Dec 2026). Pushes to `main` stay under deny, which is stricter than the ask rule issue #88 names. Bash rules match by prefix, so a reworded command can slip past them; the hook above is the stronger guard for commands.
6. [x] **Actions pinned to a commit** (both workflows) with read only `contents` permission and no saved git credentials, so a moved tag or a step cannot write to the repo.
7. [x] **Secret search every night** (PLAYBOOK, Every night, step 4). A find stops the run: no push, an issue titled "SECURITY: secret found" with the file path only.
8. [ ] **Dependabot.** Version updates are configured in `.github/dependabot.yml` (issue #39): npm in `tools/check-site`, checked weekly, at most 2 open pull requests, majors ignored (the nightly `npm outdated` still finds them and they become issues). Patch and minor updates merge under the normal rules. Alerts are on (Career-Business STATE, 24 Nov 2026) [VERIFY in repo settings], and security updates are a repo setting only Hugh changes; this box is ticked when Hugh confirms both.
9. [x] **Lockfile for `tools/check-site`** (`tools/check-site/package-lock.json`, issue #16). CI installs with `npm ci`, so it gets the exact tree that was checked, down to every sub dependency, and fails if `package.json` asks for anything the lockfile does not pin.
10. [ ] **This repo holds only public material** (milestone item 5). Private operations notes belong in a private repo [VERIFY with Hugh, decision due Mon 30 Nov]. Since issue #20, `_redirects` also sends `/CLAUDE.md`, `/.gitignore`, `/.github/*` and `/.claude/*` home, and the site check's "repo files" line fails if any tracked file outside the site has no `_redirects` rule.

11. [x] **Stop hook runs the tests** (`.claude/hooks/stop-tests.mjs`, issue #88). Before a Claude Code turn that changed files can end, the hook runs `npm test` in `tools/check-site` (240 second limit) and, if it fails, times out or `node_modules` is missing, asks Claude to keep going with the failing test names and the last 30 lines of output. A session that changed nothing stops at once. Tested by `node --test .claude/hooks/stop-tests.test.mjs` (14 cases), which CI runs with the guard hook tests.

## Data map (issue #88)

This repo is public and holds no personal data: no client data, guest data, staff names, contact details or private repo internals ([0007](decisions/0007-public-material-only.md), [0015](decisions/0015-public-docs-name-nobody.md)). The notes scan in `npm test` (`doc-privacy.mjs`) checks the notes for emails, phone numbers, LinkedIn profile links and named meetings. Photographs of people are supplied by Hugh from a private folder and are never committed before he has seen them in a preview ([0019](decisions/0019-home-is-the-story-builds-get-pages.md)). Personal data anywhere else (the Tasks sheet, the Career-Business STATE) never enters this repo, its logs or its issues.

## Limits

- The hook and deny rules only apply to Claude Code sessions that load this repo's `.claude/settings.json`. Work done through other tools (for example a GitHub connector) is covered only by the workflows and branch protection.
- The Edit and Read deny rules cover Claude Code's file tools only. A shell command (for example `sed -i` on a workflow, or `cat .env`) is not stopped by them.
- The hook cannot tell which branch a bare `git push` goes to, so it does not block one made while on `main`.
- The Stop hook checks once per stop. After it blocks, the next stop goes through without a second run, so a fix is not checked again by the hook; the `check` job on the pull request is. If its input cannot be read it lets the stop through, unlike the command guard, because a Stop hook that fails closed could trap a session.
- The secrets rules, like the `.env` rules, cover Claude Code's file tools only; the repo holds no such file today (decision 0007).
- Under `pull_request`, a pull request runs its own copy of `guard.yml`, so a pull request that edits or deletes the guard can pass itself. The guard checks the title, not who wrote it. Branch protection with a required review (item 1) is what keeps the merge in Hugh's hands.
