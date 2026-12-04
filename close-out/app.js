(function () {
  "use strict";
  const D = window.CLOSEOUT;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  if (!D) { document.body.insertAdjacentHTML("afterbegin", "<p style='padding:16px'>Data file missing. Run <code>python -m pipeline.run</code>.</p>"); return; }

  const order = Object.keys(D.variants);
  let current = "a_base";
  try { const saved = localStorage.getItem("closeout.variant"); if (saved && D.variants[saved]) current = saved; } catch (e) { /* storage may be blocked */ }
  let currentForm = "incident";
  const baseText = Object.fromEntries((D.variants.a_base?.lines || []).map((l) => [l.id, l.text]));

  const statusChip = (s) => `<span class="st ${s === "n/a" ? "na" : esc(s)}">${esc(s === "n/a" ? "n/a" : s)}</span>`;
  const refs = (lines) => (lines || []).map((id) => `<button class="lineref" data-line="${esc(id)}" aria-label="Go to line ${esc(id)}">${esc(id)}</button>`).join("");
  const valueText = (v) => ({ not_yet: "Not yet: she'll think about it", not_answered: "Not answered", yes: "Yes", no: "No" }[v] || v);

  // Header eval line
  const ev = D.eval;
  $("#eval-line span").textContent = D.meta.score_shown
    ? `${ev.passed}/${ev.total} expected results met across ${ev.variants} variants (pipeline run, ${D.meta.model}).`
    : "Pipeline not yet run end to end. No score shown.";
  $("#built").textContent = `Built ${D.meta.built}. Data produced by: ${D.meta.produced_by === "pipeline" ? "the pipeline (" + D.meta.model + ")" : "the build session (no API key), with every quote checked by code"}.`;

  // Video, if a recording exists
  const vid = $("#walkthrough");
  if (!window.__REC__) vid.addEventListener("loadedmetadata", () => { $("#video-wrap").hidden = false; });

  function renderTabs() {
    $("#variant-tabs").innerHTML = order.map((id) =>
      `<button role="tab" data-v="${esc(id)}" aria-selected="${id === current}">${esc(D.variants[id].title)}</button>`).join("");
    $("#variant-about").textContent = D.variants[current].about;
  }

  function renderChecks(v) {
    $("#checks").innerHTML = v.checks.map((c, i) => {
      const parts = c.parts.map((p) => {
        const ev = p.evidence.filter((e) => e.status !== "missing");
        const q = ev.map((e) => `“${esc(e.quote)}” ${refs(e.lines)}`).join("<br>");
        return `<li class="part">${statusChip(p.status)}<span>${esc(p.label)}</span>${q ? `<span class="q">${q}</span>` : ""}</li>`;
      }).join("");
      const rep = c.reported ? `<p class="reported"><b>${esc(c.reported.label)}</b> ${esc(valueText(c.reported.value))} ${c.reported.quote ? `<span class="muted">“${esc(c.reported.quote)}”</span> ${refs(c.reported.lines)}` : ""}</p>` : "";
      const also = (c.also_cited || []).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.citation)}</a>`).join(" · ");
      return `<li class="check">
        <div class="check-head"><h3><span class="n">${i + 1}</span>${esc(c.short)}</h3>${statusChip(c.status)}</div>
        <p class="cite"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.citation)}</a>${also ? " · also " + also : ""} <span class="muted">· ${c.kind === "law" ? "Law" : "Cleveland policy"}</span></p>
        <p class="wording">${esc(c.wording)}</p>
        <ul class="parts">${parts}</ul>${rep}
        <details><summary>Clause text</summary><blockquote>${esc(c.clause_quote)}</blockquote></details>
      </li>`;
    }).join("");
  }

  function renderBefore(v) {
    const items = v.before_you_leave;
    $("#before").innerHTML = items.length ? items.map((it) => {
      const tagClass = it.kind === "best_practice" ? "tag bp" : "tag";
      const cite = it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.citation)}</a>` : esc(it.citation);
      return `<li class="${esc(it.kind)}"><span class="${tagClass}">${esc(it.tag)} · ${cite}</span>${esc(it.text)}</li>`;
    }).join("") : `<li>Nothing outstanding.</li>`;
  }

  function fieldRow(f) {
    const down = f.downgraded ? `<span class="down">Downgraded: ${esc(f.downgraded)}</span>` : "";
    return `<div class="field ${esc(f.status)}"><dt>${esc(f.label)}</dt><dd><span class="v">${esc(valueText(f.value))}</span>
      <span class="meta">${statusChip(f.status)} ${refs(f.lines)}</span>${down}</dd></div>`;
  }

  function renderForm(v) {
    const F = v.forms;
    let html = "";
    if (currentForm === "incident") {
      html += `<dl class="fields">${F.incident.fields.map(fieldRow).join("")}</dl>`;
      html += `<h3 class="subhead">Alleged offender's statements (as given)</h3><dl class="fields">${F.incident.suspect_statements.map((s, i) =>
        fieldRow({ label: `Statement ${i + 1}`, value: s.summary + ` (“${s.quote}”)`, status: s.status, lines: s.lines, downgraded: s.downgraded })).join("")}</dl>`;
      html += F.incident.inconsistencies.map((inc) => `<div class="incon"><b>Inconsistency: ${esc(inc.about)}</b> ${statusChip(inc.status)}<br>${esc(inc.note)}
        <ul>${inc.items.map((it) => `<li>“${esc(it.quote)}” ${refs([it.line])}</li>`).join("")}</ul></div>`).join("");
    } else if (currentForm === "dale") {
      const d = F.dale;
      html += `<p class="muted">${esc(d.title)}. ${esc(d.note)}</p>`;
      html += `<dl class="fields">${fieldRow(d.declined)}${d.rows.map((r) => fieldRow({ label: `Q${r.n}. ${r.paraphrase}`, value: r.answer, status: r.status, lines: r.lines, downgraded: r.downgraded })).join("")}
        ${fieldRow({ label: "Yes answers (counted by code)", value: String(d.yes_count_by_code), status: d.declined.status === "proven" ? "n/a" : "proven", lines: [] })}
        ${d.officer_total ? fieldRow(d.officer_total) : ""}${fieldRow(d.further_review)}</dl>`;
    } else {
      const e = F.evidence;
      html += `<dl class="fields">${e.items.map((it) => fieldRow({ ...it, label: it.item })).join("")}${fieldRow({ ...e.weapons_note, label: "Weapons seized" , value: e.weapons_note.status === "missing" ? "Not in transcript" : "None: " + e.weapons_note.value })}</dl>`;
    }
    $("#form").innerHTML = html;
  }

  function renderTranscript(v) {
    $("#transcript").innerHTML = v.lines.map((l) => {
      const changed = current !== "a_base" && baseText[l.id] !== l.text;
      const who = D.meta.speakers[l.speaker]?.label || l.speaker;
      return `<li id="line-${esc(l.id)}" data-line="${esc(l.id)}" tabindex="0" class="${changed ? "changed" : ""}">
        <span class="id">${esc(l.id)}</span><span><span class="who">${esc(who)}${changed ? " · changed in this variant (no audio)" : ""}</span><span class="txt">${esc(l.text)}</span></span></li>`;
    }).join("");
  }

  function renderEval() {
    const vs = order.map((id) => D.variants[id]);
    if (!D.eval.score_shown) {
      $("#eval").innerHTML = `<p>Six variants, each with expected results in <code>data/eval/expected.json</code>. The score is shown only when the one-command pipeline has run end to end with an API key. <b>Pipeline not yet run end to end.</b></p>
        <table class="ev"><thead><tr><th>Variant</th><th>What changes</th></tr></thead><tbody>${vs.map((v) => `<tr><td>${esc(v.title)}</td><td>${esc(v.about)}</td></tr>`).join("")}</tbody></table>`;
      return;
    }
    $("#eval").innerHTML = `<table class="ev"><thead><tr><th>Variant</th><th>Expected results met</th></tr></thead><tbody>${vs.map((v) => {
      const r = D.eval.per_variant[v.id] || [];
      const fails = r.filter((a) => !a.pass);
      return `<tr><td>${esc(v.title)}</td><td>${r.length - fails.length}/${r.length}${fails.length ? "<br><span class='muted'>Missed: " + fails.map((f) => esc(f.label + " (" + f.detail + ")")).join("; ") + "</span>" : ""}</td></tr>`;
    }).join("")}</tbody></table>`;
  }

  function render() {
    const v = D.variants[current];
    renderTabs(); renderChecks(v); renderBefore(v); renderForm(v); renderTranscript(v);
  }

  // Audio
  const player = $("#player");
  function goToLine(id, play) {
    const li = document.getElementById("line-" + id);
    document.querySelectorAll(".transcript li.hl").forEach((x) => x.classList.remove("hl"));
    if (!li) return;
    li.classList.add("hl");
    li.scrollIntoView({ block: "center", behavior: "smooth" });
    const line = D.variants[current].lines.find((l) => l.id === id);
    const a = D.audio[id];
    if (play && a && line && baseText[id] === line.text) {
      document.querySelectorAll(".transcript li.playing").forEach((x) => x.classList.remove("playing"));
      li.classList.add("playing");
      player.src = a.src;
      player.play().catch(() => {});
    }
  }
  player.addEventListener("ended", () => document.querySelectorAll(".transcript li.playing").forEach((x) => x.classList.remove("playing")));

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-v],[data-form],.lineref,.transcript li");
    if (!t) return;
    if (t.dataset.v) { current = t.dataset.v; try { localStorage.setItem("closeout.variant", current); } catch (err) { /* ignore */ } render(); }
    else if (t.dataset.form) {
      currentForm = t.dataset.form;
      document.querySelectorAll("#form-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b === t)));
      renderForm(D.variants[current]);
    } else if (t.classList.contains("lineref")) goToLine(t.dataset.line, true);
    else if (t.dataset.line) goToLine(t.dataset.line, true);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".transcript li")) { e.preventDefault(); goToLine(e.target.dataset.line, true); }
  });

  render();
  renderEval();
})();
