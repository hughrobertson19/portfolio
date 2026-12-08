// Tests for the unlisted company page at /for/axon/ (issue #75, decision 0016).
// Run from this folder: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { HtmlValidate } from "html-validate";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.SITE_DIR || join(here, "..", ".."));
const PAGE = "for/axon/index.html";
const URLPATH = "/for/axon/";
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".mp4": "video/mp4",
};
const JARGON = /\b(pipeline|evals?|extraction|LLMs?)\b/i;
const OTHER_BUILDS = /\b(Rounders|Shayke|lead pipeline|agents?)\b/i;
const html = () => readFileSync(join(root, PAGE), "utf8");

let server, base, browser;
before(async () => {
  server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = normalize(join(root, path));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!file.startsWith(root + sep) || !existsSync(file)) return res.writeHead(404).end("not found");
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

test("the page file exists", () => {
  assert.ok(existsSync(join(root, PAGE)), `${PAGE} is missing`);
});

test("phone 390x844: headline, summary and both buttons above the fold, nothing else", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + URLPATH);
  for (const sel of ["h1", "#summary", "#co-demo", "#co-watch"]) {
    const box = await page.locator(sel).first().boundingBox();
    assert.ok(box, `${sel} is missing`);
    assert.ok(box.y >= 0 && box.y + box.height <= 844, `${sel} is below the fold (${box.y + box.height})`);
  }
  const fold = await page.evaluate(() => {
    const out = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      const el = n.parentElement;
      if (b.height && b.top < 844 && el.closest("details:not([open])") === null && getComputedStyle(el).visibility !== "hidden") out.push(n.textContent);
    }
    return out.join(" ");
  });
  assert.doesNotMatch(fold, OTHER_BUILDS, "another build shows above the fold");
  assert.doesNotMatch(fold, JARGON, "jargon above the fold");
  await page.close();
});

test("noindex in the page and in _headers for /for/*", () => {
  assert.match(html(), /<meta name="robots" content="noindex[^"]*">/);
  const headers = readFileSync(join(root, "_headers"), "utf8");
  assert.match(headers, /^\/for\/\*\s*\n\s+X-Robots-Tag: noindex/m);
});

test("no other page links to it", () => {
  const files = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      if (["node_modules", ".git"].includes(f)) continue;
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p);
    }
  };
  walk(root);
  for (const f of files) {
    if (relative(root, f) === PAGE) continue;
    assert.doesNotMatch(readFileSync(f, "utf8"), /for\/axon/, `${relative(root, f)} links to the page`);
  }
});

for (const width of [390, 1280]) {
  test(`${width}px: demo, video and poster load with no console errors`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + URLPATH);
    for (const src of await page.locator("video source, video[poster]").evaluateAll((els) => els.map((e) => e.getAttribute("src") || e.getAttribute("poster")))) {
      const r = await page.request.get(new URL(src, page.url()).href);
      assert.equal(r.status(), 200, `${src} did not load`);
    }
    await page.click("#co-watch");
    await page.click("#co-demo");
    await page.waitForLoadState("load");
    assert.match(page.url(), /\/close-out\/$/);
    await page.waitForTimeout(500);
    assert.deepEqual(errors, []);
    await page.close();
  });
}

test("Built and Next look different, and Next says not built", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + URLPATH);
  const styles = await page.evaluate(() => ["#built", "#next"].map((s) => getComputedStyle(document.querySelector(s)).borderStyle));
  assert.notEqual(styles[0], styles[1]);
  const next = await page.locator("#next").innerText();
  assert.match(next, /not built/i);
  assert.doesNotMatch(next, /\b(stored|saved|database|log of)\b/i, "Next box describes storage");
  assert.doesNotMatch(next, /No photo taken/i);
  await page.close();
});

test("More builds starts closed", async () => {
  const page = await browser.newPage();
  await page.goto(base + URLPATH);
  const d = page.locator("details#more");
  assert.equal(await d.count(), 1);
  assert.equal(await d.getAttribute("open"), null);
  assert.match(await d.locator("summary").innerText(), /More builds/);
  await page.close();
});

test("copy rules: no dashes, no banned phrases, no numbers claimed for reviews", () => {
  const text = html().replace(/<style[\s\S]*?<\/style>/, "").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /[–—]/, "en or em dash");
  assert.doesNotMatch(text, /customer success|guilty pleas?|Draft One|\bCPD\b|Founder|SwipeBy/i);
  // Hugh 7 Dec: review numbers only as one line with a count read and dated the same day (read 8 Dec 2026).
  const undated = text.replace(/Since launch on [\s\S]*?\(read \d{1,2} \w+ \d{4}\)\./, "");
  assert.doesNotMatch(undated, /\b\d+(\.\d)? (to|->) \d+(\.\d)?\b/, "a before and after figure without a read date");
  assert.doesNotMatch(text, /\b(reward(ed|s)? for (a )?reviews?|paid for reviews?|only happy|filter(ed)? reviews?)\b/i, "review incentive or gating wording");
  assert.match(text, /reminders, never claims/i, "evidence prompts must be framed as reminders");
  assert.match(text, /Not affiliated with Axon/);
  assert.match(text, /not legal advice/i);
});

test("HTML is valid", async () => {
  const config = JSON.parse(readFileSync(join(here, ".htmlvalidate.json"), "utf8"));
  const report = await new HtmlValidate(config).validateFile(join(root, PAGE));
  const msgs = report.results.flatMap((r) => r.messages.map((m) => `${m.line}:${m.column} ${m.ruleId} ${m.message}`));
  assert.ok(report.valid, msgs.join("; "));
});

for (const width of [390, 1280]) for (const scheme of ["light", "dark"]) {
  test(`axe: no violations at ${width}px ${scheme}, no horizontal scroll`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme });
    await page.goto(base + URLPATH);
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    await page.waitForTimeout(600);
    const v = await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((x) => `${x.id}: ${x.nodes.length}`));
    assert.deepEqual(v, []);
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(scroll, false);
    await page.close();
  });
}
