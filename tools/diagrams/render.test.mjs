// Renders the sample diagram with a real Chrome and checks the output (issue #113).
// Needs PUPPETEER_EXECUTABLE_PATH set to a Chrome or Chromium binary; skips, with a message, when it is not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { checkSvg } from './svg-safety.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = process.env.PUPPETEER_EXECUTABLE_PATH;

test('renders the sample to a small, safe, static SVG', { timeout: 120000 }, async (t) => {
  if (!chrome || !existsSync(chrome)) {
    t.skip('SKIPPED: set PUPPETEER_EXECUTABLE_PATH to a Chrome binary to run the render test');
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), 'diagrams-'));
  try {
    const out = join(dir, 'sample.svg');
    await render(join(here, 'fixtures', 'sample.mmd'), out);
    const svg = readFileSync(out, 'utf8');
    assert.deepEqual(checkSvg(svg), []);
    for (const word of ['Visitor', 'opens', 'Page', 'loads', 'reads', 'steps']) {
      assert.ok(svg.includes(word), `label word "${word}" is in the SVG as text`);
    }
    assert.ok(!svg.includes('foreignObject'));
    console.log(`rendered sample.svg: ${Buffer.byteLength(svg)} bytes`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('render refuses a missing input file', async () => {
  await assert.rejects(render(join(here, 'fixtures', 'missing.mmd'), join(tmpdir(), 'x.svg')));
});

// Runs without Chrome: a stand in for Mermaid writes the file, so the keep or delete step is tested on its own.
import { writeFileSync } from 'node:fs';

function fakeMermaid(svg) {
  return async (_src, out) => { writeFileSync(out, svg); };
}

test('an unsafe SVG is deleted and render fails', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diagrams-'));
  try {
    const out = join(dir, 'bad.svg');
    await assert.rejects(
      render(join(here, 'fixtures', 'sample.mmd'), out, { runMermaid: fakeMermaid('<svg><script>x</script></svg>') }),
      /unsafe SVG removed/,
    );
    assert.equal(existsSync(out), false, 'the unsafe file is gone');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a safe SVG is kept', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diagrams-'));
  try {
    const out = join(dir, 'good.svg');
    await render(join(here, 'fixtures', 'sample.mmd'), out, { runMermaid: fakeMermaid('<svg><text>ok</text></svg>') });
    assert.equal(existsSync(out), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
