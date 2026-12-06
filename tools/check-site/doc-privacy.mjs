// Scans the repo's notes (every *.md under docs/ and at the root) for things a public repo
// should not hold: email addresses, phone numbers, LinkedIn profile links, a person's name
// beside a chat, call, coffee or interview, and a date attached to a chat, meeting or interview.
// It is a heuristic (issue #62): it cannot catch a lone first name, and a false hit is fixed by
// rewording the line, not by growing the allowlist. Findings give file, line and rule only, so
// a failing run never reprints the words it found.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

// Capitalised pairs that are the owner or tools, not other people.
const NOT_PEOPLE = new Set(["Hugh Robertson", "Claude Code", "Claude Opus", "Cloudflare Pages"]);

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const PHONE = /(?<![\w.:/#-])(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\d{1,4})[ .-]\d{3,4}[ .-]\d{3,4}(?![\w:/-])/;
const LINKEDIN = /linkedin\.com\/in\//i;
const URL = /\bhttps?:\/\/\S+/g;
const NAME = /\b[A-Z][a-z]+ [A-Z][a-z]+\b/g;
const MEETING_WORD = /\b(?:chats?|calls?|coffee|met with|interview(?:s|ed)?)\b/i;
const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
const DATE = new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)? ${MONTH}\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b${MONTH} \\d{1,2}(?:st|nd|rd|th)?\\b`, "g");
const DATED_WORD = /\b(?:chat|coffee|meeting|met with|interview|call with)\b/gi;
const NEAR = 40; // characters between a date and the meeting word

function hasPersonName(line) {
  for (const m of line.matchAll(NAME)) if (!NOT_PEOPLE.has(m[0])) return true;
  return false;
}

function hasDatedMeeting(line) {
  const dates = [...line.matchAll(DATE)].map((m) => m.index);
  if (!dates.length) return false;
  for (const m of line.matchAll(DATED_WORD)) {
    if (dates.some((d) => Math.abs(d - m.index) <= NEAR)) return true;
  }
  return false;
}

// One finding per rule per line: { line, rule }.
export function scanText(text) {
  const found = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    if (EMAIL.test(raw)) found.push({ line, rule: "email" });
    if (LINKEDIN.test(raw)) found.push({ line, rule: "linkedin" });
    const prose = raw.replace(URL, " ");
    if (PHONE.test(prose)) found.push({ line, rule: "phone" });
    if (MEETING_WORD.test(prose) && hasPersonName(prose)) found.push({ line, rule: "name-meeting" });
    if (hasDatedMeeting(prose)) found.push({ line, rule: "dated-meeting" });
  });
  return found;
}

function markdownUnder(dir, out) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) markdownUnder(path, out);
    else if (name.endsWith(".md")) out.push(path);
  }
  return out;
}

// Repo relative paths of the notes: root *.md and every *.md under docs/.
export function notesFiles(repoDir) {
  const root = readdirSync(repoDir).filter((n) => n.endsWith(".md") && statSync(join(repoDir, n)).isFile());
  const docs = markdownUnder(join(repoDir, "docs"), []).map((p) => relative(repoDir, p));
  return [...root, ...docs].sort();
}

export function scanRepo(repoDir) {
  return notesFiles(repoDir).flatMap((file) =>
    scanText(readFileSync(join(repoDir, file), "utf8")).map((f) => ({ file, ...f })),
  );
}

// node doc-privacy.mjs prints findings (file:line rule) and exits 1 if there are any.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = scanRepo(join(import.meta.dirname, "..", ".."));
  for (const f of found) console.log(`${f.file}:${f.line} ${f.rule}`);
  console.log(found.length ? `${found.length} findings.` : "Notes scan clean.");
  process.exit(found.length ? 1 : 0);
}
