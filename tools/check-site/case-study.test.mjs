// Tests for the Close-Out case study on the home page and the demo copy in /close-out/ (issue #49).
// Run from this folder: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.SITE_DIR || join(here, "..", ".."));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".mp4": "video/mp4",
};
const JARGON = /\b(pipeline|evals?|extraction|LLMs?)\b/i;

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

// Issue #60 (Hugh, 4 Dec 2026) puts the bar pilot above Close-Out, so Close-Out's headline and
// buttons are no longer above the phone fold; they must still be there and come into view on scroll.
test("phone: headline, summary and both buttons are present and scroll into view", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/`);
  for (const sel of ["#close-out h2", "#close-out .summary", "#co-demo", "#co-watch"]) {
    const el = page.locator(sel);
    assert.equal(await el.count(), 1, `${sel} is missing`);
    await el.scrollIntoViewIfNeeded();
    assert.ok(await el.isVisible(), `${sel} is not visible after scrolling`);
  }
  await page.close();
});

test("the case study comes second in <main>, after the pilot (issue #60)", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const main = html.slice(html.indexOf("<main>"));
  assert.match(main, /^<main>\s*<section[^>]*id="pilot"[\s\S]*?<\/section>\s*<section[^>]*id="close-out"/);
});

test("sections 1 to 4 use plain words (no pipeline, eval, extraction, LLM)", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/`);
  const text = await page.locator("#close-out .plain").allInnerTexts();
  assert.ok(text.length >= 4, "expected the four plain sections to carry class plain");
  const hit = text.join("\n").match(JARGON);
  assert.equal(hit, null, `found "${hit?.[0]}" above the fold`);
  await page.close();
});

test("Built and Next look different and Next says it is not built", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/`);
  const style = (sel) => page.locator(sel).evaluate((el) => getComputedStyle(el).borderTopStyle);
  assert.notEqual(await style("#close-out .built"), await style("#close-out .next"));
  assert.match(await page.locator("#close-out .next").innerText(), /not built/i);
  assert.doesNotMatch(await page.locator("#close-out .built").innerText(), /debrief|prosecutor/i);
  await page.close();
});

test("public text has no em or en dashes", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const section = html.slice(html.indexOf('id="close-out"'), html.indexOf("</section>", html.indexOf('id="close-out"')));
  assert.doesNotMatch(section, /[\u2013\u2014]|&[mn]dash;/);
});

test("walkthrough video plays inline and its files exist", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/`);
  const v = page.locator("#co-video");
  assert.equal(await v.getAttribute("playsinline"), "");
  const src = await v.locator("source").getAttribute("src");
  assert.ok(existsSync(join(root, src)), `${src} is missing`);
  assert.ok(existsSync(join(root, await v.getAttribute("poster"))), "poster is missing");
  const secs = await v.evaluate((el) => new Promise((ok) => {
    if (el.readyState >= 1) ok(el.duration); else el.addEventListener("loadedmetadata", () => ok(el.duration));
  }));
  const label = await page.locator("#co-watch").innerText();
  const said = Number(label.match(/(\d+)-second/)?.[1]);
  assert.ok(secs <= said && secs > said - 15, `video is ${secs.toFixed(1)} s, button says ${said}`);
  await page.close();
});

for (const width of [390, 1280]) {
  test(`demo at /close-out/ loads with no errors at ${width}px`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    // A media download cut short (navigation, or a test browser without H.264) is not a fault; anything else is.
    page.on("requestfailed", (r) => {
      if (r.failure()?.errorText === "net::ERR_ABORTED" && /\.(mp4|mp3)$/.test(r.url())) return;
      errors.push(`failed ${r.url()} ${r.failure()?.errorText}`);
    });
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(`${base}/`);
    await page.click("#co-demo");
    await page.waitForURL(/\/close-out\/$/);
    await page.waitForLoadState("networkidle");
    assert.match(await page.locator("#eval-line").innerText(), /79\/79/);
    assert.ok(await page.locator("#checks li").count() >= 8, "the eight checks did not render");
    assert.deepEqual(errors, []);
    await page.close();
  });
}

test("demo copy holds no repo links, private paths, keys or outside scripts", () => {
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); });
  walk(join(root, "close-out"));
  for (const f of files.filter((p) => /\.(html|js|css)$/.test(p))) {
    const s = readFileSync(f, "utf8");
    assert.doesNotMatch(s, /github\.com|\/Users\/|\/home\/|sk-ant|api[_-]?key|draft one/i, f);
    assert.doesNotMatch(s, /<script[^>]+src="https?:|<link[^>]+href="https?:/i, f);
  }
});
