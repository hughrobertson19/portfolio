// Tests for the home page order (issue #60): the bar pilot first, Close-Out second,
// and forward deployed engineer in the role line. Written before the page change.
// Run from this folder: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.SITE_DIR || join(here, "..", ".."));
const html = readFileSync(join(root, "index.html"), "utf8");
// Hugh's safe wording from issue #60, word for word.
const SAFE = "Built and launched a QR review and loyalty system for a Chicago sports bar; Google reviews went from 45 to 91 and the rating from 4.5 to 4.8 during the first three weeks of the pilot.";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg" };

const sectionHtml = (id) => {
  const start = html.indexOf(`id="${id}"`);
  return start < 0 ? "" : html.slice(start, html.indexOf("</section>", start));
};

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

test("the pilot is the first section in <main>, Close-Out the second", () => {
  const main = html.slice(html.indexOf("<main>"));
  assert.match(main, /^<main>\s*<section[^>]*id="pilot"/);
  const ids = [...main.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.slice(0, 2), ["pilot", "close-out"]);
});

test("the pilot carries Hugh's safe wording word for word and says pilot", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/`);
  const text = (await page.locator("#pilot").innerText()).replace(/\s+/g, " ");
  assert.ok(text.includes(SAFE), "safe wording from issue #60 not found verbatim");
  assert.match(text, /\bpilot\b/i);
  await page.close();
});

test("the pilot names nobody, claims no revenue and links nowhere", () => {
  const s = sectionHtml("pilot");
  assert.ok(s, "no #pilot section");
  assert.doesNotMatch(s, /\bcustomers?\b|\bclients?\b|\bowner\b|revenue|\$|<a\b/i);
});

test("the role line lists forward deployed engineer", () => {
  const seek = html.match(/<p class="seek">([^<]*)<\/p>/)?.[1] ?? "";
  assert.match(seek, /forward deployed engineer/i);
});

test("the page has exactly one h1 and every section heading is an h2", async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/`);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(await page.locator("#pilot h2").count(), 1);
  assert.equal(await page.locator("#close-out h2").count(), 1);
  await page.close();
});

test("phone: the pilot heading and summary show without scrolling", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/`);
  for (const sel of ["#pilot h2", "#pilot .summary"]) {
    const box = await page.locator(sel).boundingBox();
    assert.ok(box, `${sel} is missing`);
    assert.ok(box.y >= 0 && box.y + box.height <= 844, `${sel} ends at ${Math.round(box.y + box.height)}px, below the 844px fold`);
  }
  await page.close();
});

test("the pilot and the role line have no em or en dashes", () => {
  const seek = html.match(/<p class="seek">([^<]*)<\/p>/)?.[1] ?? "";
  assert.doesNotMatch(sectionHtml("pilot") + seek, /[–—]|&[mn]dash;/);
});
