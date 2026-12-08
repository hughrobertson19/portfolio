# 0016 Per-application pages

Status: Accepted
Date: 2026-12-04

**Decision:** Each application gets an unlisted page, `for/<company>/`, that leads with the build aimed at that company's real problem; the role type sets the rest. Only the strongest application each week gets a new build; the others reuse and reframe existing builds. Decision 0009 (one static page) is amended: the site also has `close-out/` and will have these unlisted pages; the home page stays the single listed page.

**Path note (issue #75):** the first page lives at `for/axon/`, kept out of search by a meta robots `noindex` and a `_headers` rule for `/for/*` (RESEARCH.md, 6 Dec), and linked from no other page.

**Why:** The same page for every employer wastes the best-fitting work.

Source: Hugh, 4 Dec 2026, [#58](https://github.com/hughrobertson19/portfolio/issues/58) and [#59](https://github.com/hughrobertson19/portfolio/issues/59).
