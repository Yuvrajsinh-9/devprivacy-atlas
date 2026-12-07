/*
 * Checklist — a task checklist for IT and corporate teams, built from what you pick:
 * the work in front of you, the countries involved, your team and the kind of data.
 *
 *   #/checklist?s=launch,vendor&j=IN,UK&t=security&d=children,abroad
 *
 * Each country's requirement, deadline and citation comes from the jurisdiction records.
 * The steps, phases and tasks are general engineering and compliance practice,
 * not legal text and not legal advice.
 */
(function () {
  const A = window.ATLAS;
  const U = A.UI;
  if (!U) return;
  const { view, esc, cite, statusChip, reviewChip, fmtDate, jname, store, toast, download, TODAY, chipFilter, setChips } = U;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const REGIONS = ["Europe", "Americas", "Asia-Pacific", "Middle East & Africa"];

  /* ───────── teams ───────── */
  const TEAMS = [{ id: "all", label: "Everyone" }, ...(A.IT_USES || []), { id: "legal", label: "Legal & compliance" }];
  const TEAM = Object.fromEntries(TEAMS.map(t => [t.id, t.label]));

  /* ───────── situations: what the team is working on ───────── */
  const S = (when, text, team) => ({ when, text, team });
  const SITUATIONS = [
    { id: "launch", icon: "🚀", label: "Launching a product or feature", hint: "A new app, feature, data field or new use of data.",
      topics: ["scope", "lawfulBasis", "notice", "rightsNote", "security", "retention", "dpia"],
      steps: [
        S("Plan", "List the personal data the feature collects, where it is stored and who can access it, and add it to the data map."),
        S("Plan", "Write down the purpose of each data field and drop the fields you don't need (data minimisation).", ["saas", "mobile", "data", "legal"]),
        S("Plan", "Choose the lawful basis or consent model for each purpose in each country.", ["legal", "saas", "mobile"]),
        S("Plan", "Screen the feature for high risk (profiling, sensitive data, children, large scale, new technology) and run a privacy impact assessment if it is.", ["legal", "data", "saas", "mobile"]),
        S("Build", "Where consent is the basis, add consent capture and withdrawal, and log each choice.", ["saas", "mobile"]),
        S("Build", "Apply security controls to the new data: encryption, least-privilege access and audit logging.", ["security", "cloud", "saas"]),
        S("Build", "Set retention periods for the new data and add deletion jobs or TTLs.", ["data", "cloud"]),
        S("Build", "Make sure your data-request (DSAR) export and deletion tooling can find the new data.", ["saas", "data"]),
        S("Before go-live", "Update the privacy notice and add just-in-time notices where the data is collected.", ["saas", "mobile", "legal"]),
        S("Before go-live", "Get privacy and security sign-off and record it in the ticket or design doc."),
        S("After go-live", "Check that production logs, analytics and error tools don't capture more personal data than planned.", ["saas", "mobile", "security"])
      ] },
    { id: "vendor", icon: "🧩", label: "Adding a vendor, SaaS tool or API", hint: "Any third party that will receive or access personal data.",
      topics: ["vendors", "security", "transfers", "breach", "retention"],
      steps: [
        S("Plan", "Record what personal data the vendor will receive, why, and which systems send it."),
        S("Plan", "Run a security review: certifications (e.g. ISO 27001, SOC 2), encryption, access controls and incident history.", ["security", "legal"]),
        S("Plan", "Check where the vendor stores data and where its support staff and sub-processors access it from.", ["cloud", "legal"]),
        S("Before go-live", "Sign data-processing terms (DPA) and, if data goes abroad, the transfer mechanism each country requires.", ["legal"]),
        S("Build", "Share the minimum data: scoped API keys, field filtering and pseudonymised IDs where possible.", ["saas", "data", "cloud"]),
        S("Build", "Keep the vendor's credentials in a secrets manager and rotate them.", ["security", "cloud"]),
        S("Before go-live", "Add the vendor to the vendor / sub-processor inventory and, if you publish one, your sub-processor list.", ["legal", "hr"]),
        S("Before go-live", "Agree how the vendor tells you about incidents, and add its contact to the incident runbook.", ["security", "legal"]),
        S("Ongoing", "Watch for sub-processor change notices and re-review the vendor every year.", ["legal", "security"]),
        S("Offboarding", "When you stop using it, get the data returned or deleted and revoke all access.")
      ] },
    { id: "cloud", icon: "☁️", label: "Moving data to a new cloud region or offshore team", hint: "A new region, hosting provider, data centre or overseas support team.",
      topics: ["transfers", "vendors", "security", "retention"],
      steps: [
        S("Plan", "Map which datastores, backups, logs and support tools will hold or access data in the new location.", ["cloud", "data"]),
        S("Plan", "Check each country's transfer rule below: adequacy, contract clauses, consent or a filing.", ["legal", "cloud"]),
        S("Plan", "Check for localisation rules that keep some data (e.g. payment or health data) in the country.", ["legal", "cloud", "data"]),
        S("Before go-live", "Put the transfer mechanism in place (e.g. SCCs or IDTA, a transfer impact assessment, a regulator filing).", ["legal"]),
        S("Build", "Pin storage and processing to approved regions with infrastructure-as-code and policy guardrails.", ["cloud"]),
        S("Build", "Block replication, backups and log shipping to regions that are not approved.", ["cloud", "security"]),
        S("Build", "Lock down remote access for offshore teams: VPN or zero-trust access, MFA, least privilege and session logging.", ["security", "hr"]),
        S("Before go-live", "Update the transfer register, the data-flow diagram and, if it names locations, the privacy notice.", ["legal", "cloud"]),
        S("Ongoing", "Re-check when a country's transfer rules or adequacy decisions change (see the dates below).", ["legal"])
      ] },
    { id: "incident", icon: "🚨", label: "Responding to a security incident or breach", hint: "Suspected or confirmed unauthorised access, loss or leak of personal data.",
      topics: ["breach", "security", "vendors"],
      steps: [
        S("First hour", "Contain it: revoke exposed credentials and keys, isolate affected systems and block the attack path.", ["security", "cloud"]),
        S("First hour", "Preserve evidence: snapshot systems and keep logs before anything is wiped or rotated.", ["security", "cloud"]),
        S("First hour", "Open an incident record with the time you detected it. Legal clocks usually run from when you became aware.", ["security", "legal"]),
        S("First 24 hours", "Work out which systems, what personal data and whose data (people in which countries) is affected.", ["security", "data"]),
        S("First 24 hours", "Check each affected country's notification clock in the deadlines table.", ["legal", "security"]),
        S("First 24 hours", "If a vendor caused it, or you are the processor, notify the other party as your contract requires.", ["legal", "security"]),
        S("Within the legal clock", "Decide with legal whether each regulator must be notified, and use its official channel.", ["legal"]),
        S("Within the legal clock", "Notify affected people where the law requires it, with clear steps they can take.", ["legal", "saas"]),
        S("After", "Fix the root cause and confirm the fix with testing.", ["security", "cloud", "saas"]),
        S("After", "Record the incident in the breach register even if you did not notify anyone.", ["legal", "security"]),
        S("After", "Hold a post-incident review and update the runbook, alerts and training.", ["security"])
      ] },
    { id: "dsar", icon: "📨", label: "Handling a user data request", hint: "A request to access, delete, correct or export data, or to opt out.",
      topics: ["rightsNote", "retention", "vendors"],
      steps: [
        S("On receipt", "Log the request with the date received and start the deadline timer for the person's country.", ["legal", "saas"]),
        S("On receipt", "Verify the person's identity without collecting more data than you need.", ["saas", "security"]),
        S("On receipt", "Confirm which right is being used (access, deletion, correction, portability, opt-out, appeal) and which country's rules apply.", ["legal"]),
        S("Fulfil", "Search every system that holds their data: production databases, warehouses, logs, backups, support and CRM tools.", ["data", "saas", "cloud"]),
        S("Fulfil", "Ask vendors and processors to act on the request too, for example to delete their copies.", ["legal", "saas"]),
        S("Fulfil", "Check exemptions and legal holds before deleting, and record any data you keep and why.", ["legal"]),
        S("Fulfil", "For access or portability, export in a common machine-readable format (e.g. JSON or CSV) and send it securely.", ["saas", "data"]),
        S("Close", "Reply within the deadline, or extend it if the law allows and tell the person why.", ["legal"]),
        S("Close", "Close the ticket with a record of what was done, and tell the person how to appeal or complain if you refused.", ["legal"])
      ] },
    { id: "tracking", icon: "📊", label: "Adding analytics, cookies, SDKs or ads", hint: "Tags, pixels, mobile SDKs, product analytics, ad or attribution tools.",
      topics: ["tracking", "lawfulBasis", "notice", "vendors"], sector: ["adtech", "ecommerce"],
      steps: [
        S("Plan", "List every cookie, pixel and SDK the change adds, what it collects and who receives the data.", ["saas", "mobile"]),
        S("Plan", "Classify each one (strictly necessary, analytics, advertising) and check which need consent in each country.", ["legal", "saas", "mobile"]),
        S("Build", "Load non-essential tags and SDKs only after consent, through your consent management platform (CMP).", ["saas", "mobile"]),
        S("Build", "Honour opt-outs and browser signals such as Global Privacy Control where the law requires it.", ["saas"]),
        S("Build", "Collect the minimum: truncate IPs, keep raw identifiers out of event payloads and set short retention.", ["data", "saas", "mobile"]),
        S("Before go-live", "Update the cookie and tracker notice and the app-store privacy labels.", ["mobile", "saas", "legal"]),
        S("Before go-live", "Test that nothing fires before consent and that withdrawing consent stops collection.", ["saas", "mobile"]),
        S("Ongoing", "Scan the site and app regularly for new or unexpected trackers.", ["saas", "mobile", "security"])
      ] },
    { id: "ai", icon: "🤖", label: "Using AI, profiling or automated decisions", hint: "Model training, scoring, recommendations, face or voice features, LLM features.",
      topics: ["dpia", "lawfulBasis", "notice", "rightsNote", "sensitive", "vendors"], ai: true,
      steps: [
        S("Plan", "Describe the system: purpose, training and input data, outputs, and whether it makes decisions about people.", ["data", "legal"]),
        S("Plan", "Check you have a lawful basis to use the data for training, not only for its original purpose.", ["legal", "data"]),
        S("Plan", "Run a privacy impact assessment. Profiling, sensitive data and new technology usually count as high risk.", ["legal", "data"]),
        S("Plan", "Check whether AI-specific rules also apply (see the extra rules section).", ["legal"]),
        S("Build", "Minimise and pseudonymise training data, and keep personal data out of prompts and logs where you can.", ["data", "security"]),
        S("Build", "If you use an AI vendor or API, check its data terms: training on your data, retention and hosting region.", ["data", "legal", "cloud"]),
        S("Build", "Give people a way to get human review of significant automated decisions where the law requires it.", ["saas", "data", "legal"]),
        S("Before go-live", "Explain the AI use and its logic in the privacy notice or in the product.", ["saas", "mobile", "legal"]),
        S("Ongoing", "Monitor outputs for bias, accuracy and data leakage, and keep model and dataset versions documented.", ["data", "security"])
      ] },
    { id: "market", icon: "🌍", label: "Entering a new country", hint: "Launching to users, customers or staff in a new jurisdiction.",
      topics: ["scope", "registration", "representative", "dpo", "lawfulBasis", "notice", "rightsNote", "breach", "penalties"],
      steps: [
        S("Plan", "Confirm the law reaches you there (an office, targeting its users, monitoring them). The Compliance starter helps.", ["legal"]),
        S("Plan", "Check whether you need a registration, a fee, a local representative or a DPO / privacy officer.", ["legal"]),
        S("Plan", "Check transfer and localisation rules before choosing where to host.", ["legal", "cloud"]),
        S("Build", "Localise the privacy notice, consent flows and age thresholds for the country.", ["saas", "mobile", "legal"]),
        S("Build", "Add the country's deadlines to the DSAR tooling and the incident runbook.", ["saas", "security"]),
        S("Before go-live", "Add the local regulator to the incident runbook contacts.", ["security", "legal"]),
        S("Ongoing", "Follow upcoming changes for the country in the change feed.", ["legal"])
      ] },
    { id: "hr", icon: "🏢", label: "Rolling out HR or internal IT systems", hint: "HRIS, payroll, device management, monitoring or access tools for staff.",
      topics: ["lawfulBasis", "notice", "security", "vendors", "retention", "rightsNote"], sector: ["employer"], data: ["employee"],
      steps: [
        S("Plan", "List the employee, applicant and contractor data the system collects, including monitoring and device data.", ["hr"]),
        S("Plan", "Check how each country treats employee data. Some laws exclude it and others add specific rules.", ["legal", "hr"]),
        S("Plan", "Check the lawful basis for each purpose; consent from employees is often not a reliable basis.", ["legal", "hr"]),
        S("Plan", "Check whether staff representatives or works councils must be consulted before rollout.", ["legal", "hr"]),
        S("Build", "Limit monitoring to what is necessary and explain it in an employee privacy notice.", ["hr", "security"]),
        S("Build", "Use role-based access so only HR and the managers who need it can see staff data.", ["hr", "security"]),
        S("Build", "Set retention for HR records and delete applicant data you no longer need.", ["hr", "data"]),
        S("Before go-live", "Sign data-processing terms with the HR or IT vendor and check where it hosts data.", ["legal", "hr"]),
        S("Ongoing", "Handle employee data requests through the same tracked DSAR process.", ["hr", "legal"])
      ] },
    { id: "review", icon: "📋", label: "Annual privacy review or audit", hint: "A yearly check, customer security questionnaire, certification or audit.",
      topics: "all",
      steps: [
        S("Review", "Refresh the data map and records of processing for every system and vendor."),
        S("Review", "Re-check which laws apply: new countries, users or data types since the last review (Compliance starter).", ["legal"]),
        S("Review", "Review access rights and remove leavers and unused accounts.", ["security", "hr"]),
        S("Review", "Review DSAR volumes, deadlines met and appeals.", ["legal", "saas"]),
        S("Review", "Re-review key vendors and sub-processors.", ["legal", "security"]),
        S("Test", "Test backups and restores, and run the incident runbook as a tabletop exercise.", ["security", "cloud"]),
        S("Test", "Check that retention jobs ran and that expired data was deleted, including backups and logs.", ["data", "cloud"]),
        S("Plan", "Check upcoming law changes for your countries and plan the work.", ["legal"]),
        S("Plan", "Collect the evidence listed under each topic below for auditors.", ["legal"])
      ] }
  ];
  const SIT = Object.fromEntries(SITUATIONS.map(s => [s.id, s]));

  /* ───────── data flags: add topics and extra rules ───────── */
  const FLAGS = [
    { id: "children", label: "Children may use it", topics: ["children"], data: ["children"], sector: ["edtech"] },
    { id: "sensitive", label: "Sensitive data (health, biometric, financial, precise location)", topics: ["sensitive"], data: ["health", "biometric", "financial", "location"] },
    { id: "abroad", label: "Data is hosted or accessed from another country", topics: ["transfers"] },
    { id: "employee", label: "Employee or HR data", topics: [], data: ["employee"], sector: ["employer"] }
  ];
  const FLAG = Object.fromEntries(FLAGS.map(f => [f.id, f]));

  /* Topic → the quick fact (j.q) shown beside each country's requirement. */
  const FACT = { breach: ["breach", "Clock"], rightsNote: ["dsr", "Deadline"], dpo: ["dpo", "DPO"], children: ["child", "Age"], transfers: ["transfers", "Mechanisms"], lawfulBasis: ["basis", "Basis"], penalties: ["fine", "Maximum"] };

  /* ───────── state (address + browser storage) ───────── */
  const DEFAULT = { s: ["launch"], j: [], t: "all", d: [] };
  const EXAMPLE = { s: ["launch"], j: ["IN", "UK", "DE"], t: "all", d: ["abroad"] };
  const uniq = (a) => [...new Set(a)];
  const clean = (st) => ({
    s: uniq((st && st.s) || []).filter(id => SIT[id]),
    j: uniq((st && st.j) || []).filter(id => A.byId[id]),
    t: st && TEAM[st.t] ? st.t : "all",
    d: uniq((st && st.d) || []).filter(id => FLAG[id])
  });
  let ck = clean(DEFAULT);

  const query = (st) => {
    const p = [];
    if (st.s.length) p.push("s=" + st.s.join(","));
    if (st.j.length) p.push("j=" + st.j.join(","));
    if (st.t !== "all") p.push("t=" + st.t);
    if (st.d.length) p.push("d=" + st.d.join(","));
    return p.join("&");
  };
  /** Link to the checklist with some choices filled in (used by the starter, country and compare pages). */
  A.checklistHref = (st) => {
    st = st || {};
    const c = clean(Object.assign({ t: "all" }, st));
    // Only the choices passed in are set; the page keeps the user's other choices.
    const p = ["s", "j", "d"].filter(k => k in st).map(k => k + "=" + c[k].join(","));
    if ("t" in st) p.push("t=" + c.t);
    return "#/checklist" + (p.length ? "?" + p.join("&") : "");
  };

  function save() {
    store.set("checklist", ck);
    const q = query(ck);
    history.replaceState(null, "", "#/checklist" + (q ? "?" + q : ""));
  }

  /** Countries the starter page has saved (where you are based + where your users are). */
  const starterIds = () => {
    const s = store.get("starter", null);
    return s ? uniq([...(s.established || []), ...(s.markets || [])]).filter(id => A.byId[id]) : [];
  };

  /* ───────── model ───────── */
  function countries(st) {
    const js = st.j.map(id => A.byId[id]);
    const added = [];
    if (js.some(j => j.id.startsWith("US-")) && !st.j.includes("US") && A.byId.US) added.push({ j: A.byId.US, why: "the federal layer that applies alongside US state law" });
    const members = js.filter(j => j.app && j.app.kind === "eu-member" && j.parent && !st.j.includes(j.parent) && A.byId[j.parent]);
    if (members.length) added.push({ j: A.byId[members[0].parent], why: `EU-wide rules that apply in ${members.map(m => m.name).join(", ")}` });
    return { js: [...js, ...added.map(a => a.j)], added };
  }

  function build(st) {
    const sits = st.s.map(id => SIT[id]);
    const flags = st.d.map(id => FLAG[id]);
    const keys = new Set([...sits.flatMap(s => s.topics === "all" ? A.TOPICS.map(t => t.key) : s.topics), ...flags.flatMap(f => f.topics)]);
    const { js, added } = countries(st);
    const ids = new Set(js.map(j => j.id));
    const topics = A.TOPICS.filter(t => keys.has(t.key)).map(t => {
      const it = (A.IT_TASKS || {})[t.key] || { uses: [], tasks: [] };
      const rows = js.map(j => Object.assign({ j }, A.topic(j, t.key)))
        // A member state that only repeats its parent's rule is shown once, under the parent.
        .filter(r => !(r.inherited && ids.has(r.inherited)));
      return { t, it, rows };
    });
    const data = new Set([...flags, ...sits].flatMap(x => x.data || []));
    const sector = new Set([...flags, ...sits].flatMap(x => x.sector || []));
    const ai = sits.some(s => s.ai);
    const seen = new Set();
    const rules = js.flatMap(j => (j.sector || []).filter(r =>
      (r.when.data || []).some(x => data.has(x)) || (r.when.sector || []).some(x => sector.has(x)) || (ai && /\bAI\b/.test(r.title))
    ).map(r => Object.assign({ j }, r))).filter(r => { const k = r.j.id + r.title; if (seen.has(k)) return false; seen.add(k); return true; });
    const upcoming = js.flatMap(j => j.timeline.filter(e => e.date > TODAY).map(e => Object.assign({ j }, e))).sort((a, b) => a.date.localeCompare(b.date));
    return { sits, flags, topics, js, added, rules, upcoming };
  }

  /* What a team sees */
  const stepOn = (step, team) => team === "all" || !step.team || step.team.includes(team);
  const topicOn = (tp, team) => team === "all" || team === "legal" || tp.it.uses.includes(team);
  function tasksOf(tp, team) {
    const out = [];
    if (team !== "legal") tp.it.tasks.forEach((x, i) => out.push({ id: `t.${tp.t.key}.${i}`, text: x }));
    if (tp.t.evidence) out.push({ id: `t.${tp.t.key}.ev`, text: `Keep evidence: ${tp.t.evidence}.`, ev: true });
    return out;
  }
  const stepsOf = (s, team) => s.steps.map((x, i) => Object.assign({ id: `s.${s.id}.${i}` }, x)).filter(x => stepOn(x, team));

  const done = () => store.get("ckDone", {});
  const riskTone = (r) => r === "high" ? "danger" : r === "medium" ? "warn" : "muted";

  /* ───────── view ───────── */
  view.checklist = function (q) {
    const fromUrl = q && q.get && ["s", "j", "t", "d"].some(k => q.has(k));
    const base = clean(store.get("checklist", DEFAULT));
    if (fromUrl) {
      const list = (k) => (q.get(k) || "").split(",").map(x => x.trim()).filter(Boolean);
      if (q.has("s")) base.s = list("s");
      if (q.has("j")) base.j = list("j");
      if (q.has("t")) base.t = q.get("t");
      if (q.has("d")) base.d = list("d");
    }
    ck = clean(base);
    const sj = starterIds();

    const jpick = REGIONS.map(rg => `<div class="pickgroup"><div class="rg">${esc(rg)}</div><div class="pick">${A.J.filter(j => j.region === rg).map(j => `<button data-id="${j.id}" aria-pressed="${ck.j.includes(j.id)}">${j.flag} ${esc(j.name)}</button>`).join("")}</div></div>`).join("");

    return `
    <div class="section-head"><div><div class="eyebrow">Task checklist</div><h1>Your privacy checklist, step by step</h1>
      <p class="ink2" style="max-width:72ch">Pick the work in front of you, the countries involved and your team. You get the steps to take and when to take them, each country's legal requirement with its deadline and citation, and the evidence to keep. Ticks are saved in this browser, and the address keeps your choices so you can share the list.</p></div></div>
    <div class="starter ckl">
      <div class="card form-panel no-print" id="ckForm">
        <div class="step"><h4><span class="num">1</span>What are you working on?</h4><p class="hint">Pick one or more. Each adds its own steps and topics.</p>
          <div class="ckl-sits" id="ckSits">${SITUATIONS.map(s => `<button class="ckl-sitbtn" data-s="${s.id}" aria-pressed="${ck.s.includes(s.id)}"><span class="ckl-ico" aria-hidden="true">${s.icon}</span><span class="ckl-sit-t"><strong>${esc(s.label)}</strong><span>${esc(s.hint)}</span></span></button>`).join("")}</div></div>
        <div class="step"><h4><span class="num">2</span>Which countries are involved?</h4><p class="hint">Where your users, staff, offices, servers or vendors are.</p>
          <div class="btn-row" style="margin-bottom:6px">${sj.length ? `<button class="btn sm" id="ckUseStarter" title="${esc(sj.map(id => A.byId[id].name).join(", "))}">Use my Compliance starter countries (${sj.length})</button>` : ""}<button class="btn sm" id="ckClearJ">Clear countries</button></div>
          <div id="ckPick">${jpick}</div></div>
        <div class="step"><h4><span class="num">3</span>Your team</h4><p class="hint">Show only the tasks for your area. Click it again to see everyone's.</p>
          <div class="filters" id="ckTeam">${TEAMS.map(t => `<button class="fchip" data-team="${t.id}" aria-pressed="${ck.t === t.id}">${esc(t.label)}</button>`).join("")}</div></div>
        <div class="step"><h4><span class="num">4</span>Anything special about the data?</h4>${FLAGS.map(f => `<label class="check"><input type="checkbox" data-flag="${f.id}" ${ck.d.includes(f.id) ? "checked" : ""}>${esc(f.label)}</label>`).join("")}</div>
        <div class="step btn-row"><button class="btn sm" id="ckEx">Load example: SaaS launch in India, the UK & Germany</button><button class="btn sm" id="ckReset">Reset choices</button></div>
      </div>
      <div id="ckOut"></div>
    </div>`;
  };

  function syncForm() {
    $$("#ckSits [data-s]").forEach(b => b.setAttribute("aria-pressed", String(ck.s.includes(b.dataset.s))));
    $$("#ckPick [data-id]").forEach(b => b.setAttribute("aria-pressed", String(ck.j.includes(b.dataset.id))));
    setChips($("#ckTeam"), "team", ck.t);
    $$("#ckForm [data-flag]").forEach(i => { i.checked = ck.d.includes(i.dataset.flag); });
  }

  view.checklist.after = function () {
    document.title = "Checklist · Privacy Law Atlas";
    save();
    const form = $("#ckForm");
    const changed = () => { save(); syncForm(); draw(); };
    form.addEventListener("click", e => {
      const s = e.target.closest("#ckSits [data-s]");
      if (s) { const id = s.dataset.s; ck.s = ck.s.includes(id) ? ck.s.filter(x => x !== id) : [...ck.s, id]; return changed(); }
      const p = e.target.closest("#ckPick [data-id]");
      if (p) { const id = p.dataset.id; ck.j = ck.j.includes(id) ? ck.j.filter(x => x !== id) : [...ck.j, id]; return changed(); }
      if (e.target.closest("#ckUseStarter")) { ck.j = starterIds(); return changed(); }
      if (e.target.closest("#ckClearJ")) { ck.j = []; return changed(); }
      if (e.target.closest("#ckEx")) { ck = clean(EXAMPLE); return changed(); }
      if (e.target.closest("#ckReset")) { ck = clean(DEFAULT); return changed(); }
    });
    chipFilter($("#ckTeam"), "team", "all", v => { ck.t = v; save(); draw(); });
    form.addEventListener("change", e => {
      const f = e.target.dataset && e.target.dataset.flag; if (!f) return;
      ck.d = e.target.checked ? uniq([...ck.d, f]) : ck.d.filter(x => x !== f);
      changed();
    });

    const out = $("#ckOut");
    out.addEventListener("change", e => {
      const id = e.target.dataset && e.target.dataset.id; if (!id) return;
      const d = done();
      if (e.target.checked) d[id] = 1; else delete d[id];
      store.set("ckDone", d);
      count();
    });
    out.addEventListener("click", e => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      const act = b.dataset.act;
      if (act === "csv") download("privacy-checklist.csv", toCSV(), "text/csv");
      else if (act === "md") download("privacy-checklist.md", toMarkdown(), "text/markdown");
      else if (act === "print") window.print();
      else if (act === "link") {
        const url = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Copy the link from the address bar"));
        else toast("Copy the link from the address bar");
      } else if (act === "clear") {
        if (b.dataset.armed !== "1") {
          b.dataset.armed = "1"; b.textContent = "Click again to clear";
          clearTimeout(b._t); b._t = setTimeout(() => { b.dataset.armed = ""; b.textContent = "Clear ticks"; }, 3000);
          return;
        }
        const d = done();
        $$("#ckOut input[data-id]").forEach(i => { delete d[i.dataset.id]; i.checked = false; });
        store.set("ckDone", d); b.dataset.armed = ""; b.textContent = "Clear ticks"; clearTimeout(b._t);
        count(); toast("Ticks cleared");
      } else if (act === "everyone") { ck.t = "all"; setChips($("#ckTeam"), "team", "all"); save(); draw(); }
      else if (act === "starter") { ck.j = starterIds(); changed(); }
      else if (act === "example") { ck = clean(EXAMPLE); changed(); }
    });
    draw();
  };

  /* ───────── output ───────── */
  function draw() {
    const out = $("#ckOut"); if (!out) return;
    if (!ck.s.length) {
      out.innerHTML = `<div class="card empty"><div class="big">🗂️</div><h3>Pick what you are working on</h3><p class="ink2">Choose one or more situations in step 1, such as launching a feature or adding a vendor.<br>Your checklist appears here.</p><button class="btn primary" data-act="example">Try the example</button></div>`;
      return;
    }
    const m = build(ck);
    const team = ck.t;
    const d = done();
    const box = (id, text, extra) => `<label class="ld-ck"><input type="checkbox" data-id="${esc(id)}" ${d[id] ? "checked" : ""}><span>${esc(text)}${extra || ""}</span></label>`;
    const sj = starterIds();
    const scope = scopeText(m);

    const sitCards = m.sits.map(s => {
      const steps = stepsOf(s, team);
      let last = "";
      const body = steps.map(x => {
        const head = x.when !== last ? `<div class="ckl-phase">${esc(x.when)}</div>` : "";
        last = x.when;
        const tags = team === "all" && x.team ? `<span class="ckl-team">${x.team.map(t => esc(TEAM[t])).join(" · ")}</span>` : "";
        return head + box(x.id, x.text, tags);
      }).join("");
      return `<div class="card ckl-card" data-card>
        <div class="ckl-card-head"><span class="ckl-ico" aria-hidden="true">${s.icon}</span><div class="ckl-card-t"><h3>${esc(s.label)}</h3><div class="small muted">${esc(s.hint)}</div></div><span class="chip tone-muted" data-n></span></div>
        <div class="ld-check">${body || `<p class="small muted">No steps for ${esc(TEAM[team])} in this situation.</p>`}</div></div>`;
    }).join("");

    const shown = m.topics.filter(tp => topicOn(tp, team));
    const hidden = m.topics.length - shown.length;
    const topicCards = shown.map(tp => {
      const t = tp.t;
      const have = tp.rows.filter(r => r.value);
      const none = tp.rows.filter(r => !r.value);
      const fact = FACT[t.key];
      const rows = have.map(r => {
        const f = fact && r.j.q && r.j.q[fact[0]] ? `<span class="chip tone-info ckl-fact" title="${esc(fact[1])}">${esc(fact[1])}: ${esc(r.j.q[fact[0]])}</span>` : "";
        return `<div class="ck-row"><div><strong>${r.j.flag} ${esc(jname(r.j))}</strong></div><div>${esc(r.value.text)}<div class="ckl-cite">${f}${cite(r.value.cite)}${r.inherited ? ` <span class="inh">via ${esc(r.inherited)}</span>` : ""}</div></div></div>`;
      }).join("");
      const gaps = none.length ? `<div class="ckl-gap small muted">No specific rule recorded for ${none.map(r => `${r.j.flag} ${esc(jname(r.j))}`).join(", ")} in this dataset. Check the country profile.</div>` : "";
      const pickMsg = !m.js.length ? `<div class="ckl-gap small muted">Pick countries in step 2 to see what each one requires here.</div>` : "";
      const tasks = tasksOf(tp, team);
      return `<div class="card ck-group ckl-topic" data-card data-topic="${t.key}" style="overflow:hidden">
        <div class="ck-head"><div><div class="ctl">${esc(t.label)}</div>${t.control ? `<div class="small ink2">${esc(t.control)}</div>` : ""}</div>
          <div class="meta">${t.risk ? `<span class="chip tone-${riskTone(t.risk)}">${esc(t.risk)} risk</span>` : ""}${t.owner ? `<span class="chip tone-muted">${esc(t.owner)}</span>` : ""}${tasks.length ? `<span class="chip tone-muted" data-n></span>` : ""}</div></div>
        ${rows}${gaps}${pickMsg}
        ${tasks.length ? `<div class="ckl-tasks"><div class="ckl-k">${team === "legal" ? "What to keep" : "What to do"}</div><div class="ld-check">${tasks.map(x => box(x.id, x.text)).join("")}</div></div>` : ""}
      </div>`;
    }).join("");

    const keyTable = m.js.length ? `<div class="table-wrap"><table class="ckl-key"><thead><tr><th>Country</th><th>Law status</th><th>Breach clock</th><th>DSAR deadline</th><th>DPO / privacy officer</th><th>Maximum penalty</th></tr></thead><tbody>
      ${m.js.map(j => ({ j, q: j.q || {} })).map(({ j, q }) => `<tr><td style="white-space:nowrap"><a href="#/j/${j.id}">${j.flag} ${esc(jname(j))}</a><div style="margin-top:4px">${reviewChip(j.review)}</div></td><td>${statusChip(j.status)}</td><td>${esc(q.breach || "—")}</td><td>${esc(q.dsr || "—")}</td><td>${esc(q.dpo || "—")}</td><td>${esc(q.fine || "—")}</td></tr>`).join("")}
      </tbody></table></div>` : "";
    const soon = m.upcoming.slice(0, 6);
    const upcoming = m.js.length ? `<div class="card pad ckl-soon"><h3>Coming up for these countries</h3>${soon.length ? `<div class="timeline">${soon.map(e => `<div class="tl-item future"><div class="tl-date">${fmtDate(e.date)} · ${esc(A.EVENT_KINDS[e.kind] || e.kind)}</div><div class="tl-title">${e.j.flag} ${esc(e.title)}</div>${e.note ? `<div class="small ink2">${esc(e.note)}</div>` : ""}<div style="margin-top:4px">${cite({ src: e.src, pin: "" })}</div></div>`).join("")}</div>` : `<p class="small muted">No scheduled changes recorded for these countries.</p>`}
      <p class="small" style="margin:8px 0 0"><a href="#/changes">${m.upcoming.length > soon.length ? `See all ${m.upcoming.length} in the change feed →` : "Open the change feed →"}</a></p></div>` : "";

    const regs = ck.s.includes("incident") && m.js.length ? `<section class="section"><h2>Who you may need to notify</h2><div class="table-wrap"><table><thead><tr><th>Regulator</th><th>Country</th><th>Links</th></tr></thead><tbody>
      ${m.js.flatMap(j => j.regulators.map(g => `<tr><td><strong>${esc(g.name)}</strong>${g.powers ? `<div class="small muted">${esc(g.powers)}</div>` : ""}</td><td style="white-space:nowrap">${j.flag} ${esc(jname(j))}</td><td style="white-space:nowrap">${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">Website ↗</a>` : ""}${g.complaint && g.complaint !== g.url ? ` · <a href="${esc(g.complaint)}" target="_blank" rel="noopener">Contact ↗</a>` : ""}</td></tr>`)).join("")}
      </tbody></table></div></section>` : "";

    const rules = m.rules.length ? `<section class="section"><h2>Extra rules for your data and sector</h2><div class="grid c2">${m.rules.map(s => `<div class="card pad"><div class="small muted">${s.j.flag} ${esc(jname(s.j))}</div><h3>${esc(s.title)}</h3><p class="small ink2">${esc(s.text)}</p>${cite({ src: s.src, pin: s.pin })}</div>`).join("")}</div></section>` : "";

    out.innerHTML = `
      <div class="print-only"><h1>Privacy checklist</h1><p>${esc(scope)}</p><p>Generated ${fmtDate(TODAY)}. General information, not legal advice.</p></div>
      <div class="card pad ckl-sum">
        <div class="ckl-sum-top">
          <div><div class="eyebrow" style="margin-bottom:2px">Progress</div><div class="ckl-prog"><strong id="ckDoneN">0</strong> of <span id="ckAllN">0</span> tasks done</div></div>
          <div class="btn-row no-print"><button class="btn sm" data-act="csv">CSV</button><button class="btn sm" data-act="md">Markdown</button><button class="btn sm" data-act="print">Print</button><button class="btn sm" data-act="link">Copy link</button><button class="btn sm" data-act="clear">Clear ticks</button></div>
        </div>
        <div class="ckl-bar" role="progressbar" aria-label="Tasks done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="ckBar"></span></div>
        <div class="small muted ckl-scope">${esc(scope)}</div>
      </div>
      <div class="callout info" style="margin-top:14px">${U.icon.info}<div><strong>General information, not legal advice.</strong> Country requirements come from the cited official sources; most records are drafts pending legal review. The steps and tasks are common engineering and compliance practice. Check with a qualified lawyer before relying on them.</div></div>
      ${!m.js.length ? `<div class="callout warn" style="margin-top:10px">${U.icon.warn}<div><strong>No countries picked yet.</strong> Pick the countries involved in step 2 to add each country's requirement, deadline and citation.${sj.length ? ` <button class="btn sm" data-act="starter" style="margin-left:6px">Use my Compliance starter countries</button>` : ""}</div></div>` : ""}
      ${m.added.length ? `<p class="small muted" style="margin:10px 0 0">Also included: ${m.added.map(a => `${a.j.flag} ${esc(jname(a.j))} (${esc(a.why)})`).join("; ")}.</p>` : ""}

      ${m.js.length ? `<section class="section"><h2>When things are due</h2>${keyTable}<div style="margin-top:14px">${upcoming}</div></section>` : ""}

      <section class="section"><div class="section-head"><h2 style="margin:0">Steps</h2><span class="small muted">In order, grouped by when to do them</span></div>
        <div class="ckl-sitlist">${sitCards}</div></section>

      <section class="section"><div class="section-head"><h2 style="margin:0">Requirements and tasks by topic</h2><span class="small muted">${shown.length} topic${shown.length === 1 ? "" : "s"}${m.js.length ? ` · ${m.js.length} countr${m.js.length === 1 ? "y" : "ies"}` : ""}</span></div>
        ${hidden ? `<p class="small muted no-print" style="margin:-4px 0 10px">${hidden} more topic${hidden === 1 ? " is" : "s are"} hidden for ${esc(TEAM[team])}. <button class="btn sm" data-act="everyone">Show everyone's</button></p>` : ""}
        ${topicCards || `<div class="card empty">No topics for ${esc(TEAM[team])} here.</div>`}</section>

      ${rules}
      ${regs}
    `;
    count();
  }

  function count() {
    const out = $("#ckOut"); if (!out) return;
    const all = $$("input[data-id]", out);
    const n = all.filter(i => i.checked).length;
    const a = $("#ckAllN"), dn = $("#ckDoneN"), bar = $("#ckBar");
    if (a) a.textContent = all.length;
    if (dn) dn.textContent = n;
    const pct = all.length ? Math.round(n / all.length * 100) : 0;
    if (bar) { bar.style.width = pct + "%"; bar.parentElement.setAttribute("aria-valuenow", pct); }
    $$("[data-card]", out).forEach(c => {
      const ins = $$("input[data-id]", c), el = $("[data-n]", c);
      if (el) el.textContent = `${ins.filter(i => i.checked).length}/${ins.length}`;
    });
  }

  function scopeText(m) {
    return [
      m.sits.map(s => s.label).join(" + "),
      m.js.length ? m.js.map(j => jname(j)).join(", ") : "no countries picked",
      `team: ${TEAM[ck.t]}`,
      m.flags.length ? m.flags.map(f => f.label.split(" (")[0].toLowerCase()).join(", ") : ""
    ].filter(Boolean).join(" · ");
  }

  /* ───────── exports (follow the current choices and team) ───────── */
  function items() {
    const m = build(ck), team = ck.t, d = done();
    const rows = [];
    m.sits.forEach(s => stepsOf(s, team).forEach(x => rows.push({ type: "Step", area: s.label, when: x.when, item: x.text, owner: (x.team || []).map(t => TEAM[t]).join("; ") || "Everyone", done: !!d[x.id] })));
    m.topics.filter(tp => topicOn(tp, team)).forEach(tp => {
      tp.rows.filter(r => r.value).forEach(r => {
        const s = r.value.cite ? A.SOURCES[r.value.cite.src] : null;
        const f = FACT[tp.t.key];
        rows.push({ type: "Requirement", area: tp.t.label, country: jname(r.j), when: f && r.j.q ? r.j.q[f[0]] || "" : "", item: r.value.text, source: s ? `${s.title}${r.value.cite.pin ? " — " + r.value.cite.pin : ""}` : "", url: s ? s.url : "" });
      });
      tasksOf(tp, team).forEach(x => rows.push({ type: x.ev ? "Evidence" : "Task", area: tp.t.label, item: x.text, owner: tp.t.owner || "", done: !!d[x.id] }));
    });
    m.rules.forEach(r => { const s = A.SOURCES[r.src]; rows.push({ type: "Extra rule", area: r.title, country: jname(r.j), item: r.text, source: s ? `${s.title}${r.pin ? " — " + r.pin : ""}` : "", url: s ? s.url : "" }); });
    m.upcoming.forEach(e => rows.push({ type: "Upcoming date", area: A.EVENT_KINDS[e.kind] || e.kind, country: jname(e.j), when: e.date, item: e.title }));
    return { m, rows };
  }

  function toCSV() {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const { rows } = items();
    const head = ["Type", "Area", "Country", "When / deadline", "Item", "Owner", "Done", "Source", "URL"];
    return [head, ...rows.map(r => [r.type, r.area, r.country, r.when, r.item, r.owner, r.done === undefined ? "" : r.done ? "yes" : "no", r.source, r.url])].map(r => r.map(q).join(",")).join("\n");
  }

  function toMarkdown() {
    const { m, rows } = items();
    const L = [`# Privacy checklist`, ``, `${scopeText(m)}`, ``, `Generated ${TODAY} from Privacy Law Atlas. General information, not legal advice.`, ``];
    m.sits.forEach(s => {
      L.push(`## ${s.label}`, "");
      let last = "";
      rows.filter(r => r.type === "Step" && r.area === s.label).forEach(r => {
        if (r.when !== last) { if (last) L.push(""); L.push(`**${r.when}**`, ""); last = r.when; }
        L.push(`- [${r.done ? "x" : " "}] ${r.item}`);
      });
      L.push("");
    });
    const topics = uniq(rows.filter(r => ["Requirement", "Task", "Evidence"].includes(r.type)).map(r => r.area));
    if (topics.length) L.push(`## Requirements and tasks by topic`, "");
    topics.forEach(t => {
      L.push(`### ${t}`, "");
      rows.filter(r => r.area === t && r.type === "Requirement").forEach(r => L.push(`- ${r.country}${r.when ? ` (${r.when})` : ""}: ${r.item}${r.source ? ` — ${r.source}` : ""}`));
      rows.filter(r => r.area === t && (r.type === "Task" || r.type === "Evidence")).forEach(r => L.push(`- [${r.done ? "x" : " "}] ${r.item}`));
      L.push("");
    });
    const extra = rows.filter(r => r.type === "Extra rule");
    if (extra.length) { L.push(`## Extra rules`, ""); extra.forEach(r => L.push(`- ${r.country} · ${r.area}: ${r.item}${r.source ? ` — ${r.source}` : ""}`)); L.push(""); }
    const up = rows.filter(r => r.type === "Upcoming date");
    if (up.length) { L.push(`## Coming up`, ""); up.forEach(r => L.push(`- ${r.when} · ${r.country} · ${r.area}: ${r.item}`)); L.push(""); }
    return L.join("\n");
  }
})();
