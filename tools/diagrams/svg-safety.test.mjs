// Tests for checkSvg. Written before svg-safety.mjs (issue #113).
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSvg } from './svg-safety.mjs';

const clean = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><marker id="arrow"/></defs>' +
  '<path d="M0 0L10 10" marker-end="url(#arrow)"/><text><tspan>Step one</tspan></text></svg>';

test('a clean SVG passes', () => {
  assert.deepEqual(checkSvg(clean), []);
});

test('a clean SVG with a namespace declaration passes', () => {
  const s = clean.replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ');
  assert.deepEqual(checkSvg(s), []);
});

const bad = {
  'script tag': '<svg><script>alert(1)</script></svg>',
  'script tag in capitals': '<svg><SCRIPT>alert(1)</SCRIPT></svg>',
  'event handler attribute': '<svg><rect onload="alert(1)"/></svg>',
  'event handler with spaces': '<svg><rect  onclick = "x()"/></svg>',
  'foreignObject': '<svg><foreignObject><div>hi</div></foreignObject></svg>',
  'external href': '<svg><a href="https://example.com">x</a></svg>',
  'external xlink href': '<svg><use xlink:href="https://example.com/a.svg#b"/></svg>',
  'javascript href': '<svg><a href="javascript:alert(1)">x</a></svg>',
  'external url()': '<svg><rect style="fill:url(https://example.com/x)"/></svg>',
  'data url()': '<svg><rect style="fill:url(data:image/png;base64,AAAA)"/></svg>',
  '@import': '<svg><style>@import "https://example.com/a.css";</style></svg>',
  'iframe': '<svg><iframe src="x"></iframe></svg>',
  'embed': '<svg><embed src="x"/></svg>',
  'object': '<svg><object data="x"></object></svg>',
  'image element': '<svg><image href="#x"/></svg>',
};

for (const [name, svg] of Object.entries(bad)) {
  test(`fails on ${name}`, () => {
    assert.ok(checkSvg(svg).length > 0, `${name} should be reported`);
  });
}

test('fails when over the size budget', () => {
  const big = '<svg>' + '<g></g>'.repeat(5000) + '</svg>';
  assert.ok(checkSvg(big, { maxBytes: 1000 }).some((p) => p.includes('bytes')));
});

test('default budget is 30000 bytes', () => {
  const justOver = '<svg>' + ' '.repeat(30001) + '</svg>';
  assert.ok(checkSvg(justOver).some((p) => p.includes('bytes')));
});

test('fails when the text is not an SVG', () => {
  assert.ok(checkSvg('<html><body>x</body></html>').length > 0);
  assert.ok(checkSvg('').length > 0);
});

const moreBad = {
  'self closing script': '<svg><script/></svg>',
  'prefixed script': '<svg><svg:script>x</svg:script></svg>',
  'self closing image': '<svg><image/></svg>',
  'set element': '<svg><set attributeName="href" to="javascript:alert(1)"/></svg>',
  'animate element': '<svg><animate attributeName="x"/></svg>',
  'other prefix href': '<svg><a x:href="https://example.com">x</a></svg>',
};

for (const [name, svg] of Object.entries(moreBad)) {
  test(`fails on ${name}`, () => {
    assert.ok(checkSvg(svg).length > 0, `${name} should be reported`);
  });
}
