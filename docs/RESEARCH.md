# Research

Dated findings with sources, newest first. Tags: [Certain] (read in a primary source), [Likely] (consistent across sources, not primary), [Guessing] (inference).

## 2026-12-16 (night): Puppeteer 26 and the diagram tool

Question: the nightly `npm outdated` in `tools/diagrams` shows Puppeteer 26.2.0 against the pinned 25.19.0. Can the fleet take it?

- `@mermaid-js/mermaid-cli` 12.2.0, the latest release and the one pinned here, declares `peerDependencies: { "puppeteer": "^25.0.0" }` [Certain] ([npm registry](https://www.npmjs.com/package/@mermaid-js/mermaid-cli), read with `npm view` on 16 Dec). So Puppeteer 26 is outside the range Mermaid CLI says it supports, and the bump waits for a Mermaid CLI release that widens it.
- Puppeteer 26.0.0 shipped 2 Dec 2026 and 26.2.0 on 15 Dec, Apache-2.0, Node 22.12 or later [Certain, npm registry]. A third party write up lists four breaking changes: `page.click()` no longer clicks through a covering element, Shift typing, `targets()` and `installExtension()` [Likely] ([write up](https://www.testmuai.com/blog/puppeteer-26-release/); the [official changelog](https://pptr.dev/CHANGELOG) was not read in full). None is an API `render.mjs` calls itself; Mermaid CLI's own use is the open question [Guessing].
- Decision: issue #117 tracks it; nothing changes until the peer range moves. PLAYBOOK step 3 gains one line.

## 2026-12-15 (night): Researched plan for aihugh.org, with Claude's recommended path (decision 0022)

Decision 0022 asks every repo for a current researched plan: research and Claude's opinion on the best way to do the work. This one draws on the dated entries below, each with its own sources; nothing new was fetched for it. ROADMAP links here.

**Where it stands.** The confirmed milestone is finished or overtaken (ROADMAP, 14 Dec). Nothing visible is approved until Hugh confirms the next milestone (#109). Bulk applications reuse the pages that already exist (14 Dec), so the site does not block applying.

**Recommended path, smallest first.**

1. **Confirm the next milestone (#109): the home story page and the first build page.** Recruiters spend seconds on a first screen (14 Dec entry, Ladders 2018) [Certain], and hiring managers for forward deployed and applied AI roles look for shipped work framed by the customer outcome, with how it was tested (24 Nov and 28 Nov entries) [Likely]. A build page answers that better than the home page can, so build it first.
2. **First build page: the bar pilot.** Problem, how it works (a diagram drawn with `tools/diagrams` plus the same steps as a list, 13 Dec entry), a user started demo with a transcript, then the result on record with its base, window and read date (8 Dec entry) [Certain on the format rules, Likely on the order]. Public wording, so it goes to a NEEDS HUGH pull request.
3. **Then the home story page.** One step per screen, one photo per step, built to the 10 and 12 Dec photo rules, with no call to action above the name (0019; first screen test already in the site check) [Certain on the rules].
4. **Then reuse.** Per application pages under `for/` lead with the build that fits the company; only the strongest application each week gets a new one (0016, 14 Dec) [Certain on the rule].
5. **Keep it trustworthy.** Turn Cloudflare's email obfuscation off so the live page matches the tested page (#98, 11 Dec entry) [Certain on the mechanism], and branch protection on `main` so the checks can stop a merge (SECURITY item 1) [Certain].

**Open questions for the next project call (one at a time, pick first).**

1. Is the next milestone "home story page and the first build page"? Pick: yes (#109).
2. Which five or six moments make the story, and which photo goes with each? (#91)
3. Turn email obfuscation off? Pick: off (#98).
4. Merge PR #97 (tests run before a session ends, plus secrets deny rules) after its hand test? Pick: yes.
5. Turn on branch protection for `main`? Pick: yes, requiring `guard` and `check`.

## 2026-12-15 (night): Is Mermaid CLI safe to add for build page diagrams? (issue #113)

Acceptance criterion 1 of #113: a security and bug check before any code uses the package. About 15 minutes; one Sonnet research agent plus checks run here.

- **Advisories.** A live OSV query returned none for mermaid-cli 12.2.0, mermaid 12.4.1, puppeteer and puppeteer-core 25.19.0, katex 0.18.10 or dompurify 3.5.1 [Certain]. The newest Mermaid advisories (published 4 to 6 Aug 2026: GHSA-3rrr-jr9j-h3q3, GHSA-6x64-9x62-f2gx, GHSA-c4c3-pg64-4m4v, GHSA-rhh3-jpg6-66xh) were fixed in 11.16.1 and are mostly browser side injection and denial of service [Certain]. https://osv.dev/list?ecosystem=npm&q=mermaid and https://github.com/mermaid-js/mermaid/security/advisories
- **Supply chain.** mermaid-cli 12.2.0 and mermaid 12.4.1 carry SLSA provenance attestations (`npm view ... dist.attestations`) [Certain]. The only install script in the 194 package tree is puppeteer's, which downloads Chrome; `ignore-scripts=true` stops it, and no browser appeared after `npm ci` [Certain]. `npm audit signatures` could not reach the signing service from here [VERIFY on the Mac]. https://www.npmjs.com/package/@mermaid-js/mermaid-cli
- **Open bugs.** On mermaid-cli, 5 open issues match "security" (none is a vulnerability), 2 match "crash" and 1 "hang" [Certain on the counts, read through the GitHub search API]. https://github.com/mermaid-js/mermaid-cli/issues?q=is%3Aissue+is%3Aopen+security
- **Size.** With default settings a three box flowchart was 197 KB, 167 KB of it an embedded font; without font embedding and with plain SVG text labels it is about 12.6 KB [Certain, measured here].

**What it means here.** Safe to use as a build time tool that writes static SVG, with install scripts off and every output checked before it is kept. Mermaid's own advisories are about running it in a browser, which this site never does [Likely]. **PLAYBOOK change:** the Build pages line now says to draw diagrams with `tools/diagrams` and never ship Mermaid's script; Every night step 3 gains the audit of this folder, because Dependabot does not watch it.

## 2026-12-14 (night): Where does a portfolio link in a high volume application get opened, and how would we know?

Asked because from 14 Dec Hugh sends bulk applications that reuse the pages that already exist (Career-Business STATE changelog, 14 Dec), and VISION asks what hiring managers look at first. Research by a Sonnet subagent, 5 sources, about 15 minutes.

- [Certain] Ashby lets an employer connect an application form question (for example a portfolio URL) to a candidate field and show it on the candidate summary the hiring team reads, so a link typed into a dedicated website or portfolio field is stored and shown, not just parsed. https://www.ashbyhq.com/product-updates/form-field-connectors
- [Guessing] Greenhouse and Ashby keep real hyperlinks or plain visible URLs from a PDF resume, Workday less reliably, and icons or QR codes are lost. Secondary guides only, no vendor doc read: https://atsverification.com/ats/greenhouse/ and https://hireflow.net/blog/qr-codes-hyperlinks-on-resume-ats-us
- [Certain] The Ladders 2018 eye tracking study found an average of 7.4 seconds on the first screen of a resume. https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf
- [Guessing] No credible data was found on how often recruiters open a portfolio link or how long they stay on it.
- [Certain] Cloudflare Web Analytics does not support UTM parameters and does not record query strings, so a `?ref=company` link tells us nothing there. https://developers.cloudflare.com/web-analytics/faq/
- [Likely] A link opened from an applicant tracking system or an email client usually arrives with no referrer, so the referrer will not say which application sent the visit either.
- Applied: PLAYBOOK copy rules gain a "Links in applications" line (plain visible URL in both the resume header and any website field; a separate path, not a query string, is the only way this site can tell which application was opened). Whether to turn on Cloudflare Web Analytics is a dashboard setting for Hugh to decide, so it is not proposed here as a build. The 7.4 second figure is for a resume, not a web page; treat it as a guide for the first screen, not a measured number for this site.

## 2026-12-13 (night): How should a build page show its flow diagram and its demo?

Asked because decision 0019 gives every build its own page with the problem, then how it works as a flow diagram, then a simplified demo (ROADMAP item 23). Research by a Sonnet subagent, 5 sources read.

- [Certain] A flow diagram is a complex image: it needs a short alternative that names it plus a long description that carries every step. https://www.w3.org/WAI/tutorials/images/complex/
- [Certain] W3C lists figure with figcaption, an adjacent text link and `aria-describedby` as ways to give that long description; `aria-describedby` flattens structure into one paragraph, so it suits plain text only. Same source.
- [Likely] For a build page, the steps as an ordered list beside the diagram, inside one `<figure>` with a `<figcaption>`, gives everyone the same text and needs no extra ARIA. Same source.
- [Guessing] Inline SVG suits this no JavaScript page better than an image file: no extra request, crisp at any size, can follow the light and dark colours.
- [Certain] A demo that starts by itself and moves for more than 5 seconds next to other content fails WCAG 2.2.2 (Level A) unless it can be paused, stopped or hidden; starting on scroll or hover still counts as automatic. https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- [Certain] A silent demo video needs a text alternative (a transcript of what happens on screen) or an audio description under WCAG 1.2.1. https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html
- [Certain] Video is far smaller than GIF for the same clip (web.dev example: GIF 3.7 MB, MP4 551 KB, WebM 341 KB); offer WebM then MP4. https://web.dev/articles/replace-gifs-with-videos
- [Likely] A user started video (`controls muted playsinline preload="none"` with a poster image) avoids 2.2.2 and keeps the clip off the first load; captioned screenshots are the low risk fallback. Same source and https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- Applied: PLAYBOOK gains a "Build pages" line (diagram as figure plus an ordered list of the same steps; demo user started with a poster and a transcript, never autoplay). The inline SVG preference stays here as [Guessing].

## 2026-12-12 (night): What does the first screen portrait need so the phone first screen stays fast?

Asked because issue #100's first screen check now expects one photo in the 390 x 844 screen, and the story page (decision 0019) will add it. Research by a Sonnet subagent, 5 sources read.

- [Certain] The one expected Largest Contentful Paint image gets `fetchpriority="high"` and is never lazy loaded; keep high priority to one or two images. https://web.dev/articles/optimize-lcp
- [Certain] An image that is an `<img>` in the initial HTML is found early by the preload scanner, so it needs no `<link rel="preload">`; preload is for images referenced only from CSS or JavaScript. Same source.
- [Certain] Always set `width` and `height`; the browser takes the aspect ratio from them even when CSS sizes the image, and every `srcset` candidate should share one aspect ratio. https://web.dev/articles/optimize-cls
- [Certain] `srcset` with `w` descriptors plus `sizes` is the standard responsive pattern; the `<img>` inside `<picture>` still needs `src` and `alt`. https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images
- [Certain] Cloudflare image transformations are a per zone Images setting or a Worker, not something Pages does by itself. https://developers.cloudflare.com/images/transform-images/ [Likely] So photos are pre sized and committed, as PLAYBOOK already says.
- [Certain] Alt text gives the meaning or purpose in a short phrase, not a literal description. https://www.w3.org/WAI/tutorials/images/informative/
- [Guessing] Byte budget: about 30 KB for the default 400w file and 60 KB for the largest; rules of thumb, no primary source. A candidate size line for the site check once the photo exists.
- [Certain, this repo] Seen tonight: aihugh.org answers a plain Python request with 403 and a browser user agent with 200, so any uptime watch (proposal #101) must send a browser user agent or it will report false outages.
- Applied: PLAYBOOK's Photos line gains "no preload link for the first photo" (clear, primary source). The byte budget stays here until Hugh sees a real photo.

## 2026-12-11 (night): Should Cloudflare's email obfuscation stay on for aihugh.org?

Asked for issue #98 (the live page carries a script the checks never see). Research by a Sonnet subagent, 4 sources read; screen reader and CSP effects were not found in any source, so those lines are [Guessing].

- [Certain] Email Address Obfuscation rewrites addresses in served HTML and injects a deferred `email-decode.min.js`; it skips non HTML responses, responses sent with `Cache-Control: no-transform`, and text inside `<script>`, `<noscript>`, `<textarea>` and `<head>`. https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/ and https://developers.cloudflare.com/changelog/post/2026-04-14-email-obfuscation-defer/
- [Certain, this repo] It is a zone setting on the custom domain only: on 11 Dec the Cloudflare preview served `index.html` byte for byte while aihugh.org served 257 bytes more (STATE.md, 11 Dec afternoon entry). Tonight aihugh.org still returned 24,034 bytes.
- [Likely] With JavaScript off, a visitor sees placeholder text in place of the address; a browser add-on exists only to decode it. https://addons.mozilla.org/en-US/firefox/addon/email-protected/
- [Guessing] Screen reader behaviour is untested; the script is one extra same origin request, deferred, so not render blocking, and a `script-src 'self'` policy would allow it.
- [Certain] In a test against 979 spammers, a plain `mailto:` link stopped none, while HTML entity encoding stopped about 99% and JavaScript methods 99 to 100%; Cloudflare's own method was not in the test. https://spencermortensen.com/articles/email-obfuscation
- [Certain] It can be turned off for the whole zone (Security settings, Email Address Obfuscation, Off), for one path with a Configuration Rule, or for one address by wrapping it in `<!--email_off-->` and `<!--/email_off-->`. Same Cloudflare page as above.
- [Guessing] Pick for Hugh on #98: turn it off, so the page the checks pass is the page employers get; entity encoding the address in `index.html` would keep most of the spam protection, but that is a change to a guarded file, so it would go to a NEEDS HUGH pull request.
- Applied: nothing in PLAYBOOK. The finding goes to Hugh on #98.

## 2026-12-11 (night shift, issue #102): How do hiring managers read a story page, which photos earn attention, and what limits apply to police imagery?

Folded from the night shift's read only research (issue #102, 6 sources). Complements the entry below; these are picks for Hugh, not decisions.

- [Certain for resumes; Guessing that it carries over to a story page] In Ladders' 2018 eye tracking study the first look averaged 7.4 seconds, recruiters spent more time on job titles than any other element, and the strongest resumes had clearly marked section and title headers. https://csuglobal.edu/sites/default/files/blog-files/theladders-eyetracking-studyc2.pdf (stored copy)
- [Certain] Real photos of the person are read as content while stock and decorative images are skipped, and on personal sites users want to see the person behind the site. https://www.nngroup.com/articles/photos-as-web-content/
- [Likely] One older Stanford web credibility study found a formal author photo raised believability against no photo and a casual one lowered it; read through a secondary summary. https://meiert.com/en/blog/photos-make-websites-more-credible
- [Certain] The Victoria Police crest is a registered trademark and any use needs authorisation. https://www.police.vic.gov.au/disclaimer
- [Likely] Former members commit an offence if they use or disclose police information without reasonable excuse (Victoria Police Act 2013 ss 227 and 228); secondary legal commentary, and IBAC's 2019 report covers the same framework. https://australianemergencylaw.com/2020/05/05/prosecution-for-photos-at-police-work/ and https://www.ibac.vic.gov.au/publications-and-resources/HTML/unauthorised-access-and-disclosure-of-information-held-by-victoria-police
- [Likely] Picks: each step leads with a bold title and years, then Hugh's one sentence, then one real captioned photo of him linking to the build behind it, with one clear portrait at the top; keep the page short enough that the last step is reached on a phone without long scrolling. [Guessing] One plain contact line at the very end, with nothing at the top.
- [Certain for the crest, Likely for the Act] The police step shows no crest, badge close up or patch in frame, no station, case, vehicle registration or colleague faces, and describes the work in general terms only, never a case detail. Legal point: check before acting.
- Applied: PLAYBOOK's Photos line gains the crest and general terms rule (clear for the crest, and it protects Hugh before any photo is built). The picks go to Hugh with the open questions on issue #91.

## 2026-12-11: How should the steps and photos sit on the story page, and is a contact link at the very end enough?

Asked for decision 0019's open questions (how the steps and photos are presented; whether one contact link sits at the very end). Research by a Sonnet subagent, 4 sources read. Evidence is thin: nothing was opened on timelines, scroll animation or recruiter eye tracking, so the design points are tagged [Guessing]. These are picks for Hugh to decide, not decisions.

- [Certain] In a 2018 eye tracking study, 57% of viewing time fell above the fold and 74% in the first two screenfuls; attention drops sharply after the first screen. The article advises avoiding false floors and putting what matters most near the top. https://www.nngroup.com/articles/scrolling-and-attention/
- [Certain] The "illusion of completeness": readers stop scrolling when the screen looks finished, so a page must show that more lies below. https://www.nngroup.com/videos/illusion-completeness/ (text summary read, not the video)
- [Certain] When an image is the only content of a link, its alt text says where the link goes, not what the picture shows; if visible link text already names the destination, the image's alt can be empty. https://www.w3.org/WAI/tutorials/images/functional/
- [Certain] WCAG 2.2 Target Size (Minimum) asks for pointer targets of at least 24 by 24 CSS pixels; a photo that is a link clears it easily. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [Guessing] So each step should be whole in one phone screen: photo above its one sentence, every photo at one aspect ratio, a short year or label per step, plain stacked sections and no timeline graphic. Let the top of step two show at the bottom of the first 390 by 844 screen, as the cue to scroll. No scroll animation; if any is used it must respect `prefers-reduced-motion`.
- [Guessing] A short visible caption under each photo that is the link text (for example "See the build") gives the link a clear name and a visible cue, and lets the photo's alt describe the photo or stay empty.
- [Guessing] A contact link only at the very end will be missed by readers who stop early. One quiet text link in a small footer or header line on every page, build pages included, plus the link at the end of the story, covers them without a call to action at the top (which Hugh ruled out).
- Not read: the page fold article on nngroup.com (rate limited) and marketing posts on call to action placement (snippets only).
- Applied: nothing in PLAYBOOK. The two picks go to Hugh with the open questions on issue #91.

## 2026-12-11: What does Claude Code document about Stop hooks and deny rules?

Asked for issue #88 item 4 before writing the Stop hook (PR #97). Read by a Sonnet subagent through a fetch tool that summarises pages, so every line is [Likely] rather than [Certain]; the hook's own tests cover what the script does, not what Claude Code does with its output.

- [Likely] A Stop hook takes no matcher (one is silently ignored). `timeout` is in seconds and a command hook's default is 600. https://code.claude.com/docs/en/hooks
- [Likely] The Stop input JSON carries `stop_hook_active`, true when Claude Code is already continuing because of a stop hook; check it to avoid blocking on something that will never resolve. Claude Code also overrides a Stop hook that blocks eight times in a row with no tool use in between. https://code.claude.com/docs/en/hooks and https://code.claude.com/docs/en/hooks-guide
- [Likely] To block a stop, print `{"decision":"block","reason":"..."}` on stdout and exit 0; the reason is what Claude reads. Exit 2 also blocks, but whether its stderr reaches Claude for Stop was not confirmed. Any other non zero exit is a non blocking error. https://code.claude.com/docs/en/hooks
- [Likely] `CLAUDE_PROJECT_DIR` is exported to command hooks. Stop and SubagentStop are separate events. https://code.claude.com/docs/en/hooks
- [Likely] `Read` and `Edit` rules use gitignore style patterns; `Read(./secrets/**)` is the docs' own example; `Edit` rules cover the Write tool; a `Read` deny also blocks Edit and Write on the same path; none of them stops a shell command. https://code.claude.com/docs/en/permissions
- [Likely] A cloud session with one repository attached reads that repo's `.claude/settings.json`, hooks included; a session with several repositories, or a thread in a claude.ai project, does not load a repo's hooks or permission rules. https://code.claude.com/docs/en/settings
- Applied: the hook prints the block JSON and exits 0, checks `stop_hook_active` first and sets a 300 second timeout. No PLAYBOOK change from this entry.

## 2026-12-10: How should personal photos go on a fast static story page without leaking anything private?

Asked for decision 0019 (home page becomes a story with one photo per part), before any photo is built in. Research by a Sonnet subagent, 4 sources read.

- [Certain] Use `<picture>` with AVIF, then WebP, then a JPEG `<img>` fallback, and `srcset` with width descriptors plus a `sizes` hint. https://web.dev/learn/performance/image-performance and https://web.dev/articles/serve-responsive-images
- [Likely] For a phone first column, about 400, 800 and 1200 px widths; roughly 25 to 60 KB per AVIF or WebP at 800 px. A rule of thumb across guides, not a spec.
- [Certain] Set `width` and `height` to the photo's ratio (CSS `height: auto; max-width: 100%`) so nothing jumps as it loads; never lazy load the first, largest image and give it `fetchpriority="high"`; lazy load the rest. https://web.dev/learn/images/performance-issues
- [Likely] Alt text says who is doing what and where, short, never "photo of"; `alt=""` only for decoration. W3C WAI images tutorial, https://www.w3.org/WAI/tutorials/images/ (not fetched this run).
- [Certain] Phone photos carry EXIF metadata including GPS position, time and device. `exiftool -all= -overwrite_original` removes it and `exiftool -gps:all <file>` checks it. https://exiftool.org
- [Certain] sharp strips all metadata by default unless told to keep it. https://sharp.pixelplumbing.com/api-output
- [Certain] Cloudflare Polish (compression and metadata stripping) is not on the Free plan, and Cloudflare Images resizing is opt in, so Pages serves photos exactly as committed. https://developers.cloudflare.com/images/polish/
- Applied: PLAYBOOK copy rules gain a Photos line (clear finding, and it guards Hugh's privacy before the first photo PR). Fits 0019's rule that no photo goes live until Hugh has seen it in a preview.

## 2026-12-09: How do you keep repo files off a Cloudflare Pages site deployed from the repo root?

- [Certain] Redirects in `_redirects` "are always followed, regardless of whether or not an asset matches the incoming request", so a rule hides a real file at that path. The first matching rule wins; a splat matches greedily. Limits are 2,000 static and 100 dynamic rules, 1,000 characters each, far above this site's needs. https://developers.cloudflare.com/pages/configuration/redirects/
- [Certain] `_redirects` and `_headers` "will not itself be served as a static asset" (matches tonight's live check: both return the home page). https://developers.cloudflare.com/pages/configuration/redirects/ and https://developers.cloudflare.com/pages/configuration/headers/
- [Certain] `.assetsignore` exists only for Workers static assets; the Pages build configuration page names no ignore file. https://developers.cloudflare.com/workers/static-assets/binding and https://developers.cloudflare.com/pages/configuration/build-configuration/
- [Likely] So on Pages the lasting fix is a build output folder (`site/`) holding only public files, as noted on 27 Nov; one independent post describes the same workaround. https://jmasson-net.pages.dev/posts/2025-12-excluding-files-from-cloudflare-pages
- [Certain, this run] Dot paths are served: before PR #89, `/.gitignore`, `/.github/...` and `/.claude/...` returned 200 raw files on aihugh.org.
- Applied: PR #89 treats `_redirects` and `_headers` as site files and relies on redirect precedence. No PLAYBOOK change; the `site/` folder stays Hugh's call.

## 2026-12-08: How should a live client result be shown so it stays credible, and do review rules limit citing it?

- [Certain] Google's partner marketing guidance asks for an "as of" date beside any overall rating or review count shown off Google, and for wording such as "on Google"; reviewers own their review text, so quoting a review needs consent, while a count and an average are not review text. https://partnermarketinghub.withgoogle.com/brands/google/use-cases/customer-reviews/
- [Certain] The FTC's 2024 rule (16 CFR Part 465) bans fake or misrepresented reviews, bought sentiment, undisclosed insider reviews and review suppression; it does not limit citing genuine totals. https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials and https://www.federalregister.gov/documents/2024/08/22/2024-18519/trade-regulation-rule-on-the-use-of-consumer-reviews-and-testimonials
- [Likely] A vendor citing a client's totals risks only a misleading impression; showing the base (45), the window (since launch) and the overall rating, not picked reviews, is the honest framing. Part 255 text was not read this run.
- [Guessing] No source gives a refresh cadence; monthly, or before each application goes out, is a judgement call. A read date months old starts to look neglected.
- Applied: PLAYBOOK copy rules gain one line (base, window, read date). The page's wording ("Google reviews grew ...") versus Google's suggested "on Google" is a copy question for Hugh, raised on PR #86 with a pick of leave as is.

## 2026-12-07: Is a self-hosted runner on Hugh's Mac safe and worth it for this public repo?

Question (issue #74, Hugh's 7 Dec ruling to move every repo's CI to his Mac). Four sources read by a research subagent.

- GitHub: "We recommend that you only use self-hosted runners with private repositories", because a fork of a public repo can run code on the runner by opening a pull request. [Certain] https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners
- Fork pull request approval has three settings; the default needs approval only for first time contributors, so anyone with one merged change runs without approval. "Require approval for all external contributors" is the strict one. [Certain] https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository
- A job level `if:` is checked before a job is given to a runner, so a skipped fork job never reaches the Mac; a skipped check counts as passing for branch protection. [Likely] (no doc page states either outright)
- Standard GitHub-hosted runners stay free for public repos; this repo's checks ran on GitHub on 7 Dec. The announced per minute charge for self-hosted runners was postponed with no new date. [Certain] https://docs.github.com/en/billing/concepts/product-billing/github-actions and https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/

So: built as PR #81 with a fork guard on every job, and the pick for Hugh is to keep it as the fallback for this repo. PLAYBOOK gains an Access note (with PR #81) and SECURITY item 11; no other PLAYBOOK change from research.

## 2026-12-06: How should unlisted per company pages stay out of search and still help?

Question (decision 0016, issue #58, not yet approved): how should `for/<company>/` pages be kept out of search and away from other companies, and what makes one help a recruiter? Five sources read by a research subagent.

- A meta robots `noindex` tag and an `X-Robots-Tag: noindex` header do the same job for Google; the header suits non HTML files. If robots.txt blocks the URL, Google never sees the `noindex` and can still list the bare URL from links. [Certain] https://developers.google.com/search/docs/crawling-indexing/block-indexing
- robots.txt is for crawl load, not for keeping a page out of Google. It is a public file, so a Disallow line would also list the path for anyone to read. [Certain] https://developers.google.com/search/docs/crawling-indexing/robots/intro
- Cloudflare Pages applies `_headers` rules to static assets, so one `/for/*` rule can send `X-Robots-Tag: noindex`; matching rules are joined, up to 100 rules. A new `_headers` file is a guarded path (R1). [Certain] https://developers.cloudflare.com/pages/configuration/headers/
- Leaving a URL out of a sitemap does not stop Google indexing it if it finds a link; `noindex` is the control. Still keep `/for/` out of any sitemap so it is not advertised. [Certain] https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
- `noindex` does nothing against someone typing `/for/<company>/`, so a company name slug is guessable. A short random suffix is a common obscurity step, but it is not security; anything sensitive needs a sign in. [Likely] (no primary source on how common it is)
- Hiring managers do read personal sites and want a short bio, projects with decisions and results, and content relevant to the role; they dislike rambling and off topic material. No source says a per application page reads as effort or as spam. [Likely, one article] https://www.themuse.com/advice/can-a-personal-website-help-your-job-search-what-6-hiring-managers-really-think
- What it means here: the smallest safe setup for #58 is a `_headers` rule `/for/*` with `X-Robots-Tag: noindex`, a meta robots `noindex` in each page, no `/for/` line in robots.txt or a sitemap, and a short random suffix on each slug if Hugh wants it harder to guess. Input for #58's plan gate; no PLAYBOOK change because #58 is not approved.

## 2026-12-05: What does rewriting git history achieve for names already in a public repo's old commits?

Question (decision 0015; PR #68 tonight removed names and meeting dates from the current notes, but old commits still hold them): does a history rewrite help, and what does it cost? Two primary sources read.

- A force push alone leaves old commits reachable by SHA in cached views on GitHub and through pull requests that reference them. [Certain] https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- Forks and other people's clones keep the old commits; GitHub says it cannot remove data from other users' clones. [Certain] (same page)
- Purging cached views and pull request references needs GitHub Support, which can dereference or delete affected pull requests and run garbage collection; dereferencing keeps pull request bodies and comments, so text quoted there stays. [Certain] (same page)
- GitHub says Support "won't remove non-sensitive data"; whether names count is GitHub's call. [Certain] (same page)
- A rewrite needs a mirror force push (branch protection off for the push) and gives every commit a new SHA, so commit hashes cited in STATE.md, issues and pull requests stop matching; `refs/pull/` refs cannot be rewritten by the owner. [Certain] (same page) and https://github.com/newren/git-filter-repo
- No source read says moving non-secret notes to a private repo is the simpler route. Moving them would stop future notes going public but would leave the old public history as it is. [Likely]
- What it means here: a rewrite removes the text from this repo's own branches only, breaks the SHAs the notes rely on, and may not get Support's help for names. These are inputs to Hugh's decision 0015 choice; the fleet does neither.

## 2026-12-04: Presenting a small pilot result so it reads as credible

Question (VISION, how employers read a portfolio; asked because PR #64 leads the home page with a three week review count): how should one unnamed venue's early numbers be shown, and what review rules must the system respect if an interviewer asks?

- Google's contribution policy bans incentivised reviews (no payment, discount or free goods for a review) and review gating ("selectively solicit positive reviews" or discourage negative ones). A loyalty plus review system must not reward the review itself and must send every guest the same prompt. [Certain] https://support.google.com/contributionpolicy/answer/7400114 . One forum post asks whether the Maps gating wording changed; not opened, so check the policy page itself before quoting it. [Guessing] https://www.seroundtable.com/google-removes-maps-review-gating-policy-34002.html
- Put the time window and the base beside the number, before and after with units, and pair it with a short account of what was done; "numbers show scale, stories show significance". [Guessing, one practitioner blog] https://scale.jobs/blog/how-to-measure-project-impact-in-portfolios
- No source found on attribution caveats or anonymised clients for portfolios; stating "one venue, three weeks, no control" is inference. [Guessing]
- What it means here: PR #64 already keeps the window ("first three weeks of the pilot") and "one venue" beside the counts; PR #64 question 5 asks Hugh to confirm the reward is not tied to a review. PLAYBOOK copy rules gain one line from the Google finding (the only clear one).

## 2026-12-03: Will the Close-Out walkthrough video play inline on iPhone Safari from Cloudflare Pages?

- Safari and iOS fetch video with HTTP range requests, and Cloudflare documents a case where its cache answers them with weak ETags and "Safari may reject the cached response entirely", so the video fails or shows black; its fix is two cache rules for `*.mp4` (strong ETags, then bypass cache). [Certain on the doc; Guessing that it applies to Pages] https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/
- Tonight the PR #56 preview answered a `Range: bytes=0-1` request for `walkthrough.mp4` with 200 and the whole file, twice, while aihugh.org answered the same request for `og.png` with 206 (Composio workbench). [Certain on what was seen; Guessing why]
- What it means here: the phone Hand test (PR #56 step 3) is the proof. If the video will not play inline, the next steps are a cache rule (a Cloudflare setting, Hugh's) or a smaller video; no PLAYBOOK change until one of them is shown to work.

## 2026-12-03 (folded from issue #52, night research): Naming the pilot venue and showing its results

- A customer quote used to promote a service is an endorsement under 16 CFR 255.0(b) ("product" includes a service, 255.0(d)); a result well above typical needs a typical results disclosure (Example 11). [Certain on the text; Likely it applies to a quote on the page] https://www.law.cornell.edu/cfr/text/16/255.0
- An endorsement must reflect the endorser's honest opinion, and a connection a reader would not expect (a friend, a relative, a free or discounted service) should be disclosed clearly; the Guides do not have the force of law but show how the FTC reads the FTC Act. [Certain] https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking
- No US rule found that needs a client's permission to name it in a portfolio; it is a contract and relationship question. A UK practice article advises written approval before using a client's metrics or testimonials. [Likely; UK general article] https://sprintlaw.co.uk/articles/freelancer-portfolio-rights/
- What it means here: until the venue owner gives a short written OK (kept with the business records, not in this repo), the page keeps "a bar" and shows no numbers. With the OK: name only as approved, show only approved counts labelled as an early read from one venue, keep any quote word for word, and disclose any connection beside it. All public wording, so a NEEDS HUGH: copy pull request. Not legal advice. Proposal #55 is the ask.

## 2026-12-02: How should the page present a demo built on made up data?

Question from VISION ("True", "Links work") and issue #49: Close-Out, a scene debrief demo with made up data, may get a portfolio entry once Hugh makes it public. Four practitioner pages, read by a Sonnet research subagent tonight; a fifth (NN/g) was rate limited. Evidence is thin: blogs of mixed rigour, no primary hiring data.

- **A live link is preferred; a GIF, screenshot or recorded walkthrough is the accepted fallback.** A live demo lets a reviewer "validate your claim in 30 seconds". [Likely] https://myengineeringpath.dev/genai-engineer/portfolio-guide/ and https://dev.to/pickuma/how-to-build-a-portfolio-project-that-survives-a-2026-recruiter-screen-49kp
- **A dead demo link stops the review.** If "your demo is a 404" the rest is never read; test the deployed link from a private window. Neither source says a broken link is worse than none. [Likely] (dev.to source above)
- **Naming limits and scope plainly reads as maturity.** A scoped working version beats "the full vision"; neither source prescribes a "built" versus "next" format. [Likely] https://fde.academy/blog/how-to-build-a-forward-deployed-engineer-portfolio
- **For forward deployed roles, work on clean sample data alone is a weak signal;** evidence of real use counts more. This backs a plain "concept demo, made up data" label and no outcome claims, which the copy rules already require. [Likely] (fde.academy source above)
- **No source found on how to word a sample data label.** Any wording is house judgement, so it goes to Hugh as copy. [Guessing] https://www.kdnuggets.com/how-to-use-synthetic-data-to-build-a-portfolio-project (says nothing on disclosure)
- **For this repo.** When #49 is unblocked: the entry links the live demo, labels it a concept demo with made up data, keeps "built" and "would build next" in separate lines, and the online link check (`npm run check:online`) runs before the pull request goes to Hugh. No PLAYBOOK change: the evidence is too thin and the copy rules already cover it.

## 2026-12-01 (late run): What headers does Cloudflare Pages send aihugh.org, and should the site add a `_headers` file?

Question from VISION ("fast", "safe") and SECURITY: page speed and browser hardening on the live site. Two Cloudflare docs pages, read by a Sonnet research subagent tonight, plus a live request to aihugh.org from the Composio workbench at 11:50pm CT.

- **Live headers on the home page tonight:** `Cache-Control: public, max-age=0, must-revalidate`, `Content-Encoding: gzip`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. No Content-Security-Policy, X-Frame-Options, Permissions-Policy or Strict-Transport-Security. [Certain] (request tonight)
- **Those are Pages defaults.** Static assets get `max-age=0, must-revalidate` plus an ETag, so a repeat visit is a cheap 304, and Pages serves Brotli or gzip where it can. Cloudflare advises against custom caching on Pages. [Certain] https://developers.cloudflare.com/pages/configuration/serving-pages/
- **A `_headers` file in the output folder (here the repo root) adds headers to static responses.** Up to 100 rules, 2,000 characters a line; matching rules merge; redirects from `_redirects` win, so a redirect response does not carry them. [Certain] https://developers.cloudflare.com/pages/configuration/headers/
- **A CSP for this page needs `'unsafe-inline'` or a hash per inline block,** because the CSS and JS are inline; hashes break on every edit. A policy of `default-src 'self'` with inline script and style allowed still blocks third party origins and framing (`frame-ancestors 'none'`). [Likely] (subagent's knowledge of MDN and OWASP, not fetched tonight)
- **HSTS for a custom domain is usually a Cloudflare zone setting, not `_headers`.** [Guessing] (not read in a source tonight)
- **For this repo.** Caching and compression need nothing. A `_headers` file is a new top level file that changes how every visitor's browser treats the page, so it is a guarded change for Hugh: an idea for the Planner (smallest form: `X-Frame-Options: DENY`, a `Permissions-Policy` that turns off camera, microphone and location, and the CSP above), checked with the site check's console error test before it ships. No PLAYBOOK change tonight: the finding is clear on facts but the change itself is Hugh's call.

## 2026-12-01: Does Person structured data help an employer who searches Hugh's name find aihugh.org?

Question from VISION ("Current", "Links work") and the job search priority: when an employer searches Hugh's name, does markup help the page show up with the right name and links? Three sources, read by a Sonnet research subagent tonight, under 10 minutes. The page has no JSON-LD today (`index.html`, 1 Dec).

- **Google documents ProfilePage markup and lists a blog "About Me" page as a valid use.** It requires `mainEntity` (a Person) and `name`, and recommends `sameAs`, `description`, `image` and `alternateName`. [Certain] https://developers.google.com/search/docs/appearance/structured-data/profile-page
- **That page names no rich result for a personal site.** It ties the markup to content from online communities (Discussions and Forums). It does not mention `jobTitle`, though schema.org Person defines it. [Likely] https://schema.org/Person
- **Markup must describe content visible on the page, must not mislead, and carries no promise of any display;** breaches can bring a manual action. [Certain] https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- **The smallest safe markup is a Person with `name`, `url` and `sameAs` pointing only at profile links already on the page.** No source shows it changes ranking for a name search. [Likely] for the first part, [Guessing] for any search benefit.
- **For this repo.** Any JSON-LD goes in `index.html`, a guarded path, and its values are employer facing wording, so it would be a NEEDS HUGH pull request with every value matching visible text. Low value, low risk: an idea for the Planner, not a fleet build. No PLAYBOOK change: the finding shows no clear benefit and the guarded change rule already covers it.

## 2026-11-30: What switches off a weekly scheduled workflow or Dependabot in a quiet public repo?

Question from issue #38 (weekly link check: "switched off after 60 days without repo activity [Likely, not verified]") and PR #42 (Dependabot version updates). Four GitHub docs pages, read by a Sonnet research subagent tonight, about 10 minutes.

- **Scheduled workflows stop after 60 quiet days in a public repo.** "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days." The docs do not define "activity" or say how the owner is told. Re-enable from the Actions tab ("Enable workflow") or `gh workflow enable`. [Certain] https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows
- **Whether a merged Dependabot pull request counts as activity is not documented.** A merge is a commit to `main`, so it very likely does. [Guessing]
- **Scheduled runs use the default branch only, and their notices go to "the user who last modified the cron syntax in the workflow file".** [Certain] https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- **Dependabot pauses itself in an inactive repo.** Inactive means a Dependabot pull request has been open over 90 days with no user action in that time (merging or closing one of its pull requests, editing `dependabot.yml`, an `@dependabot` command). While paused it opens no version or security pull requests; any of those actions resumes it. It never pauses if it never opened a pull request. [Certain] https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependabot-updates-stopped
- **What this means here.** The fleet has merged to `main` every night from 24 to 30 Nov (git log), so neither limit bites while it runs. If the fleet stops, the 60 day rule would switch off #38's schedule silently, and Dependabot would pause after 90 days of unhandled pull requests. #38's acceptance criteria include a `workflow_dispatch` trigger, so Hugh can run it and switch it back on by hand. [Likely]

## 2026-11-29: Which WCAG 2.2 criteria does the axe based site check miss?

Question from VISION.md "Fast and accessible" (no axe violations is the bar today) and PLAYBOOK Every night step 3: does "no axe violations" mean the page meets WCAG 2.2 AA? Three sources, about 10 minutes, plus two tests on the page tonight.

- **WCAG 2.2 adds six A and AA criteria and drops one.** AA: 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.3.8 Accessible Authentication (Minimum). A: 3.2.6 Consistent Help, 3.3.7 Redundant Entry. 4.1.1 Parsing "is obsolete and removed". 2.4.11: "When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content." [Certain: W3C] https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- **axe-core tests only one of them.** Deque: "the `target-size` rule is likely the only rule for WCAG 2.2 that will be added to axe-core", because so few new criteria "can be automated without false positives"; the rule is "off by default". [Certain: Deque, axe-core 4.5 release post, Oct 2022] https://www.deque.com/blog/axe-core-4-5-first-wcag-2-2-support-and-more/
- **The site check does run `target-size`.** In axe-core 4.14.1 the rule has `enabled: false`, but `runOnly` with the `wcag22aa` tag (as `tools/check-site/check.mjs` passes) runs it: 12 targets pass at 390 and 1280 px, 0 violations. [Certain: run tonight]
- **Focus Not Obscured is a manual check.** GOV.UK's accessibility team treats the new criteria as "clues" to inspect by hand, for example anything "'sticky' (for example, unmoving) when scrolling" that "covers up focussed content". [Likely: GOV.UK accessibility blog, Mar 2024] https://accessibility.blog.gov.uk/2024/03/13/wcag-2-2-detective-skills/
- **The page passes a scripted keyboard pass today.** Tabbing through all 17 focusable items at 390 x 844 and 1280 x 844: each one is in the viewport, not covered at its centre (`elementFromPoint`), and shows an outline. The page has no `position: fixed` or `sticky`, no form, no drag and no sign in, so 2.5.7, 3.3.7 and 3.3.8 do not apply, and 3.2.6 is about help repeated across pages (one page here). [Certain: run tonight, against main 24b882b]

**What it means here.** "No axe violations" covers 2.5.8 but not 2.4.11. The page meets 2.5.8 because axe's target-size rule passes, and 2.4.11 because nothing is sticky and the keyboard pass is clean [Certain]. The risk is a later change, such as a sticky header in a copy refresh, that axe would pass. A keyboard focus check in `tools/check-site` would catch it; that is a new check, so it is an idea for the Planner, not a fleet build.

**PLAYBOOK change:** Every night step 3 gains one line: axe covers Target Size but not Focus Not Obscured, so any change that adds a sticky or fixed element, a form, drag, or a sign in gets a hand check against 2.4.11, 2.5.7, 3.3.7 and 3.3.8, including a keyboard pass at 390 and 1280. Clear because two primary sources (W3C, Deque) agree and tonight's test confirms what the check runs.

## 2026-11-28: What do hiring managers for applied AI roles want to see about how the work was tested?

Question from VISION.md open questions (what hiring managers look for first), narrowed to applied AI and LLM engineer roles, which the 24 Nov entry did not cover. Four sources, about 15 minutes; two authors say they hire, two are a blog and a vendor.

- **Evals against a baseline are the core signal.** A practitioner who says he has spent six months "on the other side of the interview table, hiring AI engineers" wants candidates to "prove that you can ship a small AI product end to end, measure it against a real baseline", writes "Evals are the unit tests of AI engineering", and lists "No baseline" as a red flag. Framework names on a resume are "weak evidence now". [Likely: practitioner essay, Mar 2026, updated Aug 2026] https://www.louisbouchard.ai/what-i-look-for-when-hiring-ai-engineers/
- **Interviewers probe how the eval was built.** A guide co-written by an ML lead asks candidates "How did you collect the initial evaluation data and build the eval harness?" and says "having a basic understanding of evals is key for anyone building ML-powered products." [Likely: practitioner guide by two authors, Jul 2024] https://eugeneyan.com/writing/how-to-interview/
- **Failures and shipped systems beat credentials.** "Portfolio evidence beats credentials", and interviewers should "walk you through a project where the first approach failed." [Guessing: essay, author does not say he hires, Apr 2026] https://tianpan.co/blog/2026-04-16-hiring-llm-engineers-interview-what-to-test
- **A portfolio alone is weak without follow up.** "A polished portfolio offers limited signal without follow-up"; "Shipped systems create confidence." [Guessing: hiring marketplace content, Aug 2026] https://underdog.io/blog/how-to-hire-ai-engineers

**What it means here.** All four put shipped work ahead of credentials; the two authors who say they hire also name evals against a baseline. Hugh's page already leads with the Shayke evaluation story, which fits. Each project write up should say how the work was tested or measured (an eval, a baseline, a pilot check) when that is on record, and say plainly when it is not, rather than list tools [Likely]. Any such wording on the page still goes through a "NEEDS HUGH: copy" pull request.

**PLAYBOOK change:** the project write up format gains "How it was tested (an eval, a baseline or a pilot check, only if on record)", because both practitioner sources who hire name evals against a baseline [Likely]; the other two back only "shipped over credentials". Nothing else in the format changes.

## 2026-11-27: How do we keep repo files off aihugh.org on Cloudflare Pages?

Question from PLAYBOOK "The site" (the `_redirects` note was tagged [Likely; check after each deploy]) and issue #20. Four sources, about 15 minutes, plus a direct check of the live site.

- **Repo files outside the `_redirects` rules are served today.** On 27 Nov 2026 at about 2:10am CT, `https://aihugh.org/CLAUDE.md`, `/.gitignore`, `/.github/workflows/check-site.yml` and `/.claude/settings.json` all returned 200 with the raw file; `/docs/STATE.md` and `/tools/check-site/package.json` returned 302 to the home page. [Certain: fetched tonight] The repo is public, so nothing secret is exposed, but agent files sit on the domain employers open.
- **A redirect wins over a file at the same path.** Cloudflare's docs: "Redirects are always followed, regardless of whether or not an asset matches the incoming request." Limits are 2,000 static and 100 dynamic rules; allowed codes are 301, 302, 303, 307, 308 and 200 proxying, default 302; one splat per rule. [Certain: Cloudflare docs] https://developers.cloudflare.com/pages/configuration/redirects/
- **Pages publishes the build output directory, and there is no ignore file.** With no framework the build command is left blank; the build output directory is "where your application's content lives", and it can be a subfolder. The official pages read list no `.cfignore` or exclude list. [Likely: Cloudflare docs; the subfolder point is inferred from the presets] https://developers.cloudflare.com/pages/configuration/build-configuration/ and https://developers.cloudflare.com/pages/framework-guides/deploy-anything
- **One practitioner found a deployed `.claude/settings.json` stayed reachable, and says removed files can stay reachable for up to a week.** [Guessing: personal blog, Dec 2025, not checked against Cloudflare's docs] https://jmasson-net.pages.dev/posts/2025-12-excluding-files-from-cloudflare-pages

**What it means here.** Two fixes, both Hugh's: (1) the quick one, issue #20 widened to add `_redirects` rules for `/CLAUDE.md`, `/.gitignore`, `/.github/*` and `/.claude/*`, plus a check that every tracked top level path is covered; (2) the lasting one, move the page files into one folder (for example `site/`) and set that as the build output directory in the Cloudflare Pages project, so only the page is published whatever the repo grows to [Likely]. Option 2 changes a Cloudflare setting and guarded paths, so it is a proposal for Hugh, never a fleet build.

**PLAYBOOK change:** "The site" now records which paths are served (checked tonight), that a redirect beats a file, and an after deploy check (home page 200 with the right title, `/docs/STATE.md` 302 to `/`). "Access notes" records two working facts from tonight's run, not from research: the Composio workbench reached aihugh.org and the Cloudflare preview (Python `requests`, and Debian `chromium` driven by Playwright for the PR #26 screenshots) while this shell could not; and screenshots went on a separate branch so the PR #26 diff stayed one line.

## 2026-11-26 (folded 27 Nov from issue #24): The page gives employers no LinkedIn or resume link

Filed by the night shift as research only. The live page and the PR #4 draft both end with only an email link and a GitHub link [Certain: index.html on main, read 27 Nov].

- 64% of employers say they have viewed a job seeker's professional network profile (such as LinkedIn) before hiring. A recruitment firm's survey, 14 Dec 2022; sample size not stated. [Likely] https://www.robertwalters.co.uk/insights/career-advice/blog/64-percent-of-employers-view-candidate-professional-social-network-profiles-before-hiring.html
- "86% of employers will visit your portfolio website if you include the link", and the portfolio, resume and LinkedIn should point at each other. Attributed to FlexJobs with no date, on an affiliate page (Feb 2026). [Guessing] https://blog.theinterviewguys.com/do-you-need-a-portfolio-website/

**What it means here.** A LinkedIn link and a resume link next to email and GitHub is public wording, so it goes through a "NEEDS HUGH: copy" pull request, ideally in the PR #4 review (proposal issue #25). A resume linked from a public page should carry no phone number or home address [Guessing]. The LinkedIn URL and which resume file are not in any doc read [VERIFY with Hugh].

**PLAYBOOK change:** none.

## 2026-11-26: What exhibit works when the code is private?

Question from VISION.md next steps ("an exhibit per project ... since the code is private"). Five sources (one read through a summary), about 15 minutes. None cites a study or outcome data.

- **A written account beats screenshots for work you cannot show.** A recruitment firm's guide favours describing the problem, the method, the stack and how it was tested over product screenshots for confidential engineering work. [Likely: recruiter guide, 2026; read through a summary, not quoted] https://www.randstad.com.au/career-advice/career-tips/how-to-showcase-engineering-project-works-under-nda/
- **Interviewers expect limits and probe the reasoning.** Developers interviewed by an editorial site say hiring managers "are rarely expecting a production org walkthrough" and that "the artifact proves nothing" on its own; explaining trade offs and constraints is what counts. [Likely: editorial, Salesforce developers, undated] https://www.salesforceben.com/salesforce-developers-cant-show-their-best-work-so-how-do-they-get-hired/
- **A short demo, if any.** One vendor says "Length: 60 to 120 seconds" and "Three minutes is the hard ceiling", paired with a written breakdown. Another says project videos "should be 60-90 seconds each", but that for highly technical roles a talking video "isn't going to impress anyone": show dashboards, code samples and documentation instead. [Guessing: two vendor blogs, Jul and Jan 2026, no data] https://slategit.com/blog/video-walkthroughs-for-portfolio-projects and https://eportfolio-c0z.pages.dev/blog/2026-01-23-video-portfolios-when-they-work-and-when-they-dont
- **Reviewers rarely run anything.** "They rarely clone and run anything"; "Visual proof that it runs beats any paragraph." [Guessing: practitioner post, undated, about public repos] https://dev.to/pickuma/how-to-build-a-portfolio-project-that-survives-a-2026-recruiter-screen-49kp

**What it means here.** For the three private projects, the cheapest strong exhibit is the write up itself (problem, one decision and its trade off, how it was tested), which PR #4 already drafts, plus one screenshot of the thing running, cleared by Hugh for client and guest data [Guessing]. A narrated demo of 60 to 120 seconds is optional and lower value for engineer titled roles [Guessing]. Any screenshot or video goes through Hugh (PLAYBOOK project write up format, "Exhibit"; VISION next step 3; decision 0007).

**PLAYBOOK change:** none; the sources disagree on video and none has data.

## 2026-11-25: One page, or a page per project?

Question from VISION.md open questions. Two of three sources loaded, about 10 minutes.

- **For engineering portfolios there is little data.** The only engineering source found is a vendor blog: a one page portfolio "makes a depth claim", a multi project site "makes a range claim", and with "three or more projects that are each finished, documented" a multi project layout "usually serves you better". Its reading times (two to three minutes on one story, 15 to 30 seconds per project title) cite no study. [Guessing: vendor blog selling portfolio sites, 27 Jun 2026] https://slategit.com/blog/one-pager-vs-multi-project-developer-portfolio
- **Reviewers skim, so the summary goes first.** A survey of 100+ design reviewers: "80% of recruiters say they spend 3 minutes or less" on a portfolio, while most design managers spend 5 to 10 minutes. Its advice: "have the summary at the top for the recruiter and then to link off to the full case study" for the manager. [Likely for design roles; Guessing that it carries over to forward deployed roles; undated, about 2020] https://uxdesign.cc/ever-wonder-how-recruiters-look-at-your-design-portfolio-cc8dd1ecb698
- A Blind thread on whether managers read long case studies did not load.

**What it means here.** Hugh now has five pieces of work for the page (Shayke evaluation, SwipeBy, and the three in PR #4). The sources differ: the survey favours a short summary on top for a reader who skims, and the vendor blog favours separate pages once three or more projects are finished and documented. A middle path is one page of short summaries that scans in under three minutes, linking to a fuller page per project once that page exists [Guessing]. PR #4's short write ups fit the first half. The choice stays Hugh's (VISION.md).

**PLAYBOOK change:** none; the finding is not clear enough.

## 2026-11-24: What do hiring managers for forward deployed and applied AI roles look for first in a portfolio?

Question from VISION.md open questions. Three sources read, about 15 minutes.

- **Frame past work by customer outcome, not by what was implemented.** A hiring guide for forward deployed engineers names this as its green flag: "I deployed a pipeline that cut a customer's processing from three days to four hours" beats "I built a data pipeline". It also says customer empathy and comfort with ambiguity are the hardest things to screen for. [Likely: one recruiter firm's guide, Sep 2026] https://www.paraform.com/insights/how-to-hire-a-forward-deployed-engineer
- **Two or three finished systems up front, each with an exhibit a stranger can open.** Reviewers look for verifiable evidence (repo, merged pull request, write up), a short note on trade offs, failures and cost, and a project a reviewer can understand without asking the author. [Likely: careers site guide, 2 Nov 2026, general software roles] https://underdog.io/blog/software-engineer-portfolio
- **Show the reasoning behind decisions.** A cold read scans for "reasoned design decisions under real constraints": problem, process, decisions (including rejected options and why), outcomes with how they were measured; keep each case study short. [Likely for design and UX roles; Guessing that it carries over to forward deployed roles] https://mentorcruise.com/blog/how-to-write-a-ux-case-study-that-passes-the-hiring-managers-cold-read/

**What it means here.** Each project write up should lead with who it was for and what changed for them, then what was built and one decision with its trade off. Hugh's three new projects sit in private repos, so the "exhibit" cannot be a code link; a screenshot or a short recorded walkthrough Hugh approves is the likely substitute [Guessing]. Where no result is on record, the write up says the status plainly (live, pilot, not launched) instead of inventing an outcome.

**PLAYBOOK change:** project write up format added (Problem, For whom, What was built, One decision, Result on record or status, Exhibit).
