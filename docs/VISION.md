# Vision

Where aihugh.org is going. Keep this short; dated decisions live in STATE.md.

## Why it exists

aihugh.org is the page employers open to check Hugh's work before or after an application. The home page builds a personal relationship; build pages prove the work ([0019](decisions/0019-home-is-the-story-builds-get-pages.md)). Hugh is going for entry and early career roles, so pages pitch what he built and can do in the first 90 days, not leadership claims ([0020](decisions/0020-entry-level-pitch.md)). Landing a job is Hugh's number one priority (Hugh, 23 Nov 2026), so the site has to be fast, working, accessible and current before he applies anywhere. Target roles: forward deployed engineer, deployment strategist, applied AI engineer, solutions or customer engineer, implementation lead (issue #1).

## What good looks like

1. **True.** Every claim about Hugh traces to a source doc or code. A clear line between what he learned and what he built. No result that is not on record.
2. **Current.** Finished builds from Hugh's other repos (the guest page pilot, Funding Radar, the Chicago Swans app) appear as short write ups: the problem, what was built, for whom, the result on record.
3. **Shows how Hugh works.** His strength is designing the user experience and adding a game layer on top of what exists, for example the staff contest in the guest page pilot. The site shows this as a strength, backed only by built work on record (Hugh, 23 Nov 2026, issue #2).
4. **Fast and accessible.** A home page plus one page per build ([0019](decisions/0019-home-is-the-story-builds-get-pages.md)); still static, no framework, no third party scripts, the same bar on every page. Lighthouse 100 on mobile and desktop, no axe violations at phone and desktop widths in light and dark (baseline 24 Nov 2026).
5. **Links work.** Every link opens a public page.

## Never

- No private repo details, client data, client staff names or guest data. The three source repos are private: describe what was built, never link or quote internals.
- Never name a former employer critically. Which roles appear on the page is Hugh's call (Career-Business STATE, External-claim guardrails); the fleet never adds one.
- Never "Founder" for Shayke; it is "an applied learning project" with no customers.
- Wording employers read (claims, titles, project write ups) never merges from the fleet. It goes to a pull request titled "NEEDS HUGH: copy". Wording about the UX and game design strength goes there too (issue #2).
- US English and no em or en dashes on the site.

## Next steps, smallest first

1. Hugh reviews the copy refresh draft (PR #4). Drafted 24 Nov.
2. Run `tools/check-site` on every pull request with a GitHub Actions workflow (drafted 25 Nov in PR #10, waiting for Hugh).
3. After Hugh approves the copy: an exhibit per project (a screenshot or short walkthrough Hugh approves), since the code is private.
4. A watch on aihugh.org itself once the fleet's network can reach it (today it cannot; see PLAYBOOK).

## Open questions

- What do hiring managers for forward deployed and applied AI roles look for first on a portfolio page: shipped work with users, code, or write ups? (RESEARCH.md)
- One page or a page per project: answered by Hugh on 10 Dec 2026, a home page plus a page per build ([0019](decisions/0019-home-is-the-story-builds-get-pages.md)). Answered on 11 Dec 2026 (0019): the home page is a scroll of steps in time order with one sentence and one photo per step and no call to action at the top, and a build page opens with the problem the build fixes, then how it works, then the demo. Open under it: the opening line, Hugh's own sentence for each step, how the steps and photos are presented, whether a contact link sits at the end, which builds get pages first, and where the "my own time" part goes.
- Can the pilot venue be named on the site? Answered by Hugh for the unlisted page in issue #75: yes, by its name, with no staff names and no review numbers unless read live and dated on build day. On 8 Dec Hugh said the home page may name it too, with the same one dated figure line (PR #86, waiting on his hand test).
