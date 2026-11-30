# 0003 When the weekly usage limit runs low, this repo does maintenance and security only (R3)

Status: Accepted
Date: 2026-11-25 (reworded 2026-11-29)

## Decision

The fleets spend the Max plan's weekly usage limit, not the US$200 of monthly API credits. A fleet never buys credits and never turns on auto reload. If the latest "Usage check" line (Career-Business STATE) shows under 25% of the weekly limit left, this repo approves and builds MAINTAIN and SECURITY items only, removes any `hard` label, and the run says so in its report and Done log row. If no Usage check line is on record, this rule does not apply.

## Why

Other fleets carry nearer term income work and keep building when usage is low (guest-pages and funding-radar); this repo can wait a few days without harm.

## Source

Hugh, Today chat, 25 Nov 2026 (8:37pm to 9:33pm ET), as recorded in the Planner scheduled task ("Hugh's overnight rulings", R3). Reworded 29 Nov 2026 by Hugh's ruling that replaces the 25 Nov credit wording (the file name keeps "credits" so existing links still work).
