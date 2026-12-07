/*
 * Privacy Law Atlas — UI (hash-routed, no build step).
 * Views: explorer (countries + law files) · country profile · law file (js/lawdoc.js) · compare · compliance starter · checklist (js/checklist.js) · regulators · change feed · method
 * Audience: software, IT and corporate teams — labels and guidance are framed around what systems must do.
 */
(function () {
  const A = window.ATLAS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TODAY = new Date().toISOString().slice(0, 10);
  const fmtDate = (d) => d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("pla:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("pla:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const SHORT = { "US-CA": "CAL", "US-CO": "COL", "US-CT": "CON", "US-TX": "TEX", "US-VA": "VIR", "UK": "UK", "EU": "EU" };
  const REGIONS = ["Europe", "Americas", "Asia-Pacific", "Middle East & Africa"];

  /* ───────── shared bits ───────── */
  function cite(c) {
    if (!c) return `<span class="cite none">Source pending</span>`;
    const s = A.SOURCES[c.src];
    if (!s) return `<span class="cite none">Unknown source</span>`;
    const label = c.pin ? c.pin : s.publisher;
    return `<a class="cite" href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title)} — ${esc(s.publisher)} (${esc(A.TIERS[s.tier].label)})"><span class="tier tier-${s.tier}">T${s.tier}</span><span class="pin">${esc(label)}</span></a>`;
  }
  function statusChip(st) {
    const m = A.STATUS[st] || { label: st, tone: "muted" };
    return `<span class="chip tone-${m.tone}"><span class="dot"></span>${esc(m.label)}</span>`;
  }
  function reviewChip(r) {
    return r.status === "verified"
      ? `<span class="chip tone-ok" title="Verified by a legal reviewer against Tier 1 sources">✓ Verified ${fmtDate(r.lastReviewed)}</span>`
      : `<span class="chip tone-warn" title="AI-assisted draft. Not yet verified by a legal reviewer against primary sources.">Draft · pending review</span>`;
  }
  const flag = (j) => `<span aria-hidden="true">${j.flag}</span>`;
  const jname = (j) => j.parent && j.id.startsWith("US-") ? `${j.name}, US` : j.name;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function download(name, text, type) {
    const blob = new Blob([text], { type: type || "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const allEvents = () => A.J.flatMap(j => j.timeline.map(e => Object.assign({ j }, e))).sort((a, b) => a.date.localeCompare(b.date));
  const icon = {
    warn: `<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>`,
    info: `<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>`
  };

  /** Mark which chip in a single-choice group is selected. */
  function setChips(group, key, value) {
    if (group) group.querySelectorAll(`[data-${key}]`).forEach(x => x.setAttribute("aria-pressed", String(x.dataset[key] === value)));
  }
  /**
   * Single-choice filter chips. Clicking a chip selects it; clicking the chip that is
   * already selected goes back to the "All" chip, so a filter can always be undone.
   */
  function chipFilter(group, key, allValue, onPick) {
    if (!group) return;
    group.addEventListener("click", e => {
      const b = e.target.closest(`[data-${key}]`); if (!b || !group.contains(b)) return;
      let v = b.dataset[key];
      if (b.getAttribute("aria-pressed") === "true" && v !== allValue) v = allValue;
      setChips(group, key, v);
      onPick(v);
    });
  }

  /* ───────── views ───────── */
  const view = {};
  A.UI = { view, esc, cite, statusChip, reviewChip, fmtDate, jname, store, toast, download, icon, TODAY, chipFilter, setChips };
  let exState = { region: "All", status: "All", map: "globe", list: "countries", lawQ: "" };
  let globe = null; // live globe instance while the explorer is on screen
  const GRID_NOTE = "Tile cartogram — positions are approximate, not to scale.";
  const GLOBE_NOTE = "EU and EEA countries open the EU GDPR record. Borders: Natural Earth 1:110m.";

  view.explorer = function (q) {
    // The address decides which list shows: #/ → countries, #/?list=laws → law files.
    exState.list = A.LawFiles && q && q.get && q.get("list") === "laws" ? "laws" : "countries";
    const laws = A.J.reduce((n, j) => n + j.laws.length, 0);
    const regs = A.J.reduce((n, j) => n + j.regulators.length, 0);
    const t1 = Object.values(A.SOURCES).filter(s => s.tier === 1).length;
    const horizon = new Date(); horizon.setFullYear(horizon.getFullYear() + 1);
    const checks = Object.values(A.VERIFY || {}).flat();
    const upcoming = allEvents().filter(e => e.date > TODAY && e.date <= horizon.toISOString().slice(0, 10)).length;

    const tiles = A.J.map(j => {
      const p = A.GRID[j.id]; if (!p) return "";
      return `<a class="tile s-${j.status}" data-id="${j.id}" href="#/j/${j.id}" style="grid-row:${p[0]};grid-column:${p[1]}" title="${esc(jname(j))} — ${esc((A.STATUS[j.status] || {}).label)}"><span class="fl">${j.flag}</span>${esc(SHORT[j.id] || j.iso)}</a>`;
    }).join("");

    return `
    <section class="hero">
      <div>
        <div class="eyebrow">Privacy law for software, IT &amp; corporate teams</div>
        <h1>Privacy law, translated into engineering work.</h1>
        <p class="lead">Laws, privacy documents, regulators and deadlines for ${A.J.length} jurisdictions, mapped to what developers, cloud, data, security and internal IT teams have to build. Every requirement links to its official source, shows its source tier, and carries a review date.</p>
        <div class="btn-row"><a class="btn primary" href="#/starter">Check which laws reach your product →</a><a class="btn" href="#/checklist">Build a task checklist</a><a class="btn" href="#/?list=laws">Browse law files</a><a class="btn" href="#/compare">Compare jurisdictions</a></div>
      </div>
      <div class="stats">
        <div class="stat"><div class="n">${A.J.length}</div><div class="l">Jurisdictions (incl. 5 US states)</div></div>
        <div class="stat"><div class="n">${laws}</div><div class="l">Law files: laws & privacy documents</div></div>
        <div class="stat"><div class="n">${regs}</div><div class="l">Regulators to report incidents to</div></div>
        <div class="stat"><div class="n">${upcoming}</div><div class="l">Go-live dates for IT in the next 12 months</div></div>
      </div>
    </section>

    <div class="callout warn section" style="margin-top:24px">${icon.warn}<div><strong>Seed dataset — not yet legally reviewed.</strong> All ${A.J.length} records are AI-assisted drafts built from the source registry (${t1} Tier-1 legal sources). On ${fmtDate(A.VERIFY_DATE)} ${checks.length} flagged facts were source-checked against official sources (${checks.filter(c => c.verdict === "corrected").length} corrected, ${checks.filter(c => c.verdict === "unresolved").length} still open — see each country's verification log). Records stay <em>Draft · pending review</em> until a legal researcher signs them off.</div></div>

    <section class="section">
      <div class="section-head"><h2>Global explorer</h2>
        <div class="filters" id="fRegion">${["All", ...REGIONS].map(r => `<button class="fchip" aria-pressed="${exState.region === r}" data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>
      </div>
      <div class="card map-card">
        <div class="map-toolbar no-print">
          <div class="seg" id="mapMode"><button data-m="globe" aria-pressed="${exState.map === "globe"}">🌍 Globe</button><button data-m="grid" aria-pressed="${exState.map === "grid"}">▦ Grid</button></div>
          <form class="fly" id="flyForm" role="search" ${exState.map === "grid" ? "hidden" : ""}><input id="flyQ" list="flyList" placeholder="Fly to any country…" aria-label="Fly to a country on the globe" autocomplete="off"><datalist id="flyList"></datalist><button class="btn sm" type="submit">Go</button></form>
        </div>
        <div class="globe-layout" id="globeLayout" ${exState.map === "grid" ? "hidden" : ""}>
          <div class="globe-host" id="globeHost"></div>
          <aside class="globe-panel" id="globePanel" aria-live="polite"></aside>
        </div>
        <div class="tilemap" id="tilemap" ${exState.map === "globe" ? "hidden" : ""}>${tiles}</div>
        <div class="legend">
          <span><span class="sw" style="background:var(--ok-soft);border:1px solid var(--ok)"></span>Comprehensive law in force</span>
          <span><span class="sw" style="background:var(--warn-soft);border:1px solid var(--warn)"></span>Phasing in</span>
          <span><span class="sw" style="background:var(--info-soft);border:1px solid var(--info)"></span>Sectoral only</span>
          <span class="globe-only" ${exState.map === "grid" ? "hidden" : ""}><span class="sw" style="background:var(--g-land);border:1px solid var(--line-2)"></span>Not yet covered</span>
          <span class="muted" id="mapNote">${exState.map === "grid" ? GRID_NOTE : GLOBE_NOTE}</span>
        </div>
      </div>
      <div class="section-head list-head" style="margin-top:22px" id="listHead">
        <div class="list-tools">
          ${A.LawFiles ? `<div class="seg" id="listMode" role="group" aria-label="Show countries or law files"><button data-l="countries" aria-pressed="${exState.list === "countries"}">Countries <span class="seg-n">${A.J.length}</span></button><button data-l="laws" aria-pressed="${exState.list === "laws"}">Law files <span class="seg-n">${laws}</span></button></div>` : ""}
          <div class="filters" id="fStatus" ${exState.list === "laws" ? "hidden" : ""}>${["All", "in-force", "phasing-in", "sectoral"].map(s => `<button class="fchip" aria-pressed="${exState.status === s}" data-s="${s}">${s === "All" ? "All statuses" : esc(A.STATUS[s].label)}</button>`).join("")}</div>
          <input class="ld-lib-q" id="lawQ" type="search" placeholder="Find a law, e.g. DPDP, GDPR, HIPAA" aria-label="Find a law file" autocomplete="off" value="${esc(exState.lawQ)}" ${exState.list === "laws" ? "" : "hidden"}>
        </div>
        <span class="muted small" id="count"></span></div>
      <div class="grid c3" id="cards" ${exState.list === "laws" ? "hidden" : ""}></div>
      <div id="lawFiles" ${exState.list === "laws" ? "" : "hidden"}></div>
    </section>`;
  };
  view.explorer.after = function (q) {
    const draw = () => {
      const list = A.J.filter(j => (exState.region === "All" || j.region === exState.region) && (exState.status === "All" || j.status === exState.status));
      $$(".tile").forEach(t => t.classList.toggle("dim", !list.some(j => j.id === t.dataset.id)));
      if (exState.list === "laws" && A.LawFiles) {
        const n = A.LawFiles.render($("#lawFiles"), { region: exState.region, q: exState.lawQ });
        $("#count").textContent = `${n} of ${A.LawFiles.total()} law files`;
        return;
      }
      $("#cards").innerHTML = list.map(card).join("") || `<div class="empty card">No jurisdictions match these filters.<div class="btn-row" style="justify-content:center;margin-top:12px"><button class="btn sm" data-clear>Clear filters</button></div></div>`;
      $("#count").textContent = `${list.length} of ${A.J.length} jurisdictions`;
    };
    const lm = $("#listMode");
    if (lm) lm.addEventListener("click", e => {
      const b = e.target.closest("[data-l]"); if (!b || b.dataset.l === exState.list) return;
      exState.list = b.dataset.l;
      $$("#listMode button").forEach(x => x.setAttribute("aria-pressed", x === b));
      const laws = exState.list === "laws";
      history.replaceState(null, "", laws ? "#/?list=laws" : "#/");
      $("#fStatus").hidden = laws; $("#lawQ").hidden = !laws; $("#cards").hidden = laws; $("#lawFiles").hidden = !laws;
      if (!laws && A.LawFiles) A.LawFiles.stop();
      draw();
    });
    $("#lawQ").addEventListener("input", e => { exState.lawQ = e.target.value; draw(); });
    if (q && q.get && q.get("list") === "laws") setTimeout(() => { const h = $("#listHead"); if (h) window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - (($("header.site") || {}).offsetHeight || 60) - 14 }); }, 0);
    chipFilter($("#fRegion"), "r", "All", v => { exState.region = v; draw(); if (globe) globe.setFilter({ region: v }, true); });
    chipFilter($("#fStatus"), "s", "All", v => { exState.status = v; draw(); if (globe) globe.setFilter({ status: v }); });
    $("#cards").addEventListener("click", e => {
      if (!e.target.closest("[data-clear]")) return;
      exState.region = "All"; exState.status = "All";
      setChips($("#fRegion"), "r", "All"); setChips($("#fStatus"), "s", "All");
      draw(); if (globe) globe.setFilter({ region: "All", status: "All" }, true);
    });
    draw();

    const panel = $("#globePanel");
    const showMode = (m) => {
      exState.map = m;
      $$("#mapMode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
      $("#globeLayout").hidden = m !== "globe"; $("#flyForm").hidden = m !== "globe"; $("#tilemap").hidden = m !== "grid";
      $$(".globe-only").forEach(x => { x.hidden = m !== "globe"; });
      $("#mapNote").textContent = m === "grid" ? GRID_NOTE : GLOBE_NOTE;
      if (m === "globe" && !globe) startGlobe();
    };
    const fallback = (why) => {
      if (globe) { globe.destroy(); globe = null; }
      $("#mapMode").hidden = true;
      showMode("grid");
      $("#mapNote").textContent = `Tile cartogram — the 3D globe could not load (${why}).`;
    };
    function startGlobe() {
      if (!A.Globe || !A.Globe.available()) return fallback("map libraries unavailable offline");
      panel.innerHTML = globePanel(null);
      const g = A.Globe.mount($("#globeHost"), { onSelect: info => { panel.innerHTML = globePanel(info); } });
      globe = g;
      g.setFilter({ region: exState.region, status: exState.status }, exState.region !== "All");
      g.ready.then(() => {
        if (globe !== g) return;
        const names = new Set([...A.J.map(j => j.name), ...g.names()]);
        $("#flyList").innerHTML = [...names].sort().map(n => `<option value="${esc(n)}">`).join("");
      }).catch(() => { if (globe === g) fallback("map data unavailable"); });
    }
    $("#mapMode").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) showMode(b.dataset.m); });
    $("#flyForm").addEventListener("submit", e => {
      e.preventDefault();
      const q = $("#flyQ").value.trim(); if (!q || !globe) return;
      if (globe.focus(q)) $("#flyQ").value = ""; else toast(`No country called “${q}” on the map`);
    });
    panel.addEventListener("click", e => {
      if (e.target.closest("[data-reset]")) { panel.innerHTML = globePanel(null); return; }
      const b = e.target.closest("[data-focus]"); if (b && globe) globe.focus(b.dataset.focus);
    });
    if (exState.map === "globe") startGlobe();
  };
  view.explorer.cleanup = function () { if (globe) { globe.destroy(); globe = null; } if (A.LawFiles) A.LawFiles.stop(); };

  /** Side panel next to the globe: what the clicked country maps to. */
  function globePanel(info) {
    if (!info) {
      return `<div class="eyebrow">Pick a country</div>
        <h3>Click anywhere on the globe</h3>
        <p class="small muted">Drag to spin it; scroll or use + / − to zoom. Coloured countries have a profile. EU and EEA members open the EU GDPR record. Or jump straight to one:</p>
        <div class="gp-chips">${A.J.map(j => `<button class="gp-chip" data-focus="${j.id}" title="${esc(jname(j))}"><span>${j.flag}</span>${esc(SHORT[j.id] || j.iso || j.id)}</button>`).join("")}</div>`;
    }
    const back = `<button class="gp-back" data-reset>← All covered jurisdictions</button>`;
    const j = info.jid && A.byId[info.jid];
    if (!j) {
      return `<div class="gp-head"><span class="fl">🏳️</span><div><div class="eyebrow">Not yet covered</div><h3>${esc(info.name)}</h3></div></div>
        <p class="small">${esc(info.name)} is not in the ${A.J.length}-jurisdiction seed dataset yet, so there is no profile to show.</p>
        <p class="small muted">Software built here can still be caught by covered laws. If your app, website or SaaS serves users in the EU or China, for example, the EU GDPR and China's PIPL can apply even though your company is based here.</p>
        <div class="btn-row"><a class="btn sm primary" href="#/starter">Check which laws reach your product →</a></div>${back}`;
    }
    let note = "";
    if (info.via === "eu-member") note = `${esc(info.name)} is an EU member state. The GDPR applies directly. ${esc(info.name)}'s own implementing law and regulator are not mapped yet (Germany is the worked example).`;
    if (info.via === "eea") note = `${esc(info.name)} is in the EEA but not the EU. The GDPR applies through the EEA Agreement. National law is not mapped yet.`;
    if (info.via === "us-state") note = `${esc(info.name)} has no state privacy law mapped here, so this shows the US federal layer. Check the state's own law separately.`;
    const title = info.via ? `${esc(info.name)} <span class="muted">→ ${esc(jname(j))}</span>` : esc(jname(j));
    const cmp = j.id === "EU" ? "EU,UK" : `${j.id},EU`;
    return `<div class="gp-head"><span class="fl">${info.via === "us-state" ? "🇺🇸" : j.flag}</span><div><div class="eyebrow">${esc(j.region)}</div><h3>${title}</h3></div></div>
      <div class="gp-tags">${statusChip(j.status)} ${reviewChip(j.review)}</div>
      ${note ? `<div class="gp-note">${note}</div>` : ""}
      <p class="small gp-hl">${esc(j.headline)}</p>
      <dl class="facts gp-facts"><dt>Main law</dt><dd>${esc((j.laws[0] || {}).short || "—")}</dd><dt>Regulator</dt><dd>${esc((j.regulators[0] || {}).name || "—")}</dd><dt>Incident clock</dt><dd>${esc(j.q.breach)}</dd><dt>DSAR deadline</dt><dd>${esc(j.q.dsr)}</dd><dt>Transfers</dt><dd>${esc(j.q.transfers)}</dd><dt>DPO</dt><dd>${esc(j.q.dpo)}</dd><dt>Max fine</dt><dd>${esc(j.q.fine)}</dd></dl>
      <div class="btn-row"><a class="btn sm primary" href="#/j/${j.id}">Open profile →</a>${A.lawHref ? `<a class="btn sm" href="${A.lawHref(j, j.laws[0])}">Law file: ${esc(j.laws[0].short)} →</a>` : ""}<a class="btn sm" href="#/starter">Check applicability</a><a class="btn sm" href="#/compare?ids=${cmp}">Compare</a></div>${back}`;
  }
  function card(j) {
    return `<a class="card jcard" href="#/j/${j.id}">
      <div class="top"><span class="fl">${j.flag}</span><div><div class="nm">${esc(jname(j))}</div><div class="small muted">${esc(j.region)}</div></div><span style="margin-left:auto">${statusChip(j.status)}</span></div>
      <div class="hl">${esc(j.headline)}</div>
      <dl class="facts"><dt>Incident clock</dt><dd>${esc(j.q.breach)}</dd><dt>DSAR deadline</dt><dd>${esc(j.q.dsr)}</dd><dt>Transfers</dt><dd>${esc(j.q.transfers)}</dd><dt>Max fine</dt><dd>${esc(j.q.fine)}</dd></dl>
      <div class="foot"><span>${reviewChip(j.review)}</span><span>Review due ${fmtDate(j.review.nextDue)}</span></div>
    </a>`;
  }

  /* Country profile */
  view.country = function (id) {
    const j = A.byId[id];
    if (!j) return `<div class="empty card"><div class="big">🗺️</div>Unknown jurisdiction “${esc(id)}”. <a href="#/">Back to explorer</a></div>`;
    const parent = j.parent ? A.byId[j.parent] : null;
    const srcIds = new Set();
    const collect = (c) => c && srcIds.add(c.src);
    j.laws.forEach(l => srcIds.add(l.src));
    A.TOPICS.forEach(t => { const v = A.topic(j, t.key).value; if (v) collect(v.cite); });
    collect(j.app.estab.cite); collect(j.app.reachText.cite);
    (j.sector || []).forEach(s => srcIds.add(s.src));
    const srcs = [...srcIds].map(s => A.SOURCES[s]).filter(Boolean);
    const tierCount = [1, 2, 3, 4].map(t => srcs.filter(s => s.tier === t).length);
    const futureEv = j.timeline.filter(e => e.date > TODAY);

    const useLabel = Object.fromEntries((A.IT_USES || []).map(u => [u.id, u.label]));
    const itDo = (key) => {
      const m = A.IT_TASKS && A.IT_TASKS[key];
      if (!m || !m.tasks.length) return "";
      return `<div class="it-do"><div class="k">What IT builds</div><ul>${m.tasks.slice(0, 2).map(x => `<li>${esc(x)}</li>`).join("")}</ul><div class="ld-tags">${m.uses.map(u => `<span class="ld-tag">${esc(useLabel[u] || u)}</span>`).join("")}</div></div>`;
    };
    const reqRows = A.TOPICS.filter(t => t.key !== "scope").map(t => {
      const { value, inherited } = A.topic(j, t.key);
      let body;
      if (value === undefined) body = `<div class="txt gap">Not yet mapped — queued for research.</div>`;
      else if (value === null) body = `<div class="txt gap">No specific requirement identified in mapped sources.</div>`;
      else body = `<div class="txt">${esc(value.text)}</div><div class="src">${cite(value.cite)}${inherited ? `<span class="inh">Inherited from ${esc(A.byId[inherited].name)}</span>` : ""}</div>${itDo(t.key)}`;
      return `<div class="req"><div class="lbl">${esc(t.label)}<small>${esc(t.group)}</small></div><div>${body}</div></div>`;
    }).join("");

    return `
    <div class="crumbs"><a href="#/">Explorer</a> / ${esc(j.region)}${parent ? ` / <a href="#/j/${parent.id}">${esc(parent.name)}</a>` : ""} / ${esc(j.name)}</div>
    <div class="jhead">
      <div>
        <div class="jtitle"><span class="fl">${j.flag}</span><div><h1 style="margin:0">${esc(jname(j))}</h1><div class="btn-row" style="margin-top:6px">${statusChip(j.status)}<span class="chip tone-muted" title="Breach / incident notification deadline">Incident clock: ${esc(j.q.breach)}</span><span class="chip tone-muted" title="Deadline to answer a user's data request">DSAR: ${esc(j.q.dsr)}</span></div></div></div>
        <p class="lead ink2" style="font-size:17px;margin-top:14px">${esc(j.headline)}</p>
        ${j.statusNote ? `<div class="callout info">${icon.info}<div>${esc(j.statusNote)}</div></div>` : ""}
      </div>
      <aside class="card review-panel">
        <div class="eyebrow">Review & freshness</div>
        <div class="row"><span class="k">Status</span><span class="v">${reviewChip(j.review)}</span></div>
        <div class="row"><span class="k">Drafted</span><span class="v">${fmtDate(j.review.drafted)}</span></div>
        <div class="row"><span class="k" title="Dates, numbers and status checked against official sources by automated research. This is not a legal review.">Facts source-checked</span><span class="v">${j.review.sourceChecked ? fmtDate(j.review.sourceChecked) : "Not yet"}</span></div>
        ${(j.review.checks || []).some(c => c.verdict === "unresolved") ? `<div class="row"><span class="k">Open questions</span><span class="v"><span class="chip tone-warn">${j.review.checks.filter(c => c.verdict === "unresolved").length} unresolved</span></span></div>` : ""}
        <div class="row"><span class="k">Legal review</span><span class="v">${j.review.lastReviewed ? fmtDate(j.review.lastReviewed) : "Not yet"}</span></div>
        <div class="row"><span class="k">Next review due</span><span class="v">${fmtDate(j.review.nextDue)}</span></div>
        <div class="row"><span class="k">Sources (${srcs.length})</span><span class="v">${tierCount.map((n, i) => n ? `T${i + 1}·${n}` : "").filter(Boolean).join("  ")}</span></div>
        <div class="tierbar">${tierCount.map((n, i) => n ? `<span class="tier-${i + 1}" style="flex:${n}"></span>` : "").join("")}</div>
        <div class="btn-row no-print" style="margin-top:10px">${A.lawHref ? `<a class="btn sm primary" href="${A.lawHref(j, j.laws[0])}">Open ${esc(j.laws[0].short)} file →</a>` : ""}<button class="btn sm" id="dlJ">Export JSON</button><button class="btn sm" onclick="window.print()">Print brief</button><a class="btn sm" href="#/compare?ids=${j.id}${j.id === "EU" ? ",UK" : ",EU"}">Compare</a>${A.checklistHref ? `<a class="btn sm" href="${A.checklistHref({ j: [j.id] })}">Task checklist</a>` : ""}</div>
      </aside>
    </div>

    <section class="section">
      <div class="eyebrow">Step 1 · Does it reach your software?</div>
      <h2>Scope & applicability</h2>
      <div class="grid c2">
        <div class="card pad"><h3>Company or team based here</h3><p>${esc(j.app.estab.text)}</p>${cite(j.app.estab.cite)}</div>
        <div class="card pad"><h3>Users here, company elsewhere ${j.app.reach === "check" ? `<span class="chip tone-warn">Case-by-case</span>` : j.app.reach === "likely" ? `<span class="chip tone-warn">Likely</span>` : j.app.reach === "threshold" ? `<span class="chip tone-info">Thresholds</span>` : `<span class="chip tone-ok">Yes</span>`}</h3><p>${esc(j.app.reachText.text)}</p>${cite(j.app.reachText.cite)}</div>
      </div>
    </section>

    <section class="section">
      <h2>At a glance for IT teams</h2>
      <div class="quick">
        <div><div class="k">Consent & lawful basis</div><div class="v">${esc(j.q.basis)}</div></div>
        <div><div class="k">Incident / breach clock</div><div class="v">${esc(j.q.breach)}</div></div>
        <div><div class="k">DSAR deadline</div><div class="v">${esc(j.q.dsr)}</div></div>
        <div><div class="k">DPO / privacy officer</div><div class="v">${esc(j.q.dpo)}</div></div>
        <div><div class="k">Children (age gate)</div><div class="v">${esc(j.q.child)}</div></div>
        <div><div class="k">Data transfers & cloud</div><div class="v">${esc(j.q.transfers)}</div></div>
        <div><div class="k">Maximum penalty</div><div class="v">${esc(j.q.fine)}</div></div>
      </div>
    </section>

    <section class="section">
      <h2>Laws & privacy documents</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Document</th><th>Status</th><th>Enacted</th><th>Effective</th><th>Official source</th></tr></thead>
        <tbody>${j.laws.map(l => `<tr><td>${A.lawHref ? `<a class="law-link" href="${A.lawHref(j, l)}"><strong>${esc(l.short)}</strong></a>` : `<strong>${esc(l.short)}</strong>`} — ${esc(l.title)}<div class="small muted">${esc(l.number)}${l.lang !== "en" ? ` · original language: ${esc(l.lang.toUpperCase())}` : ""}</div>${l.note ? `<div class="small ink2" style="margin-top:3px">${esc(l.note)}</div>` : ""}${A.lawHref ? `<a class="it-guide-link no-print" href="${A.lawHref(j, l)}">Open law file →</a>` : ""}</td><td>${statusChip(l.status)}</td><td class="mono">${fmtDate(l.enacted)}</td><td class="mono">${fmtDate(l.effective)}</td><td>${cite({ src: l.src, pin: "" })}</td></tr>`).join("")}</tbody>
      </table></div>
    </section>

    <section class="section">
      <h2>Regulators: incident reports & complaints</h2>
      <div class="grid c2">${j.regulators.map(r => `<div class="card pad"><h3>${esc(r.name)}</h3><p class="ink2 small">${esc(r.powers)}</p><div class="btn-row"><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">Official site ↗</a>${r.complaint ? `<a class="btn sm" href="${esc(r.complaint)}" target="_blank" rel="noopener">Complaints ↗</a>` : ""}</div></div>`).join("")}</div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Requirements & what IT builds</h2><span class="small muted">Legal summary with its citation, then the engineering work it usually needs</span></div>
      <div class="card" style="padding:4px 20px">${reqRows}</div>
    </section>

    <section class="section">
      <h2>User rights your product must support</h2>
      <p class="small muted rights-hint">Each right needs a working path in your product or support process: request intake, identity check, fulfilment across systems and an audit trail.</p>
      <div class="rights">${j.rights.map(r => `<span class="right">${esc(A.RIGHTS[r] || r)}</span>`).join("")}</div>
    </section>

    ${(j.sector || []).length ? `<section class="section"><h2>Sector rules for software teams</h2><div class="grid c2">${j.sector.map(s => `<div class="card pad"><h3>${esc(s.title)}</h3><p class="small ink2">${esc(s.text)}</p>${cite({ src: s.src, pin: s.pin })}</div>`).join("")}</div></section>` : ""}

    <section class="section">
      <div class="section-head"><h2>Amendments & upcoming go-live dates</h2>${futureEv.length ? `<span class="chip tone-warn">${futureEv.length} upcoming</span>` : ""}</div>
      <div class="card pad"><div class="timeline">${j.timeline.slice().sort((a, b) => b.date.localeCompare(a.date)).map(e => `<div class="tl-item ${e.date > TODAY ? "future" : ""}"><div class="tl-date">${fmtDate(e.date)} · ${esc(A.EVENT_KINDS[e.kind] || e.kind)}${e.date > TODAY ? " · upcoming" : ""}</div><div class="tl-title">${esc(e.title)}</div>${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ""}<div style="margin-top:4px">${cite({ src: e.src, pin: "" })}</div></div>`).join("")}</div></div>
    </section>

    ${(j.related || []).length ? `<section class="section"><h2>Related instruments</h2><div class="grid c2">${j.related.map(r => { const o = A.byId[r.id]; return o ? `<a class="card pad" style="text-decoration:none;color:inherit" href="#/j/${o.id}"><strong>${o.flag} ${esc(jname(o))}</strong><p class="small ink2" style="margin:4px 0 0">${esc(r.rel)}</p></a>` : ""; }).join("")}</div></section>` : ""}

    ${(j.review.checks || []).length ? `<section class="section">
      <div class="section-head"><h2>Verification log</h2><span class="small muted">Source-checked ${fmtDate(j.review.sourceChecked)} · automated research, not a legal review</span></div>
      <div class="table-wrap"><table><thead><tr><th>Result</th><th>Claim checked</th><th>Finding</th><th>Evidence</th></tr></thead>
      <tbody>${j.review.checks.map(c => `<tr><td>${c.verdict === "confirmed" ? `<span class="chip tone-ok">Confirmed</span>` : c.verdict === "corrected" ? `<span class="chip tone-info">Corrected</span>` : `<span class="chip tone-warn">Unresolved</span>`}</td><td class="small">${esc(c.claim)}</td><td class="small">${esc(c.fact)}</td><td class="small" style="white-space:nowrap"><a href="${esc(c.url)}" target="_blank" rel="noopener">${c.official ? "Official source" : "Secondary source"} ↗</a></td></tr>`).join("")}</tbody></table></div>
    </section>` : ""}

    <section class="section">
      <h2>Sources used on this page</h2>
      <div class="table-wrap"><table><thead><tr><th>Tier</th><th>Source</th><th>Publisher</th><th>Evidence snapshot</th></tr></thead>
      <tbody>${srcs.sort((a, b) => a.tier - b.tier).map(s => `<tr><td><span class="cite" style="padding-right:2px"><span class="tier tier-${s.tier}">T${s.tier}</span></span></td><td><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></td><td class="small">${esc(s.publisher)}</td><td class="small muted">${s.sha256 ? `<span class="mono">${esc(s.sha256.slice(0, 12))}…</span>` : "Not captured yet"}</td></tr>`).join("")}</tbody></table></div>
    </section>`;
  };
  view.country.after = function (id) {
    const j = A.byId[id]; if (!j) return;
    document.title = `${jname(j)} · Privacy Law Atlas`;
    const b = $("#dlJ"); if (b) b.onclick = () => download(`${j.id.toLowerCase()}-privacy-law.json`, JSON.stringify(j, null, 2));
  };

  /* Compare */
  view.compare = function (q) {
    let ids = (q.get("ids") || "").split(",").filter(id => A.byId[id]);
    if (!ids.length) ids = store.get("compare", ["EU", "UK", "IN"]);
    ids = [...new Set(ids)].slice(0, 5);
    store.set("compare", ids);
    const js = ids.map(id => A.byId[id]);
    const detailed = store.get("cmpDetail", false);
    const quickRows = [["Status", j => statusChip(j.status)], ["Consent & lawful basis", j => esc(j.q.basis)], ["Incident / breach clock", j => esc(j.q.breach)], ["DSAR deadline", j => esc(j.q.dsr)], ["DPO / privacy officer", j => esc(j.q.dpo)], ["Children (age gate)", j => esc(j.q.child)], ["Data transfers & cloud", j => esc(j.q.transfers)], ["Maximum penalty", j => esc(j.q.fine)], ["Review", j => reviewChip(j.review)]];
    const topicRows = A.TOPICS.filter(t => t.key !== "penalties").map(t => [t.label, j => { const { value, inherited } = A.topic(j, t.key); if (value === undefined) return `<span class="gap">Not yet mapped</span>`; if (value === null) return `<span class="gap">None identified</span>`; return `${esc(value.text)}<div style="margin-top:6px">${cite(value.cite)}${inherited ? ` <span class="inh">via ${esc(inherited)}</span>` : ""}</div>`; }]);
    const allRights = Object.keys(A.RIGHTS).filter(r => js.some(j => j.rights.includes(r)));

    const picker = REGIONS.map(rg => `<div class="pickgroup"><div class="rg">${esc(rg)}</div><div class="pick">${A.J.filter(j => j.region === rg).map(j => `<button data-id="${j.id}" aria-pressed="${ids.includes(j.id)}">${j.flag} ${esc(jname(j))}</button>`).join("")}</div></div>`).join("");

    return `
    <div class="section-head"><div><div class="eyebrow">Comparison tool</div><h1>Compare jurisdictions</h1><p class="ink2">Pick 2–5 markets your product serves and see what your systems must do in each. Every cell carries its citation.</p></div>
      <div class="btn-row no-print"><div class="seg" id="mode"><button aria-pressed="${!detailed}" data-d="0">Summary</button><button aria-pressed="${detailed}" data-d="1">Detailed</button></div><button class="btn sm" id="dlCmp">Export CSV</button>${A.checklistHref && js.length ? `<a class="btn sm" href="${A.checklistHref({ j: ids })}">Task checklist for these</a>` : ""}</div></div>
    <details class="card pad no-print" ${js.length < 2 ? "open" : ""}><summary style="cursor:pointer;font-weight:600">Choose jurisdictions (${js.length}/5 selected)</summary><div id="cmpPick" style="margin-top:10px">${picker}</div></details>
    ${js.length < 2 ? `<div class="empty card section"><div class="big">⚖️</div>Select at least two jurisdictions to compare.</div>` : `
    <div class="table-wrap section"><table class="cmp">
      <thead><tr><th></th>${js.map(j => `<th><a href="#/j/${j.id}" style="text-decoration:none;color:inherit">${j.flag} ${esc(jname(j))}</a></th>`).join("")}</tr></thead>
      <tbody>
        <tr class="grp"><td colspan="${js.length + 1}">At a glance for IT teams</td></tr>
        ${quickRows.map(([l, f]) => `<tr><td>${esc(l)}</td>${js.map(j => `<td>${f(j)}</td>`).join("")}</tr>`).join("")}
        ${detailed ? `<tr class="grp"><td colspan="${js.length + 1}">Requirements (with citations)</td></tr>${topicRows.map(([l, f]) => `<tr><td>${esc(l)}</td>${js.map(j => `<td>${f(j)}</td>`).join("")}</tr>`).join("")}` : ""}
        <tr class="grp"><td colspan="${js.length + 1}">User rights to support (DSAR features)</td></tr>
        ${allRights.map(r => `<tr><td>${esc(A.RIGHTS[r])}</td>${js.map(j => `<td>${j.rights.includes(r) ? `<span class="yes">✓</span>` : `<span class="no">—</span>`}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>`}`;
  };
  view.compare.after = function (q) {
    const cur = () => store.get("compare", []);
    $("#cmpPick").addEventListener("click", e => {
      const b = e.target.closest("[data-id]"); if (!b) return;
      let ids = cur(); const id = b.dataset.id;
      if (ids.includes(id)) ids = ids.filter(x => x !== id);
      else { if (ids.length >= 5) { toast("Up to 5 jurisdictions"); return; } ids.push(id); }
      store.set("compare", ids); location.hash = "#/compare?ids=" + ids.join(",");
    });
    $("#mode").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (!b) return; store.set("cmpDetail", b.dataset.d === "1"); render(); });
    const dl = $("#dlCmp"); if (dl) dl.onclick = () => {
      const js = cur().map(id => A.byId[id]);
      const escC = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const rows = [["Topic", ...js.map(j => j.name)]];
      A.TOPICS.forEach(t => rows.push([t.label, ...js.map(j => { const v = A.topic(j, t.key).value; return v ? `${v.text} [${(A.SOURCES[v.cite?.src] || {}).title || ""} ${v.cite?.pin || ""}]` : ""; })]));
      download("comparison.csv", rows.map(r => r.map(escC).join(",")).join("\n"), "text/csv");
    };
  };

  /* Compliance starter */
  const DEFAULT_INPUT = { established: [], markets: [], business: "saas", role: "controller", data: [], monitors: false, transfers: false, us: { volume: 0, revenueOver: false, sale: "none", smallBusiness: false } };
  const EXAMPLE = { established: ["IN"], markets: ["IN", "UK", "DE"], business: "saas", role: "controller", data: ["contact", "purchase"], monitors: true, transfers: true, us: DEFAULT_INPUT.us };
  let sInput = store.get("starter", null) || JSON.parse(JSON.stringify(DEFAULT_INPUT));
  /** Starter answers → the matching choices on the Checklist page. */
  const toChecklist = (i) => ({
    s: ["launch", ...(i.monitors ? ["tracking"] : []), ...(i.business === "employer" ? ["hr"] : [])],
    j: [...new Set([...i.established, ...i.markets])],
    d: [...(i.data.includes("children") || i.business === "edtech" ? ["children"] : []),
      ...(i.data.some(x => A.SENSITIVE.includes(x) && x !== "children") ? ["sensitive"] : []),
      ...(i.transfers ? ["abroad"] : []),
      ...(i.data.includes("employee") ? ["employee"] : [])]
  });

  view.starter = function () {
    const jpick = (field) => REGIONS.map(rg => `<div class="pickgroup"><div class="rg">${esc(rg)}</div><div class="pick" data-field="${field}">${A.J.filter(j => j.region === rg && j.id !== "US").map(j => `<button data-id="${j.id}" aria-pressed="${sInput[field].includes(j.id)}">${j.flag} ${esc(j.id.startsWith("US-") ? j.name : j.name)}</button>`).join("")}</div></div>`).join("");
    return `
    <div class="section-head"><div><div class="eyebrow">Software compliance starter</div><h1>Which privacy laws reach your product?</h1><p class="ink2" style="max-width:70ch">Choose where your company is based, where your users are, what your product does and what data it handles. You get the laws that likely apply, the reasoning behind each one, and an IT checklist with a citation for every item. Nothing is guessed from your location.</p></div></div>
    <div class="starter">
      <div class="card form-panel no-print" id="form">
        <div class="step"><h4><span class="num">1</span>Where is your company or team based?</h4><p class="hint">Offices, subsidiaries, development centres or support staff that handle personal data.</p>${jpick("established")}</div>
        <div class="step"><h4><span class="num">2</span>Where are your users or customers?</h4><p class="hint">Markets your app, website or service is offered in. Select Germany for the EU GDPR + German rules.</p>${jpick("markets")}
          <div class="us-panel" id="usPanel" hidden>
            <div class="small" style="font-weight:600;margin-bottom:8px">🇺🇸 US state thresholds</div>
            <label class="field">Consumers per state per year<select id="usVol">${A.US_VOLUME.map(o => `<option value="${o.id}" ${sInput.us.volume === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
            <label class="field">Selling / sharing personal data<select id="usSale">${A.US_SALE.map(o => `<option value="${o.id}" ${sInput.us.sale === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
            <label class="check"><input type="checkbox" id="usRev" ${sInput.us.revenueOver ? "checked" : ""}>Annual revenue above US$26.6m</label>
            <label class="check"><input type="checkbox" id="usSmall" ${sInput.us.smallBusiness ? "checked" : ""}>We are a small business under US SBA standards</label>
          </div>
        </div>
        <div class="step"><h4><span class="num">3</span>Your product</h4>
          <label class="field">Product type<select id="biz">${A.BUSINESS.map(b => `<option value="${b.id}" ${sInput.business === b.id ? "selected" : ""}>${esc(b.label)}</option>`).join("")}</select></label>
          <div class="small" style="margin-bottom:6px">Your role</div>
          <div class="seg" id="role"><button data-v="controller" aria-pressed="${sInput.role === "controller"}">Controller (your own product)</button><button data-v="processor" aria-pressed="${sInput.role === "processor"}">Processor (vendor to clients)</button></div>
        </div>
        <div class="step"><h4><span class="num">4</span>Data your product handles</h4>${A.DATA.map(d => `<label class="check"><input type="checkbox" data-data="${d.id}" ${sInput.data.includes(d.id) ? "checked" : ""}>${esc(d.label)}${A.SENSITIVE.includes(d.id) ? ` <span class="chip tone-warn" style="font-size:10.5px;line-height:16px">sensitive</span>` : ""}</label>`).join("")}</div>
        <div class="step"><h4><span class="num">5</span>What your systems do</h4>
          <label class="check"><input type="checkbox" id="mon" ${sInput.monitors ? "checked" : ""}>Analytics, cookies, SDKs or ad profiling in our app or site</label>
          <label class="check"><input type="checkbox" id="xfer" ${sInput.transfers ? "checked" : ""}>Data hosted or accessed abroad (cloud regions, offshore teams, vendors)</label>
        </div>
        <div class="step btn-row"><button class="btn sm" id="ex">Load example: SaaS from India serving the UK & Germany</button><button class="btn sm" id="reset">Reset</button></div>
      </div>
      <div id="out"></div>
    </div>`;
  };
  view.starter.after = function () {
    const save = () => { store.set("starter", sInput); drawOut(); };
    $("#form").addEventListener("click", e => {
      const b = e.target.closest(".pick button"); if (b) {
        const f = b.closest(".pick").dataset.field, id = b.dataset.id;
        sInput[f] = sInput[f].includes(id) ? sInput[f].filter(x => x !== id) : [...sInput[f], id];
        b.setAttribute("aria-pressed", sInput[f].includes(id)); save(); return;
      }
      const r = e.target.closest("#role [data-v]"); if (r) { sInput.role = r.dataset.v; $$("#role button").forEach(x => x.setAttribute("aria-pressed", x === r)); save(); }
    });
    $("#form").addEventListener("change", e => {
      const t = e.target;
      if (t.dataset.data) sInput.data = t.checked ? [...sInput.data, t.dataset.data] : sInput.data.filter(x => x !== t.dataset.data);
      if (t.id === "biz") sInput.business = t.value;
      if (t.id === "mon") sInput.monitors = t.checked;
      if (t.id === "xfer") sInput.transfers = t.checked;
      if (t.id === "usVol") sInput.us.volume = +t.value;
      if (t.id === "usSale") sInput.us.sale = t.value;
      if (t.id === "usRev") sInput.us.revenueOver = t.checked;
      if (t.id === "usSmall") sInput.us.smallBusiness = t.checked;
      save();
    });
    $("#ex").onclick = () => { sInput = JSON.parse(JSON.stringify(EXAMPLE)); store.set("starter", sInput); render(); };
    $("#reset").onclick = () => { sInput = JSON.parse(JSON.stringify(DEFAULT_INPUT)); store.set("starter", sInput); render(); };
    drawOut();
  };
  const ST = {
    applies: ["Applies", "ok", "Conditions met based on your selections."],
    likely: ["Likely applies", "warn", "Reach depends on facts (e.g. 'real and substantial connection')."],
    check: ["Check with counsel", "warn", "Extraterritorial reach is uncertain for your facts."],
    partial: ["Partially applies", "warn", "Only some obligations apply."],
    below: ["Threshold not met", "muted", "Based on your inputs this law's thresholds are not met — re-check annually."]
  };
  function drawOut() {
    const usSel = [...sInput.established, ...sInput.markets].some(id => id.startsWith("US"));
    const up = $("#usPanel"); if (up) up.hidden = !usSel;
    const out = $("#out");
    if (!sInput.established.length && !sInput.markets.length) {
      out.innerHTML = `<div class="card empty"><div class="big">🧭</div><h3>Start by choosing jurisdictions</h3><p class="ink2">Select where you're established and where your users are (steps 1–2).<br>We never infer your country automatically.</p><button class="btn primary" id="ex2">Try the example scenario</button></div>`;
      $("#ex2").onclick = () => $("#ex").click(); return;
    }
    const res = A.evaluate(sInput);
    const xferRows = sInput.transfers ? res.live.map(r => ({ j: r.j, v: A.topic(r.j, "transfers").value })).filter(x => x.v) : [];
    const scen = `${A.BUSINESS.find(b => b.id === sInput.business).label} · ${sInput.role} · established in ${sInput.established.map(id => A.byId[id].name).join(", ") || "—"} · serving ${sInput.markets.map(id => A.byId[id].name).join(", ") || "—"}`;

    out.innerHTML = `
      <div class="print-only"><h1>Compliance starter brief</h1><p>${esc(scen)}</p><p>Generated ${fmtDate(TODAY)}.</p></div>
      <div class="callout info">${icon.info}<div><strong>Based on the cited official sources, these requirements generally apply.</strong> This is general legal information, not legal advice, and never a statement that you are “compliant”. Consult a qualified local lawyer before relying on it.</div></div>
      <div class="section-head section" style="margin-top:20px"><h2 style="margin:0">Applicable laws (${res.live.length})</h2>
        <div class="btn-row no-print">${A.checklistHref ? `<a class="btn sm primary" id="toCk" href="${A.checklistHref(toChecklist(sInput))}">Turn into a task checklist →</a>` : ""}<button class="btn sm" id="dlRes">JSON</button><button class="btn sm" id="dlCsv">Checklist CSV</button><button class="btn sm" onclick="window.print()">Print brief</button></div></div>
      <div class="grid">${res.results.map(r => {
        const [lbl, tone, hint] = ST[r.status] || ["—", "muted", ""];
        return `<div class="card result-card"><div class="rh"><div class="nm">${r.j.flag} <a href="#/j/${r.j.id}" style="color:inherit;text-decoration:none">${esc(jname(r.j))}</a></div><span class="chip tone-${tone}">${lbl}</span></div>
          <div class="small muted" style="margin-top:4px">${r.j.laws.filter(l => !["proposed", "lapsed"].includes(l.status)).map(l => A.lawHref ? `<a href="${A.lawHref(r.j, l)}" title="Open the ${esc(l.short)} law file">${esc(l.short)}</a>` : esc(l.short)).join(" · ")} — ${esc(hint)}</div>
          <ul class="trail">${r.trail.map(t => `<li><span class="mk ${t.ok === true ? "y" : t.ok === false ? "n" : "q"}">${t.ok === true ? "✓" : t.ok === false ? "✕" : "?"}</span><div>${esc(t.text)} ${t.cite ? cite(t.cite) : ""}</div></li>`).join("")}</ul></div>`;
      }).join("")}</div>

      ${res.live.length ? `
      <section class="section"><div class="section-head"><h2 style="margin:0">IT compliance checklist</h2><span class="small muted">${res.checklist.length} controls · mapped to ${res.live.length} regimes</span></div>
      ${res.checklist.map(c => `<div class="card ck-group" style="overflow:hidden"><div class="ck-head"><div><div class="ctl">${esc(c.topic.label)}</div><div class="small ink2">${esc(c.topic.control)}</div></div><div class="meta"><span class="chip tone-${c.topic.risk === "high" ? "danger" : c.topic.risk === "medium" ? "warn" : "muted"}">${esc(c.topic.risk)} risk</span><span class="chip tone-muted">Owner: ${esc(c.topic.owner)}</span></div></div>
        ${c.rows.map(r => `<div class="ck-row"><div><strong>${r.j.flag} ${esc(jname(r.j))}</strong></div><div>${esc(r.text)}<div style="margin-top:5px">${cite(r.cite)}${r.inherited ? ` <span class="inh">via ${esc(r.inherited)}</span>` : ""}</div></div></div>`).join("")}
        <div class="ev"><strong>Evidence to keep:</strong> ${esc(c.topic.evidence)}</div></div>`).join("")}
      </section>` : ""}

      ${xferRows.length ? `<section class="section"><h2>Cross-border transfers & cloud hosting</h2><div class="table-wrap"><table><thead><tr><th>Jurisdiction</th><th>Rule</th></tr></thead><tbody>${xferRows.map(x => `<tr><td style="white-space:nowrap">${x.j.flag} ${esc(jname(x.j))}</td><td>${esc(x.v.text)}<div style="margin-top:5px">${cite(x.v.cite)}</div></td></tr>`).join("")}</tbody></table></div></section>` : ""}

      ${res.sector.length ? `<section class="section"><h2>Sector & data-category rules</h2><div class="grid c2">${res.sector.map(s => `<div class="card pad"><div class="small muted">${s.j.flag} ${esc(jname(s.j))}</div><h3>${esc(s.title)}</h3><p class="small ink2">${esc(s.text)}</p>${cite({ src: s.src, pin: s.pin })}</div>`).join("")}</div></section>` : ""}

      ${res.regulators.length ? `<section class="section"><h2>Regulators you may report incidents to</h2><div class="table-wrap"><table><thead><tr><th>Regulator</th><th>Jurisdiction</th><th>Links</th></tr></thead><tbody>${res.regulators.map(g => `<tr><td><strong>${esc(g.name)}</strong></td><td>${g.j.flag} ${esc(jname(g.j))}</td><td><a href="${esc(g.url)}" target="_blank" rel="noopener">Site ↗</a>${g.complaint ? ` · <a href="${esc(g.complaint)}" target="_blank" rel="noopener">Complaints ↗</a>` : ""}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
    `;
    $("#dlRes").onclick = () => download("compliance-starter.json", JSON.stringify({ disclaimer: "General information, not legal advice.", input: res.input, generatedAt: res.generatedAt, applicable: res.results.map(r => ({ id: r.j.id, name: r.j.name, status: r.status, trail: r.trail })), checklist: res.checklist.map(c => ({ control: c.topic.control, owner: c.topic.owner, risk: c.topic.risk, evidence: c.topic.evidence, requirements: c.rows.map(r => ({ jurisdiction: r.j.id, text: r.text, cite: r.cite })) })) }, null, 2));
    $("#dlCsv").onclick = () => download("compliance-checklist.csv", A.toCSV(res), "text/csv");
  }

  /* Regulators directory */
  view.regulators = function () {
    const rows = A.J.flatMap(j => j.regulators.map(r => Object.assign({ j }, r)));
    return `<div class="eyebrow">Directory</div><h1>Regulators & incident-reporting authorities</h1>
      <p class="ink2">${rows.length} authorities across ${A.J.length} jurisdictions: where security incidents are reported and user complaints go, with each jurisdiction's breach-reporting clock, official websites and complaint portals.</p>
      <div class="filters section" id="rgF" style="margin-top:12px">${["All", ...REGIONS].map(r => `<button class="fchip" aria-pressed="${r === "All"}" data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>
      <div class="table-wrap" style="margin-top:12px"><table><thead><tr><th>Authority</th><th>Jurisdiction</th><th>Incident clock</th><th>Powers</th><th>Links</th></tr></thead>
      <tbody id="rgT">${rows.map(r => `<tr data-r="${esc(r.j.region)}"><td><strong>${esc(r.name)}</strong></td><td style="white-space:nowrap"><a href="#/j/${r.j.id}">${r.j.flag} ${esc(jname(r.j))}</a></td><td class="small">${esc(r.j.q.breach)}</td><td class="small ink2">${esc(r.powers)}</td><td style="white-space:nowrap"><a href="${esc(r.url)}" target="_blank" rel="noopener">Site ↗</a>${r.complaint ? `<br><a href="${esc(r.complaint)}" target="_blank" rel="noopener">Complaints ↗</a>` : ""}</td></tr>`).join("")}</tbody></table></div>`;
  };
  view.regulators.after = function () {
    chipFilter($("#rgF"), "r", "All", v => $$("#rgT tr").forEach(tr => { tr.hidden = !(v === "All" || tr.dataset.r === v); }));
  };

  /* Change feed */
  let chKind = "all", chArea = "all";
  // Which part of an IT estate a change touches — keyword match on the event title and note.
  const IT_AREAS = [
    { id: "tracking", label: "Cookies & tracking", re: /cookie|tracking|eprivacy|tdddg|ttdsg|pecr|opt-out|direct marketing|external-transmission|geolocation/i },
    { id: "transfers", label: "Transfers & cloud", re: /transfer|adequacy|privacy framework|\bDPF\b|data bridge|\bSCCs?\b|cross-border|foreign adversar|data security program|\bDSP\b|locali[sz]/i },
    { id: "security", label: "Security & incidents", re: /breach|security|incident|cyber|leak/i },
    { id: "ai", label: "AI & automated decisions", re: /\bADMT?\b|[Aa]utomated|[Pp]rofiling|\bAI\b/ },
    { id: "children", label: "Children & age checks", re: /child|minor|under-1[36]|\bage\b|COPPA|\bECA\b/i },
    { id: "sensitive", label: "Sensitive & biometric data", re: /biometric|health data|sensitive|geolocation|genetic/i },
    { id: "rights", label: "User rights (DSAR)", re: /\brights?\b|portability|deletion request|\bDROP\b|grievance|complaint/i },
    { id: "hr", label: "HR & employee data", re: /employee|workforce|\bB2B\b/i },
    { id: "governance", label: "Governance & audits", re: /registration|\bregister\b|privacy officer|information officer|\bDPO\b|risk-assessment|audit|\bPIAs?\b/i },
    { id: "fines", label: "Fines & enforcement", re: /penalt|\bfines?\b|sanction|surcharge|enforcement|procedural/i }
  ];
  const PROGRAM = { id: "program", label: "Whole privacy programme" };
  const areasOf = (e) => {
    const t = `${e.title} ${e.note || ""}`;
    const hit = IT_AREAS.filter(a => a.re.test(t));
    if (!hit.length && ["enacted", "effective"].includes(e.kind) && /takes? effect|in force|commence|applies|becomes|enacted|signed|assent/i.test(t)) hit.push(PROGRAM);
    return hit;
  };
  view.changes = function () {
    const ev = allEvents();
    const up = ev.filter(e => e.date > TODAY);
    const past = ev.filter(e => e.date <= TODAY).reverse();
    const areaCount = {};
    ev.forEach(e => areasOf(e).forEach(a => { areaCount[a.id] = (areaCount[a.id] || 0) + 1; }));
    const item = (e) => { const ar = areasOf(e); return `<div class="tl-item ${e.date > TODAY ? "future" : ""}" data-k="${e.kind}" data-a="${ar.map(a => a.id).join(" ")}"><div class="tl-date">${fmtDate(e.date)} · ${esc(A.EVENT_KINDS[e.kind] || e.kind)}</div><div class="tl-title"><a href="#/j/${e.j.id}" style="text-decoration:none">${e.j.flag} ${esc(jname(e.j))}</a> — ${esc(e.title)}</div>${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ""}${ar.length ? `<div class="ld-tags ev-areas">${ar.map(a => `<span class="ld-tag">${esc(a.label)}</span>`).join("")}</div>` : ""}<div style="margin-top:4px">${cite({ src: e.src, pin: "" })}</div></div>`; };
    return `<div class="eyebrow">Change feed</div><h1>What changed, what's coming</h1>
      <p class="ink2">New laws, amendments, rules, guidance and go-live dates that can change what your systems must do, tagged by the IT area they touch. In production this feed is fed by the monitoring pipeline and only shows reviewer-approved changes.</p>
      <div class="filters" id="chF" style="margin:14px 0 8px">${["all", ...Object.keys(A.EVENT_KINDS)].map(k => `<button class="fchip" aria-pressed="${chKind === k}" data-k="${k}">${k === "all" ? "All types" : esc(A.EVENT_KINDS[k])}</button>`).join("")}</div>
      <div class="filters" id="chA" style="margin:0 0 14px">${[{ id: "all", label: "All IT areas" }, ...IT_AREAS, PROGRAM].filter(a => a.id === "all" || areaCount[a.id]).map(a => `<button class="fchip" aria-pressed="${chArea === a.id}" data-a="${a.id}">${esc(a.label)}${a.id === "all" ? "" : ` <span class="muted">${areaCount[a.id]}</span>`}</button>`).join("")}</div>
      <div class="ch-status" id="chStatus" aria-live="polite"><span class="small muted" id="chCount"></span><button class="btn sm" id="chClear" data-clear hidden>Clear filters</button></div>
      <div class="grid c2" style="align-items:start">
        <div class="card pad"><h2>Upcoming <span class="chip tone-warn" id="upN">${up.length}</span></h2><div class="timeline" id="tlUp">${up.map(item).join("") || `<p class="muted">Nothing scheduled.</p>`}</div><p class="muted small" id="upNone" hidden>No upcoming changes match these filters.</p></div>
        <div class="card pad"><h2>Recent & historical <span class="chip tone-muted" id="pastN">${past.length}</span></h2><div class="timeline" id="tlPast">${past.map(item).join("")}</div><p class="muted small" id="pastNone" hidden>No past changes match these filters.</p></div>
      </div>`;
  };
  view.changes.after = function () {
    const all = $$(".tl-item");
    const apply = () => {
      all.forEach(x => { x.hidden = !((chKind === "all" || x.dataset.k === chKind) && (chArea === "all" || x.dataset.a.split(" ").includes(chArea))); });
      const shown = (sel) => $$(sel + " .tl-item").filter(x => !x.hidden).length;
      const upAll = $$("#tlUp .tl-item").length, nUp = shown("#tlUp"), nPast = shown("#tlPast");
      $("#upN").textContent = nUp; $("#pastN").textContent = nPast;
      $("#upNone").hidden = !upAll || nUp > 0; $("#pastNone").hidden = nPast > 0;
      const filtered = chKind !== "all" || chArea !== "all";
      $("#chCount").textContent = !filtered ? `${all.length} changes` : nUp + nPast ? `Showing ${nUp + nPast} of ${all.length} changes` : "No changes match these filters.";
      $("#chClear").hidden = !filtered;
    };
    chipFilter($("#chF"), "k", "all", v => { chKind = v; apply(); });
    chipFilter($("#chA"), "a", "all", v => { chArea = v; apply(); });
    $("#chClear").addEventListener("click", () => { chKind = "all"; chArea = "all"; setChips($("#chF"), "k", "all"); setChips($("#chA"), "a", "all"); apply(); });
    apply();
  };

  /* Method */
  view.method = function () {
    const tierN = [1, 2, 3, 4].map(t => Object.values(A.SOURCES).filter(s => s.tier === t).length);
    const ent = [
      ["Jurisdiction", "iso, region, legalSystem, currency, status, parent"],
      ["Law / regulation", "title, number, kind, status, enacted, effective, lang, source"],
      ["Amendment", "date, kind, title, affected provisions, source"],
      ["Regulator / DPA", "name, powers, url, complaint url"],
      ["Requirement", "jurisdiction × topic, text, roles, exceptions, risk, citation"],
      ["Individual right", "code, label, deadline, citation"],
      ["Cross-border rule", "mechanisms, adequacy, localisation, citation"],
      ["Sector rule", "trigger (sector / data), text, citation"],
      ["Source", "publisher, tier, type, url, retrieved, sha256"],
      ["Checklist control", "control, evidence, owner, risk, mapped requirements"]
    ];
    const steps = [
      ["Discover", "Find the primary law and regulator from official portals; use UNCTAD/IAPP (Tier 3) only as an index."],
      ["Extract", "Capture official text and metadata; store the raw HTML/PDF as an immutable, hashed evidence snapshot."],
      ["Structure", "Map provisions to the requirement taxonomy; chunk by article/section, never by arbitrary token windows."],
      ["Translate", "Keep original-language text; label translations as unofficial unless issued by an official body."],
      ["Review", "A legal researcher validates scope, definitions, exceptions, penalties and transfer rules → status 'verified'."],
      ["Publish", "Generate the country page, API record, comparison cells and checklist mappings from one record."],
      ["Monitor", "Content hashes, sitemaps, RSS and periodic re-crawls detect changes; AI research (e.g. Perplexity Sonar) proposes leads."],
      ["Audit", "Every change records who, when, why and which source supported it."]
    ];
    return `<div class="eyebrow">Methodology</div><h1>How every claim is sourced</h1>
      <p class="ink2" style="max-width:75ch">This product is legal information, not legal advice. Its value is that every claim traces to an official source, is current as of a known date, is scoped to the right jurisdiction, and can be reviewed when the law changes. It is written for software, IT and corporate teams: the “What IT builds” guidance is engineering practice mapped to each requirement topic, not legal text.</p>

      <section class="section"><h2>Source hierarchy</h2><div class="card">${[1, 2, 3, 4].map(t => `<div class="tier-row"><div class="tier-big tier-${t}">T${t}</div><div><strong>${esc(A.TIERS[t].label.split("· ")[1])}</strong><div class="small ink2">${esc(A.TIERS[t].desc)}</div></div><div class="small muted" style="text-align:right">${tierN[t - 1]} in registry</div></div>`).join("")}</div>
      <p class="small muted" style="margin-top:8px">The tier badge appears beside every citation on the site. Tier 3–4 sources can start research but can never be the final citation for a rule.</p></section>

      <section class="section grid c2" style="align-items:start">
        <div><h2>Data quality workflow</h2><div class="pipeline">${steps.map((s, i) => `<div class="pipe-step"><div class="pipe-ico">${i + 1}</div><div><h4>${esc(s[0])}</h4><p>${esc(s[1])}</p></div></div>`).join("")}</div></div>
        <div><h2>Data model (for developers)</h2><div class="grid c2" style="gap:10px">${ent.map(e => `<div class="card entity"><h4>${esc(e[0])}</h4>${e[1].split(", ").map(f => `<code>${esc(f)}</code>`).join("")}</div>`).join("")}</div>
        <p class="small muted" style="margin-top:10px">One legal change updates every page, comparison and checklist that references it. EU GDPR and UK GDPR are separate instruments linked by a “shared origin” relationship.</p></div>
      </section>

      <section class="section"><h2>AI policy</h2><div class="grid c3">
        <div class="card pad"><h3>Retrieval, not authority</h3><p class="small ink2">AI is used for discovery, drafting, comparison and summarising. Answers are generated only from approved source chunks (RAG) with inline citations.</p></div>
        <div class="card pad"><h3>Citation enforcement</h3><p class="small ink2">Every generated sentence must map to a stored source. Unsupported statements are rejected or flagged for a reviewer.</p></div>
        <div class="card pad"><h3>Guardrails</h3><p class="small ink2">No definitive legal advice, no jurisdiction-specific legal opinions, no automated “you are compliant” claims. Show freshness and source tier everywhere.</p></div>
      </div></section>

      <section class="section"><h2>Open data & API</h2><div class="card pad"><p class="ink2">This static build exposes the full dataset as JSON (the same shape the production API will serve at <span class="mono">/api/v1/jurisdictions</span>).</p>
        <div class="btn-row"><button class="btn primary" id="dlAll">Download dataset (JSON)</button><button class="btn" id="dlSrc">Source registry (CSV)</button></div></div></section>`;
  };
  view.method.after = function () {
    $("#dlAll").onclick = () => download("privacy-law-atlas.json", JSON.stringify(A.dataset(), null, 2));
    $("#dlSrc").onclick = () => {
      const e = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
      download("sources.csv", [["id", "tier", "publisher", "title", "url", "retrieved", "sha256"].join(","), ...Object.values(A.SOURCES).map(s => [s.id, s.tier, s.publisher, s.title, s.url, s.retrieved, s.sha256].map(e).join(","))].join("\n"), "text/csv");
    };
  };

  /* ───────── router ───────── */
  function render() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    let name = "explorer", arg = q;
    if (parts[0] === "laws") { history.replaceState(null, "", "#/?list=laws"); arg = new URLSearchParams("list=laws"); }
    else if (parts[0] === "j" && parts[1]) { name = "country"; arg = decodeURIComponent(parts[1]); }
    else if (["compare", "starter", "regulators", "changes", "method"].includes(parts[0]) || (parts[0] === "checklist" && view.checklist)) name = parts[0];
    else if (parts[0] === "law" && parts[1] && view.law) { name = "law"; arg = { jid: decodeURIComponent(parts[1]), slug: decodeURIComponent(parts[2] || "0") }; }
    document.title = { explorer: "Privacy Law Atlas · for IT & software teams", compare: "Compare · Privacy Law Atlas", starter: "Compliance starter · Privacy Law Atlas", checklist: "Checklist · Privacy Law Atlas", regulators: "Regulators · Privacy Law Atlas", changes: "Change feed · Privacy Law Atlas", method: "Methodology · Privacy Law Atlas" }[name] || "Privacy Law Atlas";
    if (render._view && view[render._view].cleanup) view[render._view].cleanup();
    render._view = name;
    $("#app").innerHTML = view[name](arg);
    view[name].after && view[name].after(arg);
    $$("nav.main a").forEach(a => a.classList.toggle("active", a.dataset.nav === (name === "country" || name === "law" ? "explorer" : name)));
    if (render._last !== path) window.scrollTo(0, 0);
    render._last = path;
  }

  /* ───────── search ───────── */
  function initSearch() {
    const inp = $("#q"), box = $("#qres");
    const idx = [];
    A.J.forEach(j => {
      idx.push({ kind: "Jurisdiction", label: `${j.flag} ${jname(j)}`, hay: `${j.name} ${j.iso} ${j.region}`, href: `#/j/${j.id}` });
      j.laws.forEach(l => idx.push({ kind: "Law · " + j.name, label: `${l.short} — ${l.title}`, hay: `${l.short} ${l.title} ${l.number}`, href: A.lawHref ? A.lawHref(j, l) : `#/j/${j.id}` }));
      j.regulators.forEach(r => idx.push({ kind: "Regulator · " + j.name, label: r.name, hay: r.name, href: `#/j/${j.id}` }));
    });
    let hl = -1, hits = [];
    const close = () => { box.classList.remove("open"); hl = -1; };
    const draw = () => {
      const t = inp.value.trim().toLowerCase();
      if (!t) return close();
      hits = idx.filter(x => x.hay.toLowerCase().includes(t) || x.label.toLowerCase().includes(t)).slice(0, 12);
      box.innerHTML = hits.length ? hits.map((x, i) => `<a href="${x.href}" class="${i === hl ? "hl" : ""}"><div class="kind">${esc(x.kind)}</div>${esc(x.label)}</a>`).join("") : `<a><span class="muted">No matches</span></a>`;
      box.classList.add("open");
    };
    inp.addEventListener("input", () => { hl = -1; draw(); });
    inp.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { hl = Math.min(hl + 1, hits.length - 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { hl = Math.max(hl - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter") { const h = hits[hl < 0 ? 0 : hl]; if (h) { location.hash = h.href; inp.value = ""; close(); inp.blur(); } }
      else if (e.key === "Escape") { close(); inp.blur(); }
    });
    box.addEventListener("click", () => { inp.value = ""; close(); });
    document.addEventListener("click", e => { if (!e.target.closest(".search")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") { e.preventDefault(); inp.focus(); } });
  }

  /* ───────── theme ───────── */
  function initTheme() {
    const saved = store.get("theme", null);
    if (saved) document.documentElement.dataset.theme = saved;
    $("#theme").onclick = () => {
      const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      const next = dark ? "light" : "dark";
      document.documentElement.dataset.theme = next; store.set("theme", next);
    };
  }

  window.addEventListener("hashchange", render);
  document.addEventListener("DOMContentLoaded", () => {
    initTheme(); initSearch(); render();
    $("#ver").textContent = `${A.J.length} jurisdictions · ${Object.keys(A.SOURCES).length} sources · dataset built ${fmtDate("2026-12-04")}`;
  });
})();
