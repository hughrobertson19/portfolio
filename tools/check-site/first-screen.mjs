// First screen check (issue #100, decision 0019): at 390 x 844 the home page shows Hugh's name,
// his target role line and one photo with alt text, with no button or call to action above them.
// checkFirstScreen(page) takes a Playwright page already loaded at VIEWPORT and returns { ok, detail }.
export const VIEWPORT = { width: 390, height: 844 };
export const DEFAULTS = {
  name: "Hugh Robertson",
  // The target roles named on the page; any one of these words makes a line the role line.
  role: /\b(engineer|strategist|implementation lead|customer success)\b/i,
};

export async function checkFirstScreen(page, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const found = await page.evaluate(({ name, roleSource, roleFlags }) => {
    const roleRe = new RegExp(roleSource, roleFlags);
    const fold = window.innerHeight;
    const visible = (el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) !== 0 && r.width > 0 && r.height > 0;
    };
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
    };
    const label = (el) => (el.innerText || el.value || el.getAttribute("aria-label") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
    const all = [...document.body.querySelectorAll("*")];

    const nameEl = all.find((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === name));
    // The role line is the innermost visible element naming a target role (so a wrapper around the whole page never counts).
    const names = (el) => roleRe.test(el.innerText || "");
    const roleEl = all.find((el) => visible(el) && names(el) && ![...el.querySelectorAll("*")].some((d) => visible(d) && names(d)));
    const imgEl = [...document.images].find(visible);

    const ctaSel = "button, [role=button], input[type=submit], input[type=button], a[class*=btn], a[class*=button], a[class*=cta]";
    const ctas = [...document.querySelectorAll(ctaSel)].filter(visible).map((el) => ({ label: label(el), ...box(el) }));

    return {
      fold,
      name: nameEl ? box(nameEl) : null,
      role: roleEl ? { ...box(roleEl), text: label(roleEl) } : null,
      img: imgEl ? { ...box(imgEl), alt: (imgEl.getAttribute("alt") || "").trim() } : null,
      ctas,
    };
  }, { name: o.name, roleSource: o.role.source, roleFlags: o.role.flags });

  const problems = [];
  const inFold = (b) => b.top >= 0 && b.bottom <= found.fold;
  if (!found.name) problems.push(`name "${o.name}" not found`);
  else if (!inFold(found.name)) problems.push(`name is below the first screen (bottom ${Math.round(found.name.bottom)}px of ${found.fold})`);
  if (!found.role) problems.push("no role line naming a target role");
  else if (!inFold(found.role)) problems.push(`role line is below the first screen (bottom ${Math.round(found.role.bottom)}px of ${found.fold})`);
  if (!found.img) problems.push("no photo");
  else {
    if (!inFold(found.img)) problems.push(`photo is below the first screen (bottom ${Math.round(found.img.bottom)}px of ${found.fold})`);
    if (!found.img.alt) problems.push("photo has no alt text");
  }

  // A call to action counts if its top is above the bottom of the lowest of the three parts found
  // (name and role line only, when there is no photo), capped at the first screen, so the reasons stay separate.
  const parts = [found.name, found.role, found.img].filter(Boolean);
  if (parts.length) {
    const lowest = Math.min(found.fold, Math.max(...parts.map((b) => b.bottom)));
    const above = found.ctas.filter((c) => c.top < lowest);
    for (const c of above.slice(0, 3)) problems.push(`call to action "${c.label}" sits above the name, role line and photo`);
    if (above.length > 3) problems.push(`and ${above.length - 3} more calls to action above them`);
  }

  return problems.length
    ? { ok: false, detail: problems.join("; ") }
    : { ok: true, detail: `name, role line ("${found.role.text}") and photo with alt text in the first ${VIEWPORT.width} x ${VIEWPORT.height} screen, no call to action above them` };
}
