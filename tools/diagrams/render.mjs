// Draws one Mermaid diagram (.mmd) to a static SVG for a build page (issue #113, decision 0019).
// Usage: PUPPETEER_EXECUTABLE_PATH=<chrome> node render.mjs <in.mmd> <out.svg>
// The SVG is checked by checkSvg before it is kept: if anything unsafe or too big is found,
// the file is deleted and the command fails. Fonts are not embedded and labels are plain SVG text.
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSvg } from './svg-safety.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const mermaidConfig = JSON.parse(readFileSync(join(here, 'mermaid.json'), 'utf8'));

export async function render(input, output, { runMermaid } = {}) {
  const src = resolve(input);
  const out = resolve(output);
  if (!existsSync(src)) throw new Error(`input not found: ${src}`);
  if (!out.endsWith('.svg')) throw new Error(`output must end in .svg: ${out}`);
  const run = runMermaid ?? (await import('@mermaid-js/mermaid-cli')).run;
  const puppeteerConfig = { headless: true, args: ['--no-sandbox'] };
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    puppeteerConfig.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  await run(src, out, {
    quiet: true,
    puppeteerConfig,
    parseMMDOptions: { mermaidConfig, fontEmbed: false, backgroundColor: 'transparent' },
  });
  const problems = checkSvg(readFileSync(out, 'utf8'));
  if (problems.length) {
    rmSync(out, { force: true });
    throw new Error(`unsafe SVG removed (${out}): ${problems.join('; ')}`);
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) {
    console.error('usage: node render.mjs <in.mmd> <out.svg>');
    process.exit(2);
  }
  render(input, output)
    .then((out) => console.log(`ok ${out}`))
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
