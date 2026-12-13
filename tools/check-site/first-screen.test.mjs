// Tests for the first screen check (issue #100): at 390 x 844 the home page shows Hugh's name,
// his target role line and one photo with alt text, with no button or call to action above them.
// Run from this folder: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { checkFirstScreen, VIEWPORT } from "./first-screen.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.SITE_DIR || join(here, "..", ".."));
const TYPES = { ".html": "text/html; charset=utf-8", ".png": "image/png", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg" };

// A 1 x 1 PNG, so fixture photos load without a file.
const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const role = `<p class="seek">Looking for solutions engineer and deployment strategist roles.</p>`;
const name = `<b>Hugh Robertson</b>`;
const photo = (attrs = `alt="Hugh on a job site"`) => `<img src="${PIXEL}" ${attrs} width="200" height="200">`;
const fixture = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>t</title>
<style>body{margin:0;font:16px sans-serif} .tall{height:900px}</style></head><body>${body}</body></html>`;

let server, base, browser;
before(async () => {
  server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = normalize(join(root, path === "/" ? "index.html" : path));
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

async function run(html) {
  const page = await browser.newPage({ viewport: VIEWPORT });
  try {
    await page.setContent(html, { waitUntil: "load" });
    return await checkFirstScreen(page);
  } finally {
    await page.close();
  }
}

test("viewport is 390 x 844", () => {
  assert.deepEqual(VIEWPORT, { width: 390, height: 844 });
});

test("a compliant first screen passes", async () => {
  const r = await run(fixture(`<header>${name}${role}${photo()}</header><p class="tall">Story.</p><a class="btn" href="#x">Try the demo</a>`));
  assert.equal(r.ok, true, r.detail);
});

test("a link styled as a call to action above the photo fails, and the reason names it", async () => {
  const r = await run(fixture(`<header>${name}${role}<a class="btn primary" href="#x">Try the demo</a>${photo()}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /call to action/);
  assert.match(r.detail, /Try the demo/);
});

test("a button above the name fails", async () => {
  const r = await run(fixture(`<button type="button">Hire me</button><header>${name}${role}${photo()}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /call to action.*Hire me/);
});

test("a plain text link in the role line is not a call to action", async () => {
  const r = await run(fixture(`<header>${name}<p>Looking for applied AI engineer roles. <a href="#x">GitHub</a></p>${photo()}</header>`));
  assert.equal(r.ok, true, r.detail);
});

test("a photo with empty alt fails", async () => {
  const r = await run(fixture(`<header>${name}${role}${photo(`alt="  "`)}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /photo has no alt text/);
});

test("a photo with no alt attribute fails", async () => {
  const r = await run(fixture(`<header>${name}${role}${photo("")}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /photo has no alt text/);
});

test("a page with no role line fails", async () => {
  const r = await run(fixture(`<header>${name}<p>I like building things.</p>${photo()}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /no role line/);
});

test("a page with no name fails", async () => {
  const r = await run(fixture(`<header><b>Someone Else</b>${role}${photo()}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /name "Hugh Robertson" not found/);
});

test("a photo below the first viewport fails", async () => {
  const r = await run(fixture(`<header>${name}${role}</header><div class="tall"></div>${photo()}`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /photo is below the first screen/);
});

test("a page with no photo fails", async () => {
  const r = await run(fixture(`<header>${name}${role}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /no photo/);
});

test("the real home page gets a result with a reason, without throwing", async () => {
  const page = await browser.newPage({ viewport: VIEWPORT });
  try {
    await page.goto(base + "/", { waitUntil: "load" });
    const r = await checkFirstScreen(page);
    assert.equal(typeof r.ok, "boolean");
    assert.ok(r.detail.length > 0);
  } finally {
    await page.close();
  }
});

test("a wrapper around the whole page is never taken as the role line", async () => {
  const r = await run(fixture(`<div class="wrap"><header>${name}${photo()}</header><section class="tall"></section><p>Applied AI engineer, later on.</p></div>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /role line is below the first screen/);
});

test("many calls to action are capped at three named, plus a count", async () => {
  const btns = Array.from({ length: 5 }, (_, i) => `<button type="button">B${i}</button>`).join("");
  const r = await run(fixture(`${btns}<header>${name}${role}${photo()}</header>`));
  assert.equal(r.ok, false);
  assert.match(r.detail, /"B0".*"B1".*"B2".*and 2 more calls to action/);
  assert.doesNotMatch(r.detail, /"B3"/);
});
