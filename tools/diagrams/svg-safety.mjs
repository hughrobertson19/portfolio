// checkSvg: returns a list of problems in an SVG drawn by render.mjs (issue #113).
// An empty list means the file is a static picture: no script, no event handlers,
// no HTML inside it, nothing fetched from anywhere else, and small enough for a phone.

export const DEFAULT_MAX_BYTES = 30000;

// Namespace declarations (xmlns="http://...") are names, not links, so they are allowed.
const NAMESPACE = /\sxmlns(?::[a-z]+)?\s*=\s*(["'])[^"']*\1/gi;

export function checkSvg(text, { maxBytes = DEFAULT_MAX_BYTES } = {}) {
  const problems = [];
  const svg = String(text ?? '');
  if (!/<svg[\s>]/i.test(svg)) problems.push('not an SVG: no <svg> element');

  const bytes = Buffer.byteLength(svg, 'utf8');
  if (bytes > maxBytes) problems.push(`too big: ${bytes} bytes, budget ${maxBytes} bytes`);

  const body = svg.replace(NAMESPACE, '');
  const rules = [
    [/<(?:[a-z]+:)?script[\s/>]/i, 'has a <script> element'],
    [/\son[a-z]+\s*=/i, 'has an event handler attribute (on...=)'],
    [/<(?:[a-z]+:)?foreignObject[\s/>]/i, 'has a <foreignObject> (HTML inside the SVG)'],
    [/<(?:[a-z]+:)?(iframe|embed|object)[\s/>]/i, 'has an <iframe>, <embed> or <object>'],
    [/<(?:[a-z]+:)?image[\s/>]/i, 'has an <image> element'],
    [/<(?:[a-z]+:)?(set|animate)[\s/>]/i, 'has a <set> or <animate> element'],
    [/@import/i, 'has a CSS @import'],
    [/(?:\s(?:[a-z]+:)?href)\s*=\s*(["'])(?!#)/i, 'has a link that does not point inside the file'],
    [/url\(\s*(["']?)(?!#)/i, 'has a url() that does not point inside the file'],
  ];
  for (const [pattern, message] of rules) {
    if (pattern.test(body)) problems.push(message);
  }
  return problems;
}
