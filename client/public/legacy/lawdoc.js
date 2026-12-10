/*
 * Law files — a scroll-animated "document" page for every law in the dataset,
 * written for IT and corporate teams (engineering, cloud, data, security, internal IT).
 *
 *   #/law/<JID>/<slug>   one law file
 *   A.LawFiles           the list of all law files, rendered inside the Explorer (#/?list=laws)
 *
 * Legal statements come only from the existing records (with their citations).
 * The "What IT builds" lists are engineering practice mapped to each requirement
 * topic. They are implementation guidance, not legal text.
 */
(function () {
  const A = window.ATLAS;
  const U = A.UI;
  const { view, esc, cite, statusChip, reviewChip, fmtDate, jname, store, download, TODAY } = U;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ───────── IT use cases ───────── */
  const USES = [
    { id: "saas", label: "Web & SaaS apps" },
    { id: "mobile", label: "Mobile apps" },
    { id: "cloud", label: "Cloud & infrastructure" },
    { id: "data", label: "Data, analytics & AI" },
    { id: "security", label: "Security & SOC" },
    { id: "hr", label: "HR & internal IT" }
  ];
  const USE = Object.fromEntries(USES.map(u => [u.id, u.label]));

  /* Requirement topic → what engineering teams typically build to meet it. */
  const IT = {
    scope: { uses: ["saas", "mobile", "cloud", "data", "security", "hr"], tasks: [
      "List every system, database and SaaS tool that stores or touches personal data of people in this jurisdiction (data map).",
      "Tag users and records by country so you can tell which law applies to which data."] },
    lawfulBasis: { uses: ["saas", "mobile", "data", "hr"], tasks: [
      "Build a consent service that stores who agreed, to what purpose, when, through which screen and which notice version.",
      "Make withdrawing consent as easy as giving it, and stop the related processing automatically when it is withdrawn.",
      "Tag data fields and pipelines with their purpose so new uses can be checked before launch."] },
    notice: { uses: ["saas", "mobile"], tasks: [
      "Serve the privacy notice from a versioned source (CMS or repo) and keep every past version.",
      "Show short just-in-time notices at sign-up, permission prompts and data-collection forms.",
      "Link each consent record to the notice version the user actually saw."] },
    rightsNote: { uses: ["saas", "mobile", "data", "hr"], tasks: [
      "Provide a request intake (form, in-app or API) with identity verification.",
      "Automate data discovery across services so one request finds every copy of a person's data.",
      "Export data in a machine-readable format and propagate deletions to replicas, backups and vendors.",
      "Track every request against its legal deadline with SLA timers and alerts."] },
    breach: { uses: ["security", "cloud", "saas"], tasks: [
      "Centralise logs in a SIEM and alert on unusual access, exfiltration and privilege changes.",
      "Keep an incident runbook with this jurisdiction's notification clock, regulator contact and decision owner.",
      "Retain forensic logs long enough to work out what data was affected and whose.",
      "Run tabletop exercises so the team can actually meet the deadline."] },
    security: { uses: ["security", "cloud", "saas", "hr"], tasks: [
      "Encrypt personal data in transit (TLS) and at rest, with keys in a managed KMS.",
      "Enforce least-privilege access, MFA and regular access reviews.",
      "Keep tamper-evident audit logs of who accessed personal data.",
      "Patch, scan for vulnerabilities and test backups and restores."] },
    vendors: { uses: ["cloud", "saas", "hr"], tasks: [
      "Keep an inventory of every vendor, SaaS tool and API that receives personal data.",
      "Make sure each one has signed data-processing terms before integration goes live.",
      "Scope API keys and access to the minimum data the vendor needs, and watch for sub-processor changes."] },
    dpia: { uses: ["data", "saas", "mobile"], tasks: [
      "Add a privacy review gate to design reviews and the SDLC for features that use personal data.",
      "Use a risk-assessment template for high-risk processing such as profiling, AI models, tracking or large-scale data.",
      "Record the assessment and sign-off alongside the design doc or ticket."] },
    dpo: { uses: ["hr", "saas"], tasks: [
      "Route the privacy contact (e.g. privacy@ mailbox) into a tracked ticket queue.",
      "Publish the contact details in the app, website and settings screens."] },
    transfers: { uses: ["cloud", "data", "saas"], tasks: [
      "Map which cloud region and country every datastore, backup and log sink lives in.",
      "Pin regions where required and block replication to restricted destinations.",
      "Keep a transfer register that links each data flow to its legal mechanism.",
      "Check where vendor support teams and sub-processors can access data from."] },
    retention: { uses: ["data", "cloud", "saas", "hr"], tasks: [
      "Set retention periods per data category and enforce them with TTLs, lifecycle rules or scheduled deletion jobs.",
      "Log deletion runs as evidence, and make sure backups and logs expire too.",
      "Delete or anonymise data when consent is withdrawn or the purpose ends."] },
    children: { uses: ["saas", "mobile", "data"], tasks: [
      "Add age assurance at sign-up and a verifiable parental-consent flow where needed.",
      "Flag child accounts and switch off tracking, profiling and ad SDKs for them.",
      "Keep child data separate so stricter rules can be enforced in code."] },
    sensitive: { uses: ["data", "security", "hr", "saas"], tasks: [
      "Classify sensitive fields (health, biometrics, financial, etc.) in the schema and data catalogue.",
      "Apply field-level encryption and tighter access controls to them.",
      "Capture the stricter consent the law requires before collecting them."] },
    tracking: { uses: ["saas", "mobile"], tasks: [
      "Integrate a consent management platform and block tags, pixels and SDKs until the user agrees.",
      "Honour opt-out signals such as Global Privacy Control where the law requires it.",
      "Keep an inventory of trackers in web pages and mobile app SDKs."] },
    registration: { uses: ["hr", "cloud"], tasks: [
      "Track required filings and registrations as compliance tasks with owners and renewal dates.",
      "Store registration numbers where legal and engineering can both find them."] },
    representative: { uses: ["saas", "mobile"], tasks: [
      "If you have no office there, appoint a local representative and publish their contact details in the app and website."] },
    penalties: { uses: [], tasks: [] }
  };

  /* ───────── helpers ───────── */
  const slug = (l) => (l.short || l.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  A.lawSlug = slug;
  A.IT_USES = USES; // shared with the country, compare and starter views
  A.IT_TASKS = IT;
  A.lawHref = (j, l) => `#/law/${encodeURIComponent(j.id)}/${slug(l)}`;
  const findLaw = (j, s) => j.laws.find(l => slug(l) === s) || j.laws[Number(s)] || null;
  const srcUrl = (src) => (A.SOURCES[src] || {}).url;

  /** Everything this document page shows, derived from the jurisdiction record. */
  function model(j, l) {
    const primary = j.laws[0] === l;
    const lawSrcs = new Set(j.laws.map(x => x.src));
    // Several laws can share one source entry (e.g. one ministry site). Requirements cited to that
    // source belong to the first law listed with it; the others are matched by their own name.
    const sharing = j.laws.filter(x => x.src === l.src);
    const owner = sharing[0] === l;
    const named = (e, x) => {
      const t = `${e.title} ${e.note || ""}`.toLowerCase();
      const base = x.title.split(/ of the | \(|,| — /)[0].toLowerCase().trim();
      return t.includes(x.short.toLowerCase()) || (x.number && t.includes(x.number.toLowerCase())) || (base.length > 8 && t.includes(base));
    };
    const topics = A.TOPICS.map(t => {
      const { value, inherited } = A.topic(j, t.key);
      if (!value || inherited) return null;
      const own = owner && value.cite && value.cite.src === l.src;
      // The main law also carries requirements cited to guidance or sources that aren't one of the listed laws.
      if (!own && !(primary && (!value.cite || !lawSrcs.has(value.cite.src)))) return null;
      return { key: t.key, label: t.label, group: t.group, value, it: IT[t.key] || { uses: [], tasks: [] } };
    }).filter(Boolean);
    const timeline = j.timeline.filter(e => {
      if (e.src !== l.src) return primary && !lawSrcs.has(e.src);
      if (sharing.length === 1) return true;
      if (named(e, l)) return true;
      return owner && !sharing.some(x => x !== l && named(e, x));
    }).slice().sort((a, b) => a.date.localeCompare(b.date));
    const sector = owner ? (j.sector || []).filter(s => s.src === l.src) : [];
    return { primary, topics, timeline, sector,
      scopeTopic: topics.find(t => t.key === "scope"),
      penalties: topics.find(t => t.key === "penalties"),
      work: topics.filter(t => !["scope", "penalties"].includes(t.key)) };
  }

  function docVisual(j, l) {
    return `<div class="ld-doc" aria-hidden="true">
      <div class="ld-page p3"></div><div class="ld-page p2"></div>
      <div class="ld-page p1">
        <div class="ld-doc-head"><span class="ld-doc-flag">${j.flag}</span><span class="ld-doc-tag">${esc(l.kind === "regulation" ? "Regulation" : l.kind === "directive" ? "Directive" : l.kind === "proposal" ? "Proposal" : "Statute")}</span></div>
        <div class="ld-doc-title">${esc(l.short)}</div>
        <div class="ld-doc-num">${esc(l.number || "")}</div>
        ${[92, 78, 86, 60, 88, 70, 82, 54].map((w, i) => `<span class="ld-line" style="--w:${w}%;--i:${i}"></span>`).join("")}
        <span class="ld-stamp">Law file</span>
      </div>
    </div>`;
  }

  /* ───────── #/law/<JID>/<slug> ───────── */
  let cleanupFns = [];
  view.law = function (arg) {
    const j = A.byId[arg.jid];
    const l = j && findLaw(j, arg.slug);
    if (!l) return `<div class="empty card"><div class="big">📄</div>That law file isn't in the dataset. <a href="#/?list=laws">Browse all law files</a></div>`;
    const m = model(j, l);
    const uses = store.get("itUse", "all");
    const parent = j.parent ? A.byId[j.parent] : null;
    const officialUrl = srcUrl(l.src);
    const effective = l.effective ? fmtDate(l.effective) : "Not yet set";
    const upcoming = m.timeline.filter(e => e.date > TODAY);

    const secs = [];
    secs.push({ id: "summary", label: "In one minute" });
    if (m.primary || m.scopeTopic) secs.push({ id: "reach", label: "Does it reach your systems?" });
    if (m.work.length) secs.push({ id: "build", label: "What IT must build" });
    if (m.primary) secs.push({ id: "clocks", label: "Clocks to meet" });
    if (!m.work.length) secs.push({ id: "now", label: "What IT should do now" });
    if (m.sector.length) secs.push({ id: "sector", label: "Sector rules" });
    if (m.timeline.length) secs.push({ id: "timeline", label: "Key dates" });
    if (m.penalties || m.primary) secs.push({ id: "risk", label: "If it goes wrong" });
    if (m.work.length) secs.push({ id: "checklist", label: "Your IT checklist" });
    secs.push({ id: "more", label: "Other documents" });

    const reachLabel = { yes: "Yes", likely: "Likely", check: "Case by case", threshold: "Above thresholds" }[j.app.reach] || "Check";
    const nowText = l.status === "proposed" ? `This is a proposal and is not binding yet. Track it, but don't build for it until it is adopted.`
      : l.status === "adopted" ? `It is adopted but applies from ${effective}. Plan the engineering work so it is live before that date.`
      : l.status === "being-replaced" ? `This instrument is being replaced${j.laws[0] !== l ? ` by the ${esc(j.laws[0].short)}` : ""}. Keep existing controls running and plan the move to the new rules.`
      : l.status === "lapsed" ? `This instrument has lapsed. Nothing new to build, but check that older controls are not removed by mistake.`
      : `No requirement in this dataset cites this document directly yet. Use the ${esc(j.laws[0].short)} file for the core engineering work.`;

    const tasksAll = m.work.flatMap(t => t.it.tasks.map((task, i) => ({ id: `${t.key}-${i}`, topic: t.label, task, uses: t.it.uses })));
    const done = store.get(`itDone:${j.id}:${slug(l)}`, []);

    return `
    <div class="ld-progress" aria-hidden="true"><span id="ldBar"></span></div>
    <div class="crumbs"><a href="#/">Explorer</a> / <a href="#/?list=laws">Law files</a> / <a href="#/j/${j.id}">${esc(jname(j))}</a> / ${esc(l.short)}</div>

    <header class="ld-hero">
      <div class="ld-hero-text reveal">
        <div class="eyebrow">Law file · ${j.flag} ${esc(jname(j))}</div>
        <h1>${esc(l.short)}</h1>
        <p class="ld-full">${esc(l.title)}${l.number ? ` · <span class="mono">${esc(l.number)}</span>` : ""}</p>
        <div class="btn-row" style="margin:12px 0 16px">${statusChip(l.status)}${reviewChip(j.review)}<span class="chip tone-muted">Effective ${esc(effective)}</span></div>
        <p class="lead ink2">${esc(m.primary ? j.headline : (l.note || j.headline))}</p>
        <div class="btn-row no-print">
          ${officialUrl ? `<a class="btn primary" href="${esc(officialUrl)}" target="_blank" rel="noopener">Official text ↗</a>` : ""}
          <a class="btn" href="#/j/${j.id}">Full ${esc(jname(j))} profile</a>
          <button class="btn" onclick="window.print()">Print</button>
        </div>
      </div>
      ${docVisual(j, l)}
    </header>

    <div class="ld-uses no-print" role="group" aria-label="Filter by your IT area">
      <span class="ld-uses-k">I work on</span>
      <button class="fchip" data-use="all" aria-pressed="${uses === "all"}">Everything</button>
      ${USES.map(u => `<button class="fchip" data-use="${u.id}" aria-pressed="${uses === u.id}">${esc(u.label)}</button>`).join("")}
    </div>

    <div class="ld-layout">
      <nav class="ld-toc no-print" aria-label="On this page">
        <div class="eyebrow">On this page</div>
        ${secs.map((s, i) => `<a href="#${s.id}" data-sec="${s.id}"><span class="n">${String(i + 1).padStart(2, "0")}</span>${esc(s.label)}</a>`).join("")}
      </nav>

      <div class="ld-body">
        <section class="ld-sec" id="summary">
          <div class="ld-num reveal">01</div>
          <h2 class="reveal">In one minute</h2>
          ${m.primary && j.statusNote ? `<div class="callout info reveal">${U.icon.info}<div>${esc(j.statusNote)}</div></div>` : ""}
          ${l.note && m.primary ? `<p class="reveal ink2">${esc(l.note)}</p>` : ""}
          ${m.primary ? `<div class="ld-facts">
            ${[["Legal basis model", j.q.basis], ["Breach notification", j.q.breach], ["Rights requests", j.q.dsr], ["DPO", j.q.dpo], ["Children", j.q.child], ["Transfers", j.q.transfers], ["Maximum penalty", j.q.fine]]
              .map(([k, v], i) => `<div class="ld-fact reveal" style="--d:${i * 60}ms"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join("")}
          </div>` : `<div class="ld-facts">
            ${[["Type", l.kind], ["Status", (A.STATUS[l.status] || {}).label || l.status], ["Enacted", fmtDate(l.enacted)], ["Effective", effective]]
              .map(([k, v], i) => `<div class="ld-fact reveal" style="--d:${i * 60}ms"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join("")}
          </div>`}
          <p class="small muted reveal" style="margin-top:10px">Official source: ${cite({ src: l.src, pin: "" })}</p>
        </section>

        ${m.primary || m.scopeTopic ? `<section class="ld-sec" id="reach">
          <div class="ld-num reveal">${pad(secs, "reach")}</div>
          <h2 class="reveal">Does it reach your systems?</h2>
          ${m.scopeTopic ? `<p class="reveal">${esc(m.scopeTopic.value.text)} ${cite(m.scopeTopic.value.cite)}</p>` : ""}
          ${m.primary ? `<div class="grid c2">
            <div class="card pad ld-scn reveal"><div class="ld-scn-q">Your team, servers or company are in ${esc(jname(j))}</div><p>${esc(j.app.estab.text)}</p>${cite(j.app.estab.cite)}</div>
            <div class="card pad ld-scn reveal" style="--d:80ms"><div class="ld-scn-q">Your servers are elsewhere, but your app serves people in ${esc(jname(j))} <span class="chip ${j.app.reach === "yes" ? "tone-ok" : "tone-warn"}">${reachLabel}</span></div><p>${esc(j.app.reachText.text)}</p>${cite(j.app.reachText.cite)}</div>
          </div>` : ""}
          <ul class="ld-tasks reveal">${IT.scope.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          ${parent ? `<div class="callout info reveal">${U.icon.info}<div>${esc(jname(j))} sits under the ${esc(parent.name)} record: most core duties come from <a href="${A.lawHref(parent, parent.laws[0])}">the ${esc(parent.laws[0].short)} file</a>. This page covers what ${esc(l.short)} adds.</div></div>` : ""}
        </section>` : ""}

        ${m.work.length ? `<section class="ld-sec" id="build">
          <div class="ld-num reveal">${pad(secs, "build")}</div>
          <h2 class="reveal">What IT must build</h2>
          <p class="ink2 reveal">Each card shows what the law says (with its citation) and the engineering work that usually meets it. Pick your area above to highlight what's yours.</p>
          <div class="ld-cards">
            ${m.work.map((t, i) => `<article class="ld-card reveal" data-uses="${t.it.uses.join(" ")}" style="--d:${(i % 2) * 80}ms">
              <div class="ld-card-top"><span class="ld-badge">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(t.label)}</h3><div class="small muted">${esc(t.group)}</div></div></div>
              <div class="ld-law"><div class="ld-k">What the law says</div><p>${esc(t.value.text)}</p>${cite(t.value.cite)}</div>
              ${t.it.tasks.length ? `<div class="ld-it"><div class="ld-k">What IT builds</div><ul>${t.it.tasks.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
              ${t.it.uses.length ? `<div class="ld-tags">${t.it.uses.map(u => `<span class="ld-tag" data-tag="${u}">${esc(USE[u])}</span>`).join("")}</div>` : ""}
            </article>`).join("")}
          </div>
        </section>` : ""}

        ${m.primary ? `<section class="ld-sec" id="clocks">
          <div class="ld-num reveal">${pad(secs, "clocks")}</div>
          <h2 class="reveal">Clocks your systems must meet</h2>
          <div class="grid c2">
            ${clock("Breach notification", j.q.breach, "Your detection, triage and notification pipeline must finish inside this window.", 0)}
            ${clock("Rights requests", j.q.dsr, "Your request workflow (intake → verify → find data → respond) must close inside this window.", 1)}
          </div>
        </section>` : ""}

        ${!m.work.length ? `<section class="ld-sec" id="now">
          <div class="ld-num reveal">${pad(secs, "now")}</div>
          <h2 class="reveal">What IT should do now</h2>
          <div class="card pad reveal"><p style="margin:0">${nowText}</p></div>
        </section>` : ""}

        ${m.sector.length ? `<section class="ld-sec" id="sector">
          <div class="ld-num reveal">${pad(secs, "sector")}</div>
          <h2 class="reveal">Sector rules in this document</h2>
          <div class="grid c2">${m.sector.map((s, i) => `<div class="card pad reveal" style="--d:${i * 80}ms"><h3>${esc(s.title)}</h3><p class="small ink2">${esc(s.text)}</p>${cite({ src: s.src, pin: s.pin })}</div>`).join("")}</div>
        </section>` : ""}

        ${m.timeline.length ? `<section class="ld-sec" id="timeline">
          <div class="ld-num reveal">${pad(secs, "timeline")}</div>
          <h2 class="reveal">Key dates ${upcoming.length ? `<span class="chip tone-warn">${upcoming.length} upcoming</span>` : ""}</h2>
          <div class="ld-tl">${m.timeline.map((e, i) => `<div class="ld-tl-item reveal ${e.date > TODAY ? "future" : ""}" style="--d:${i * 70}ms">
            <div class="ld-tl-date">${fmtDate(e.date)} · ${esc(A.EVENT_KINDS[e.kind] || e.kind)}${e.date > TODAY ? " · upcoming" : ""}</div>
            <div class="ld-tl-title">${esc(e.title)}</div>${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ""}
          </div>`).join("")}</div>
        </section>` : ""}

        ${m.penalties || m.primary ? `<section class="ld-sec" id="risk">
          <div class="ld-num reveal">${pad(secs, "risk")}</div>
          <h2 class="reveal">If it goes wrong</h2>
          <div class="ld-risk reveal">
            ${m.primary ? `<div class="ld-risk-big"><div class="k">Maximum penalty</div><div class="v">${esc(j.q.fine)}</div></div>` : ""}
            ${m.penalties ? `<div><p style="margin-top:0">${esc(m.penalties.value.text)}</p>${cite(m.penalties.value.cite)}</div>` : ""}
          </div>
        </section>` : ""}

        ${m.work.length ? `<section class="ld-sec" id="checklist">
          <div class="ld-num reveal">${pad(secs, "checklist")}</div>
          <h2 class="reveal">Your IT checklist</h2>
          <p class="small muted reveal">The tasks from the cards above, to tick off. Ticks are saved in this browser only. Filtered by the area you picked above.</p>
          <details class="fold reveal" id="ldCkFold"><summary class="fold-sum">Show the checklist <span class="fold-n" id="ldCount"></span></summary><div class="fold-body">
            <div class="card ld-check">
              ${tasksAll.map(t => `<label class="ld-ck" data-uses="${t.uses.join(" ")}"><input type="checkbox" data-id="${t.id}" ${done.includes(t.id) ? "checked" : ""}><span><span class="ld-ck-topic">${esc(t.topic)}</span>${esc(t.task)}</span></label>`).join("")}
            </div>
          </div></details>
          <div class="btn-row no-print" style="margin-top:10px"><button class="btn sm" id="ldCsv">Download checklist (CSV)</button></div>
        </section>` : ""}

        <section class="ld-sec" id="more">
          <div class="ld-num reveal">${pad(secs, "more")}</div>
          <h2 class="reveal">Other documents in ${esc(jname(j))}</h2>
          <div class="ld-files">${j.laws.filter(x => x !== l).map((x, i) => fileCard(j, x, i)).join("") || `<p class="muted">This is the only document mapped for ${esc(jname(j))}.</p>`}</div>
          <p class="small muted reveal" style="margin-top:18px">General information for IT teams, not legal advice. The legal text on this page comes from the ${esc(jname(j))} record (${j.review.status === "verified" ? "verified" : "draft, pending legal review"}). The “What IT builds” lists are common engineering practice, not requirements of the law. Confirm with your legal team.</p>
        </section>
      </div>
    </div>`;
  };

  function pad(secs, id) { return String(secs.findIndex(s => s.id === id) + 1).padStart(2, "0"); }
  function clock(title, text, note, i) {
    return `<div class="card pad ld-clock reveal" style="--d:${i * 100}ms">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="50"/><circle class="arc" cx="60" cy="60" r="50"/></svg>
      <div><div class="ld-k">${esc(title)}</div><div class="ld-clock-v">${esc(text)}</div><p class="small ink2" style="margin:6px 0 0">${esc(note)}</p></div>
    </div>`;
  }
  function fileCard(j, l, i) {
    const m = model(j, l);
    return `<a class="ld-file reveal" href="${A.lawHref(j, l)}" style="--d:${(i % 3) * 70}ms">
      <span class="ld-file-ico" aria-hidden="true"><span>${j.flag}</span></span>
      <span class="ld-file-body"><strong>${esc(l.short)}</strong><span class="small ink2">${esc(l.title)}</span>
      <span class="ld-file-meta">${statusChip(l.status)}<span class="small muted">${m.work.length ? `${m.work.length} IT topics` : "Overview"}</span></span></span>
      <span class="ld-file-go" aria-hidden="true">→</span>
    </a>`;
  }

  view.law.after = function (arg) {
    const j = A.byId[arg.jid];
    const l = j && findLaw(j, arg.slug);
    if (!l) return;
    document.title = `${l.short} · Law file · DevPrivacy Atlas`;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Scroll reveal
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal").forEach(el => reduced ? el.classList.add("in") : io.observe(el));
    requestAnimationFrame(() => $$(".ld-hero .reveal, .ld-doc").forEach(el => el.classList.add("in")));

    // Reading progress + table of contents scroll-spy
    const bar = $("#ldBar");
    const links = $$(".ld-toc a");
    const secs = $$(".ld-sec");
    const onScroll = () => {
      const h = document.documentElement;
      const p = Math.min(1, Math.max(0, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)));
      if (bar) bar.style.transform = `scaleX(${p})`;
      let cur = secs[0] && secs[0].id;
      secs.forEach(s => { if (s.getBoundingClientRect().top < 160) cur = s.id; });
      links.forEach(a => a.classList.toggle("active", a.dataset.sec === cur));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    $(".ld-toc").addEventListener("click", e => {
      const a = e.target.closest("a[data-sec]"); if (!a) return;
      e.preventDefault();
      if (a.dataset.sec === "checklist" && $("#ldCkFold")) $("#ldCkFold").open = true; // the checklist is folded; its contents link opens it
      const t = document.getElementById(a.dataset.sec);
      if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 90, behavior: reduced ? "auto" : "smooth" });
    });

    // Use-case filter
    const applyUse = (u) => {
      $$(".ld-uses .fchip").forEach(b => b.setAttribute("aria-pressed", b.dataset.use === u));
      $$("[data-uses]").forEach(el => el.classList.toggle("ld-off", u !== "all" && !el.dataset.uses.split(" ").includes(u)));
      $$(".ld-tag").forEach(t => t.classList.toggle("on", t.dataset.tag === u));
      count();
    };
    U.chipFilter($(".ld-uses"), "use", "all", v => { store.set("itUse", v); applyUse(v); });

    // Checklist
    const key = `itDone:${j.id}:${slug(l)}`;
    const count = () => {
      const el = $("#ldCount"); if (!el) return;
      const vis = $$(".ld-ck:not(.ld-off) input");
      el.textContent = `· ${vis.filter(i => i.checked).length} of ${vis.length} done`;
    };
    const ck = $(".ld-check");
    if (ck) ck.addEventListener("change", () => { store.set(key, $$(".ld-check input:checked").map(i => i.dataset.id)); count(); });
    const csv = $("#ldCsv");
    if (csv) csv.onclick = () => {
      const q = v => `"${String(v).replace(/"/g, '""')}"`;
      const rows = $$(".ld-ck:not(.ld-off)").map(r => [r.querySelector(".ld-ck-topic").textContent, r.textContent.replace(r.querySelector(".ld-ck-topic").textContent, "").trim(), r.querySelector("input").checked ? "done" : "open"]);
      download(`${j.id.toLowerCase()}-${slug(l)}-it-checklist.csv`, [["Topic", "Task", "Status"], ...rows].map(r => r.map(q).join(",")).join("\n"), "text/csv");
    };
    applyUse(store.get("itUse", "all"));

    cleanupFns.push(() => { io.disconnect(); window.removeEventListener("scroll", onScroll); });
  };
  view.law.cleanup = function () { cleanupFns.forEach(f => f()); cleanupFns = []; };

  /* ───────── Law files list — shown inside the Explorer (#/?list=laws) ───────── */
  let filesIO = null;
  A.LawFiles = {
    total: () => A.J.reduce((n, j) => n + j.laws.length, 0),
    /** Render the law files into `el`, filtered by region and search text. Returns the number shown. */
    render(el, opts) {
      const region = (opts && opts.region) || "All";
      const raw = (opts && opts.q) || "";
      const q = raw.trim().toLowerCase();
      let n = 0;
      el.innerHTML = A.J.filter(j => region === "All" || j.region === region).map(j => {
        const ls = j.laws.filter(l => !q || `${l.short} ${l.title} ${l.number} ${j.name}`.toLowerCase().includes(q));
        n += ls.length;
        return ls.length ? `<section class="ld-lib-group"><h3>${j.flag} ${esc(jname(j))} <a class="small ld-lib-prof" href="#/j/${j.id}">Profile →</a></h3><div class="ld-files">${ls.map((l, i) => fileCard(j, l, i)).join("")}</div></section>` : "";
      }).join("") || `<div class="empty card">No law file matches “${esc(raw)}”.</div>`;
      this.stop();
      const cards = $$(".reveal", el);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) cards.forEach(c => c.classList.add("in"));
      else {
        filesIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); filesIO.unobserve(e.target); } }), { threshold: 0.05 });
        cards.forEach(c => filesIO.observe(c));
      }
      return n;
    },
    stop() { if (filesIO) { filesIO.disconnect(); filesIO = null; } }
  };
})();
