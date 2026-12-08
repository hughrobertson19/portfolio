# 0018 CI runs on Hugh's Mac runner

Status: Accepted (takes effect when Hugh merges the pull request for issue #74)
Date: 2026-12-07

**Decision:** both workflows (`check-site.yml`, `guard.yml`) run on a self-hosted runner on Hugh's Mac, labels `self-hosted, macOS, ARM64`, not on GitHub-hosted machines. Because this repo is public, every job carries a fork guard (`if: github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository`), so a pull request from a fork is skipped, never run on the Mac. Every job and step has a `timeout-minutes` (stock macOS has no GNU `timeout`), and nothing uses the Linux-only `--with-deps`. No Homebrew tool is used, so Homebrew is not put on the path; add it if a step ever needs one. `tools/check-site/ci-workflows.test.mjs` (in `npm test`) fails if any of this drifts.

**Why:** Hugh's ruling on 7 Dec 2026, recorded on issue #74: move every repo's CI onto his Mac, starting with portfolio, and never pay for GitHub Actions minutes.

**Trade offs, on record:** GitHub recommends self-hosted runners only for private repositories, because a fork's pull request could run its code on the runner ([GitHub docs](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners)); the fork guard is the answer here. Standard GitHub-hosted runners are free for public repositories ([GitHub billing docs](https://docs.github.com/en/billing/concepts/product-billing/github-actions)), and this repo's checks ran on GitHub on 7 Dec (PR #76), so for this repo the move is about one way of working across all repos, not cost. A skipped job shows as passing (SECURITY.md item 11). Jobs queued while the Mac sleeps wait, and GitHub cancels a self-hosted job after 24 hours in the queue.

Roll back: revert the merge commit.
