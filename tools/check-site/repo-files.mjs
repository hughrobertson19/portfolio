// Repo files stay off the live site (issue #20). Cloudflare Pages publishes every file in
// this repo, so each tracked file that is not part of the site must be caught by a
// _redirects rule. A redirect wins over a file at the same path (Cloudflare Pages docs).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";

// The site itself. _redirects and _headers are Pages config: the live site answers them with
// the home page, not the raw file (checked 9 Dec 2026, Chicago time).
export const SITE_FILES = new Set(["index.html", "og.png", "_redirects", "_headers"]);
// Folders that are served on purpose: for/ holds the unlisted per-application pages
// (decision 0016) and close-out/ the live demo. Only page-shaped files count, so a stray
// note or dotfile in them is still flagged.
export const SITE_FOLDERS = ["for/", "close-out/"];
export const SITE_TYPES = new Set([".html", ".css", ".js", ".json", ".mp3", ".mp4", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".vtt"]);

export const isSite = (f) =>
  SITE_FILES.has(f) ||
  (SITE_FOLDERS.some((d) => f.startsWith(d)) && !f.split("/").some((p) => p.startsWith(".")) && SITE_TYPES.has(extname(f).toLowerCase()));

export function trackedFiles(root) {
  try {
    const out = execFileSync("git", ["-C", root, "ls-files", "-z"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30_000 });
    const files = out.split("\0").filter(Boolean);
    if (files.length) return files;
  } catch {
    // not a git checkout (SITE_DIR is a plain copy): list the folder instead
  }
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(root, join(d.parentPath ?? d.path, d.name)).split(sep).join("/"))
    .filter((f) => !f.startsWith(".git/") && !f.includes("node_modules/"));
}

// Cloudflare _redirects lines: source, destination, optional status (default 302).
// "*" is a splat, ":name" a placeholder for one path segment; "#" starts a comment.
export function parseRedirects(text) {
  return text.split(/\r?\n/)
    .map((line) => line.replace(/#.*/, "").trim().split(/\s+/))
    .filter(([source, dest]) => source?.startsWith("/") && dest)
    .map(([source, , status]) => ({
      status: status || "302",
      re: new RegExp("^" + source
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/:[A-Za-z]\w*/g, "[^/]+") + "$"),
    }));
}

// The tracked files a visitor could still open: not part of the site, and some path that
// serves them is not answered by a redirect. Cloudflare applies the first rule that
// matches, and a 200 rewrite still serves content.
export function uncovered(files, rules) {
  const redirected = (p) => rules.find((r) => r.re.test(p))?.status.startsWith("3") ?? false;
  return files.filter((f) => {
    if (isSite(f)) return false;
    const paths = ["/" + f];
    if (f.endsWith(".html")) paths.push("/" + f.slice(0, -5)); // Pages serves /x for x.html
    if (f === "index.html" || f.endsWith("/index.html")) paths.push("/" + f.slice(0, -10)); // and /dir/ for dir/index.html
    return !paths.every(redirected);
  });
}

export function checkRepoFiles(root) {
  const file = join(root, "_redirects");
  const rules = parseRedirects(existsSync(file) ? readFileSync(file, "utf8") : "");
  const outside = trackedFiles(root).filter((f) => !isSite(f));
  const open = uncovered(outside, rules);
  const top = (fs) => [...new Set(fs.map((f) => "/" + f.split("/")[0]))].sort().join(" ");
  return open.length
    ? { ok: false, detail: `served on the live site, no _redirects rule: ${top(open)} (${open.length} file${open.length === 1 ? "" : "s"})` }
    : { ok: true, detail: `${outside.length} repo files outside the site, all caught by a _redirects rule: ${top(outside)}` };
}
