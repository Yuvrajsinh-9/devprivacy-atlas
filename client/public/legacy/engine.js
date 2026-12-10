/*
 * Applicability + checklist engine.
 *
 * Never hard-codes "GDPR applies to Europe". Each jurisdiction carries encoded
 * applicability rules (establishment, extraterritorial reach, US-state thresholds);
 * the engine evaluates them against the user's explicit selections and returns a
 * decision trail where every condition links to a stored source.
 */
(function () {
  const A = window.ATLAS;
  A.byId = Object.fromEntries(A.J.map(j => [j.id, j]));
  // Merge the verification log into each record's review metadata.
  Object.entries(A.VERIFY || {}).forEach(([id, items]) => {
    const j = A.byId[id]; if (!j) return;
    // Latest check date: rows re-checked after the main pass carry their own `checked` date.
    j.review.sourceChecked = items.reduce((d, v) => (v.checked && v.checked > d ? v.checked : d), A.VERIFY_DATE);
    j.review.checks = items;
  });

  /** Topic lookup with parent inheritance (e.g. Germany inherits EU GDPR topics). */
  A.topic = function (j, key) {
    if (j.topics && Object.prototype.hasOwnProperty.call(j.topics, key)) return { value: j.topics[key], inherited: false };
    if (j.parent && j.app.kind === "eu-member") {
      const p = A.byId[j.parent];
      if (p && Object.prototype.hasOwnProperty.call(p.topics, key)) return { value: p.topics[key], inherited: p.id };
    }
    return { value: undefined, inherited: false };
  };

  const sensitiveSelected = (i) => i.data.some(d => A.SENSITIVE.includes(d));

  const US_THRESHOLDS = {
    ca(i) {
      const r = [
        { ok: !!i.us.revenueOver, text: "Annual gross revenue above US$26.625m (CPI-adjusted)" },
        { ok: i.us.volume >= 100000, text: "Buys, sells or shares data of 100,000+ California consumers/households" },
        { ok: i.us.sale === "over50", text: "50%+ of revenue from selling/sharing personal information" }
      ];
      return { met: r.some(x => x.ok), reasons: r, mode: "any" };
    },
    co(i) {
      const r = [
        { ok: i.us.volume >= 100000, text: "Processes data of 100,000+ Colorado consumers per year" },
        { ok: i.us.volume >= 25000 && i.us.sale !== "none", text: "25,000+ consumers AND revenue/discounts from selling data" }
      ];
      return { met: r.some(x => x.ok), reasons: r, mode: "any" };
    },
    va(i) {
      const r = [
        { ok: i.us.volume >= 100000, text: "Processes data of 100,000+ Virginia consumers per year" },
        { ok: i.us.volume >= 25000 && i.us.sale === "over50", text: "25,000+ consumers AND over 50% of revenue from selling data" }
      ];
      return { met: r.some(x => x.ok), reasons: r, mode: "any" };
    },
    ct(i) {
      const r = [
        { ok: i.us.volume >= 35000, text: "Processes data of 35,000+ Connecticut consumers (from July 2026)" },
        { ok: sensitiveSelected(i), text: "Controls or processes any sensitive data (from July 2026)" },
        { ok: i.us.sale !== "none", text: "Offers personal data for sale (from July 2026)" }
      ];
      return { met: r.some(x => x.ok), reasons: r, mode: "any" };
    },
    tx(i) {
      const r = [{ ok: !i.us.smallBusiness, text: "Not a small business under US SBA size standards (no volume threshold)" }];
      if (i.us.smallBusiness && sensitiveSelected(i) && i.us.sale !== "none")
        return { met: "partial", reasons: r.concat([{ ok: true, text: "Small business selling sensitive data — consent duty still applies" }]), mode: "any" };
      return { met: r[0].ok, reasons: r, mode: "any" };
    }
  };

  function evalOne(j, i, implied) {
    const est = i.established.includes(j.id) || (j.id === "EU" && i.established.includes("DE"));
    const mkt = i.markets.includes(j.id) || (j.id === "EU" && i.markets.includes("DE"));
    const trail = [];
    let status = "not-selected";

    if (j.app.kind === "us-federal") {
      trail.push({ ok: true, text: "A US state or the US was selected — the federal layer applies alongside state law.", cite: j.app.estab.cite });
      trail.push({ ok: true, text: "FTC Act §5 (unfair or deceptive practices) applies to most businesses.", cite: { src: "us-ftc", pin: "15 U.S.C. §45" } });
      if (i.data.includes("children") || i.business === "edtech") trail.push({ ok: true, text: "Children's data selected → COPPA may apply (under-13s).", cite: { src: "us-coppa", pin: "16 CFR 312" } });
      if (i.business === "healthcare" || i.data.includes("health")) trail.push({ ok: null, text: "Health data → check whether you are a HIPAA covered entity/business associate; otherwise the FTC Health Breach Notification Rule may apply.", cite: { src: "us-hipaa", pin: "" } });
      if (i.business === "finance" || i.data.includes("financial")) trail.push({ ok: null, text: "Financial services → check GLBA coverage.", cite: { src: "us-glba", pin: "" } });
      if (i.transfers) trail.push({ ok: null, text: "International transfers → screen against the DOJ Data Security Program (countries of concern, bulk sensitive data).", cite: { src: "us-doj-dsp", pin: "28 CFR 202" } });
      return { j, status: "applies", trail, est, mkt, implied };
    }

    const where = (list) => (j.id === "EU" && !list.includes("EU") && list.includes("DE")) ? "Germany (an EU member state)" : j.name;
    if (est) trail.push({ ok: true, text: `You selected an establishment in ${where(i.established)}.`, cite: j.app.estab.cite, detail: j.app.estab.text });
    if (mkt) trail.push({ ok: true, text: `You offer goods or services to people in ${where(i.markets)}.`, cite: j.app.reachText.cite, detail: j.app.reachText.text });
    if (implied && !est && !mkt) trail.push({ ok: true, text: implied, cite: null });

    if (j.app.kind === "us-state") {
      if (!est && !mkt) return { j, status: "not-selected", trail, est, mkt };
      const th = US_THRESHOLDS[j.app.threshold](i);
      th.reasons.forEach(r => trail.push({ ok: r.ok, text: r.text, cite: j.app.reachText.cite, threshold: true }));
      if (i.data.includes("employee") && j.id !== "US-CA") trail.push({ ok: null, text: "Employee and B2B data are excluded from this law (California is the exception).", cite: j.topics.scope && j.topics.scope.cite });
      status = th.met === "partial" ? "partial" : th.met ? "applies" : "below";
      return { j, status, trail, est, mkt };
    }

    if (est) status = "applies";
    else if (mkt) status = j.app.reach === "yes" ? "applies" : j.app.reach === "likely" ? "likely" : "check";
    else if (implied) status = "applies";

    if (mkt && i.monitors && ["EU", "UK", "DE", "CN"].includes(j.id)) {
      trail.push({ ok: true, text: "You monitor behaviour (analytics, ad profiling) — an independent extraterritorial trigger.", cite: j.app.reachText.cite });
    }
    if (i.role === "processor") {
      trail.push({ ok: null, text: "As a processor (SaaS vendor or IT service provider), most controller duties sit with your customers — but security, breach-to-controller notice, sub-processor and transfer rules still apply to you.", cite: A.topic(j, "vendors").value ? A.topic(j, "vendors").value.cite : null });
    }
    if (j.app.kind === "eu-member") trail.push({ ok: true, text: "EU member state: EU GDPR applies directly; national rules below add to it.", cite: { src: "eu-gdpr", pin: "Art. 3" } });
    return { j, status, trail, est, mkt };
  }

  /** Main evaluation. */
  A.evaluate = function (input) {
    const i = Object.assign({ established: [], markets: [], data: [], business: "other", role: "controller", monitors: false, transfers: false,
      us: { volume: 0, revenueOver: false, sale: "none", smallBusiness: false } }, input);
    const selected = new Set([...i.established, ...i.markets]);
    const implied = {};
    if (selected.has("DE")) implied["EU"] = "Germany is an EU member state — EU GDPR applies.";
    if ([...selected].some(id => id.startsWith("US"))) implied["US"] = "Federal layer";
    const ids = A.J.map(j => j.id).filter(id => selected.has(id) || implied[id]);

    const results = ids.map(id => evalOne(A.byId[id], i, implied[id] || null));
    const order = { applies: 0, partial: 1, likely: 2, check: 3, below: 4 };
    results.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
    const live = results.filter(r => ["applies", "likely", "check", "partial"].includes(r.status));

    // Checklist: topic controls × applicable jurisdictions
    const checklist = A.TOPICS.filter(t => t.control && (!t.when || t.when(i))).map(t => {
      const rows = live.map(r => {
        if (t.onlyIfNotEstablished && r.est) return null;
        const { value, inherited } = A.topic(r.j, t.key);
        if (!value) return null;
        return { j: r.j, text: value.text, cite: value.cite, inherited };
      }).filter(Boolean);
      return { topic: t, rows };
    }).filter(c => c.rows.length);

    // Sector & data-category rules
    const sector = [];
    live.forEach(r => {
      const own = r.j.sector || [];
      own.forEach(s => {
        const hitSector = s.when.sector && s.when.sector.includes(i.business);
        const hitData = s.when.data && s.when.data.some(d => i.data.includes(d));
        if (hitSector || hitData) sector.push(Object.assign({ j: r.j }, s));
      });
    });

    const regulators = live.flatMap(r => r.j.regulators.map(g => Object.assign({ j: r.j }, g)));

    return { input: i, results, live, checklist, sector, regulators, generatedAt: new Date().toISOString() };
  };

  /** Flatten a result to CSV rows for export. */
  A.toCSV = function (res) {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["Control", "Owner", "Risk", "Jurisdiction", "Requirement", "Source", "Pinpoint", "Tier", "URL"].map(esc).join(",")];
    res.checklist.forEach(c => c.rows.forEach(r => {
      const s = r.cite ? A.SOURCES[r.cite.src] : null;
      lines.push([c.topic.control, c.topic.owner, c.topic.risk, r.j.name, r.text, s ? s.title : "", r.cite ? r.cite.pin : "", s ? "T" + s.tier : "", s ? s.url : ""].map(esc).join(","));
    }));
    return lines.join("\n");
  };

  /** Whole-dataset export (download button on the Method page). */
  A.dataset = function () {
    return { schema: "devprivacy-atlas/v1", generatedAt: new Date().toISOString(), tiers: A.TIERS, sources: A.SOURCES, topics: A.TOPICS.map(({ when, ...t }) => t), jurisdictions: A.J };
  };
})();
