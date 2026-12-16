# diagrams

Draws a build page flow diagram from a few lines of Mermaid text into a small static SVG, at build time, on a developer machine (issue #113, decision 0019). The SVG is committed and served like any picture; no Mermaid code ever ships to aihugh.org.

## Why

Build pages (decision 0019) each need a flow diagram. Writing the diagram as text keeps it short, reviewable in a pull request and easy to change; drawing it by hand for every page is slow. Mermaid is MIT licensed and widely used, and it runs only here, never in a visitor's browser.

## Run it

```
cd tools/diagrams
npm ci                                   # install scripts are off (.npmrc), so no browser is downloaded
export PUPPETEER_EXECUTABLE_PATH=<path to Chrome or Chromium>
node render.mjs diagram.mmd diagram.svg  # draws, then checks; an unsafe or oversized file is deleted
npm test                                 # 30 tests; the real render test skips, with a message, without Chrome
```

These tests run by hand. They are not in CI, because `.github/` is a guarded path.

## What every SVG must pass

`svg-safety.mjs` (`checkSvg`) rejects a file with a script, an event handler attribute, a `foreignObject`, an iframe, embed, object, image, set or animate element, a CSS `@import`, a link or `url()` that points outside the file, or more than 30,000 bytes. `render.mjs` runs it on every file it draws and deletes any file that fails. Settings in `mermaid.json`: neutral theme, the system font stack, labels as plain SVG text (no HTML labels), strict security level. Fonts are not embedded: with them the sample was 197 KB, without them about 12.6 KB.

## Security check before adoption (15 Dec 2026, issue #113)

Exact tree: mermaid-cli 12.2.0, mermaid 12.4.1, puppeteer and puppeteer-core 25.19.0, dompurify 3.5.1, katex 0.18.10, all pinned in `package-lock.json`.

| # | Item | Result |
|---|---|---|
| 1 | Known advisories | PASS: OSV lists none for any of the six exact versions; the newest Mermaid advisories (Aug 2026) were fixed in 11.16.1 |
| 2 | `npm audit` | PASS: 0 vulnerabilities |
| 3 | Maintainers and install scripts | PASS for provenance and install scripts: SLSA provenance on mermaid-cli and mermaid; puppeteer's Chrome download never runs (`ignore-scripts=true`). `npm audit signatures`: NOT RUN (network blocked the signing service) [VERIFY on the Mac] |
| 4 | Open critical bugs | PASS: 3 open mermaid-cli issues match crash or hang; none is a security or data loss bug, and none affects drawing a simple flowchart to SVG |
| 5 | Licence | PASS: MIT, MIT, Apache-2.0 |
| 6 | Exact pin | PASS: `12.2.0` and `25.19.0`, no ranges |

Dependabot does not watch this folder (its config is in `.github/`, a guarded path). The nightly fleet run checks it with `npm audit` and `npm outdated` instead.
