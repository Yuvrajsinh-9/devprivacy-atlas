#!/usr/bin/env node
/**
 * Builds the structured knowledge base the API serves.
 *
 *   knowledge-base/draft/*.js  (the draft knowledge base, edited by people)
 *     → server/data/atlas.json    full dataset used by the site's existing pages
 *     → server/data/library.json  Library entries: laws, regulators, privacy and compliance references
 *     → docs/content-flags.md     everything that is ambiguous or lacks a verifiable source
 *
 * Nothing is invented here. Every field comes from the draft records; where a field is
 * missing or doubtful the entry gets a flag instead of a guessed value.
 *
 * Usage: npm run kb:build   (run it after editing any file in knowledge-base/draft)
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DRAFT = join(root, "knowledge-base", "draft");
const OUT = join(root, "server", "data");
const FILES = ["sources", "jurisdictions-a", "jurisdictions-b", "jurisdictions-c", "jurisdictions-d", "verification", "taxonomy"];
const BUILT = "2026-12-11"; // date of the draft dataset (records drafted 4 Dec 2026; flagged items re-checked 10 Dec 2026; ten countries added 11 Dec 2026)

/* ── 1. Load the draft files exactly as the browser did ───────────────────── */
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of FILES) {
  const code = readFileSync(join(DRAFT, f + ".js"), "utf8")
    .replace(/^window\.ATLAS = window\.ATLAS \|\| \{\};/m, "window.ATLAS = window.ATLAS || {}; var ATLAS = window.ATLAS;");
  vm.runInContext(code, ctx, { filename: f + ".js" });
}
const A = JSON.parse(JSON.stringify(ctx.window.ATLAS)); // drops the T/L/E builder functions
const byId = Object.fromEntries(A.J.map(j => [j.id, j]));
const TOPIC = Object.fromEntries(A.TOPICS.map(t => [t.key, t]));
const label = (list, id) => (list.find(x => x.id === id) || {}).label || id;
const year = d => (d ? Number(String(d).slice(0, 4)) : null);
/** "2026-12-10" → "10 Dec 2026" (source-check dates in flag messages). */
const fmtDay = d => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const slug = l => (l.short || l.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const KIND = { statute: "Act / statute", regulation: "Regulation / rules", directive: "Directive", amendment: "Amendment", proposal: "Bill / proposal" };
const jref = j => ({ id: j.id, name: j.parent && j.id.startsWith("US-") ? `${j.name}, US` : j.name, flag: j.flag, region: j.region });

/** Same inheritance rule the site uses: an EU member inherits topics it doesn't override. */
function topicOf(j, key) {
  if (j.topics && Object.prototype.hasOwnProperty.call(j.topics, key)) return { value: j.topics[key], inherited: null };
  if (j.parent && j.app.kind === "eu-member") {
    const p = byId[j.parent];
    if (p && Object.prototype.hasOwnProperty.call(p.topics, key)) return { value: p.topics[key], inherited: p.id };
  }
  return { value: undefined, inherited: null };
}

/** A citation {src, pin} expanded with the source registry entry. */
function citation(src, pin) {
  if (!src) return null;
  const s = A.SOURCES[src];
  if (!s) return { sourceId: src, pin: pin || "", missing: true };
  return { sourceId: s.id, pin: pin || "", title: s.title, publisher: s.publisher, url: s.url, tier: s.tier, tierLabel: A.TIERS[s.tier].label };
}

/** The law (act) a citation points to, found by source id within the jurisdiction (then its parent). */
function actFor(j, src) {
  for (const x of [j, j.parent && byId[j.parent]].filter(Boolean)) {
    const l = x.laws.find(l => l.src === src);
    if (l) return { name: l.title, shortName: l.short, yearEnacted: year(l.enacted), jurisdiction: x.id };
  }
  return null;
}

/* ── 2. Flags: collected per entry and in one report ──────────────────────── */
const report = [];
function flag(entry, code, severity, message) {
  const f = { code, severity, message };
  entry.flags.push(f);
  report.push({ entryId: entry.id, entryName: entry.name, jurisdiction: entry.jurisdiction ? entry.jurisdiction.name : "Several", category: entry.category, ...f });
}
const FLAG_TEXT = {
  "no-enacted-date": "No enactment date in the draft knowledge base, so the year can't be shown.",
  "not-in-force": "Not binding law (a bill or proposal, lapsed, or adopted but not yet applicable). Don't treat its obligations as current.",
  "guidance-citation": "Cited to an official guidance or overview page (Tier 2), not to the legal text itself. Check the provision against the primary law.",
  "no-summary": "The draft knowledge base has no description for this instrument.",
  "no-obligations": "No obligations are mapped to this instrument in the draft knowledge base.",
  "uncited-statement": "A statement in this entry has no citation.",
  "none-identified": "Some jurisdictions are recorded as having no such requirement. That is a negative finding with no source behind it.",
  "missing-source": "Cites a source id that isn't in the source registry."
};
/* Points a compliance reviewer should settle. They are observations, not corrections: the data is left as drafted.
   Settled on 10 Dec 2026 (see the law notes): UK GDPR keeps its 2016 adoption date with the 2021 UK start explained;
   HIPAA and COPPA are rules entries dated by their rules, with the statute named in the note. */
const REVIEWER_NOTES = {};

/* ── 3. Law entries (Laws category) ───────────────────────────────────────── */
function lawModel(j, l) {
  // Mirrors the law-file page: which requirements belong to this law.
  const primary = j.laws[0] === l;
  const lawSrcs = new Set(j.laws.map(x => x.src));
  const owner = j.laws.filter(x => x.src === l.src)[0] === l;
  const topics = A.TOPICS.map(t => {
    const { value, inherited } = topicOf(j, t.key);
    if (!value || inherited) return null;
    const own = owner && value.cite && value.cite.src === l.src;
    if (!own && !(primary && (!value.cite || !lawSrcs.has(value.cite.src)))) return null;
    return { key: t.key, label: t.label, group: t.group, value };
  }).filter(Boolean);
  const sector = owner ? (j.sector || []).filter(s => s.src === l.src) : [];
  return { primary, topics, sector };
}

const entries = [];
const seenLaw = new Map(); // src|title → entry (the same act listed under two jurisdictions)
for (const j of A.J) {
  for (const l of j.laws) {
    const key = `${l.src}|${l.number}`;
    if (seenLaw.has(key)) { seenLaw.get(key).alsoAppliesIn.push(jref(j)); continue; }
    const m = lawModel(j, l);
    const e = {
      id: `law-${j.id.toLowerCase()}-${slug(l)}`,
      category: "laws",
      type: l.kind,
      typeLabel: KIND[l.kind] || l.kind,
      name: l.title,
      shortName: l.short,
      number: l.number,
      jurisdiction: jref(j),
      alsoAppliesIn: [],
      yearEnacted: year(l.enacted),
      dates: { enacted: l.enacted || null, effective: l.effective || null },
      status: { code: l.status, label: (A.STATUS[l.status] || { label: l.status }).label, tone: (A.STATUS[l.status] || { tone: "muted" }).tone },
      summary: m.primary ? j.headline : (l.note || null),
      note: m.primary ? (l.note || null) : null,
      keyObligations: [
        ...m.topics.filter(t => t.key !== "penalties").map(t => ({ topic: t.key, label: t.label, group: t.group, text: t.value.text, citation: citation(t.value.cite && t.value.cite.src, t.value.cite && t.value.cite.pin) })),
        ...m.sector.map(s => ({ topic: "sector", label: s.title, group: "Sector rule", text: s.text, citation: citation(s.src, s.pin) }))
      ],
      penalties: (m.topics.find(t => t.key === "penalties") || null) && (() => { const p = m.topics.find(t => t.key === "penalties").value; return { text: p.text, citation: citation(p.cite && p.cite.src, p.cite && p.cite.pin) }; })(),
      citation: citation(l.src, l.number),
      review: j.review,
      links: { lawFile: `#/law/${encodeURIComponent(j.id)}/${slug(l)}`, jurisdiction: `#/j/${j.id}` },
      flags: []
    };
    if (!e.summary && m.topics.length) e.summary = `${e.typeLabel} covering: ${m.topics.map(t => t.label.toLowerCase()).join(", ")}.`;
    seenLaw.set(key, e);
    entries.push(e);
  }
}
for (const e of entries) {
  // A bill (proposed, or lapsed before passing) has no enactment date by definition; that isn't missing data.
  if (!e.dates.enacted && !["proposed", "lapsed"].includes(e.status.code)) flag(e, "no-enacted-date", "warn", FLAG_TEXT["no-enacted-date"]);
  if (["proposed", "lapsed", "adopted"].includes(e.status.code)) flag(e, "not-in-force", "info", FLAG_TEXT["not-in-force"]);
  if (e.citation && e.citation.missing) flag(e, "missing-source", "danger", FLAG_TEXT["missing-source"]);
  else if (e.citation && e.citation.tier !== 1) flag(e, "guidance-citation", "info", FLAG_TEXT["guidance-citation"]);
  if (!e.summary) flag(e, "no-summary", "warn", FLAG_TEXT["no-summary"]);
  if (!e.keyObligations.length && e.status.code !== "lapsed") flag(e, "no-obligations", "info", FLAG_TEXT["no-obligations"]);
  if (e.keyObligations.some(o => !o.citation)) flag(e, "uncited-statement", "warn", FLAG_TEXT["uncited-statement"]);
  if (REVIEWER_NOTES[e.id]) flag(e, ...REVIEWER_NOTES[e.id]);
}

/* ── 4. Regulator entries ─────────────────────────────────────────────────── */
/** Do two names refer to the same body? Ignores "(Japan)"-style qualifiers and matches acronyms like "BfDI". */
function sameBody(a, b) {
  const strip = x => x.replace(/\([^)]*\)/g, "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
  const acronyms = x => [...x.matchAll(/\(([^)]+)\)/g)].map(m => m[1].toLowerCase());
  const A1 = strip(a), B1 = strip(b);
  if (A1 && B1 && (A1 === B1 || A1.includes(B1) || B1.includes(A1))) return true;
  return acronyms(b).includes(a.toLowerCase()) || acronyms(a).includes(b.toLowerCase()) || acronyms(a).some(x => acronyms(b).includes(x));
}

/** Regulator website. If the URL is a registered source published by another body, say so instead of calling it the regulator's own site. */
function regulatorSite(r) {
  const src = Object.values(A.SOURCES).find(x => x.url === r.url);
  const other = src && src.publisher && !sameBody(src.publisher, r.name) ? src.publisher : null;
  return other
    ? { sourceId: null, pin: "", title: `Page published by ${other} (listed for ${r.name})`, publisher: other, url: r.url, tier: null, tierLabel: "Website · not the regulator's own", hostedBy: other }
    : { sourceId: null, pin: "", title: `${r.name} — official website`, publisher: r.name, url: r.url, tier: null, tierLabel: "Official website" };
}

for (const j of A.J) {
  j.regulators.forEach((r, i) => {
    const obligations = [];
    for (const key of ["breach", "registration", "dpo", "representative"]) {
      const { value, inherited } = topicOf(j, key);
      if (!value) continue;
      obligations.push({ topic: key, label: TOPIC[key].label, group: TOPIC[key].group, text: value.text, inheritedFrom: inherited, citation: citation(value.cite && value.cite.src, value.cite && value.cite.pin) });
    }
    const e = {
      id: `reg-${j.id.toLowerCase()}-${i + 1}`,
      category: "regulators",
      type: "regulator",
      typeLabel: "Regulator / authority",
      name: r.name,
      shortName: null,
      jurisdiction: jref(j),
      yearEnacted: null,
      summary: r.powers,
      incidentClock: j.q.breach,
      keyObligations: obligations,
      contact: { website: r.url, complaints: r.complaint && r.complaint !== r.url ? r.complaint : null },
      citation: regulatorSite(r),
      lawsInJurisdiction: j.laws.filter(l => !["lapsed"].includes(l.status)).map(l => ({ shortName: l.short, name: l.title, link: `#/law/${encodeURIComponent(j.id)}/${slug(l)}` })),
      review: j.review,
      links: { jurisdiction: `#/j/${j.id}` },
      flags: []
    };
    if (obligations.some(o => !o.citation)) flag(e, "uncited-statement", "warn", FLAG_TEXT["uncited-statement"]);
    if (e.citation.hostedBy) {
      // `noOwnSite` = the date a source check found no website of the regulator's own: a checked fact, not an open question.
      if (r.noOwnSite) flag(e, "website-not-own", "info", `No website of its own found (checked ${fmtDay(r.noOwnSite)}). The link goes to a page about it published by ${e.citation.hostedBy}.`);
      else flag(e, "website-not-own", "warn", `The website listed for this regulator is a page published by ${e.citation.hostedBy}, not the regulator's own site. Confirm whether the regulator has an official website.`);
    }
    entries.push(e);
  });
}

/* ── 5. Topic references (Data Privacy and Compliance categories) ─────────── */
const PRIVACY_TOPICS = ["lawfulBasis", "notice", "rightsNote", "transfers", "retention", "children", "sensitive", "tracking"];
const COMPLIANCE_TOPICS = ["scope", "breach", "security", "vendors", "dpia", "dpo", "registration", "representative", "penalties"];
for (const key of [...PRIVACY_TOPICS, ...COMPLIANCE_TOPICS]) {
  const t = TOPIC[key];
  const rows = [];
  for (const j of A.J) {
    const { value, inherited } = topicOf(j, key);
    if (value === undefined) continue; // not mapped for this jurisdiction
    rows.push({
      jurisdiction: jref(j),
      text: value ? value.text : null,
      noneIdentified: value === null,
      inheritedFrom: inherited,
      act: value && value.cite ? actFor(j, value.cite.src) : null,
      citation: value ? citation(value.cite && value.cite.src, value.cite && value.cite.pin) : null,
      rights: key === "rightsNote" ? (j.rights || []).map(r => ({ id: r, label: A.RIGHTS[r] || r })) : undefined
    });
  }
  const cited = rows.filter(r => r.citation).length, none = rows.filter(r => r.noneIdentified).length;
  const e = {
    id: `ref-${key.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}`,
    category: PRIVACY_TOPICS.includes(key) ? "data-privacy" : "compliance",
    type: "reference",
    typeLabel: PRIVACY_TOPICS.includes(key) ? "Privacy reference" : "Compliance reference",
    name: t.label,
    shortName: null,
    group: t.group,
    jurisdiction: null,
    yearEnacted: null,
    summary: `How the ${rows.length} jurisdictions in the knowledge base handle ${t.label.toLowerCase()}: ${cited} with a cited rule${none ? `, ${none} with no such requirement identified` : ""}.`,
    guidance: t.control ? { control: t.control, evidence: t.evidence, owner: t.owner, risk: t.risk, note: "General practice guidance, not a legal requirement." } : null,
    keyObligations: rows,
    citation: null,
    links: {},
    flags: []
  };
  if (rows.some(r => r.text && !r.citation)) flag(e, "uncited-statement", "warn", `${FLAG_TEXT["uncited-statement"]} (${rows.filter(r => r.text && !r.citation).map(r => r.jurisdiction.name).join(", ")})`);
  if (none) flag(e, "none-identified", "info", `${FLAG_TEXT["none-identified"]} (${rows.filter(r => r.noneIdentified).map(r => r.jurisdiction.name).join(", ")})`);
  entries.push(e);
}

/* ── 6. Sector rules (Compliance category) ────────────────────────────────── */
for (const j of A.J) {
  (j.sector || []).forEach((s, i) => {
    const act = actFor(j, s.src);
    const when = [...(s.when.sector || []).map(id => label(A.BUSINESS, id)), ...(s.when.data || []).map(id => label(A.DATA, id))];
    const e = {
      id: `rule-${j.id.toLowerCase()}-${i + 1}`,
      category: "compliance",
      type: "sector-rule",
      typeLabel: "Sector rule",
      name: s.title,
      shortName: null,
      jurisdiction: jref(j),
      act,
      yearEnacted: act ? act.yearEnacted : null,
      summary: s.text,
      appliesWhen: when,
      keyObligations: [{ topic: "sector", label: s.title, text: s.text, citation: citation(s.src, s.pin) }],
      citation: citation(s.src, s.pin),
      review: j.review,
      links: { jurisdiction: `#/j/${j.id}` },
      flags: []
    };
    if (e.citation && e.citation.tier !== 1) flag(e, "guidance-citation", "info", FLAG_TEXT["guidance-citation"]);
    if (!act) flag(e, "no-act-link", "info", "The citation doesn't match an act in the knowledge base, so no act name or year is shown.");
    entries.push(e);
  });
}

/* ── 7. Verification results: open questions and weak evidence ────────────── */
for (const [jid, items] of Object.entries(A.VERIFY)) {
  for (const v of items) {
    const problem = v.verdict === "unresolved" ? "unresolved" : !v.official ? "non-official" : null;
    if (!problem) continue;
    const j = byId[jid];
    // The jurisdiction's main law, plus the regulator the row names (or, for older rows, any regulator if the claim is about one).
    const aboutRegulator = e => (v.regulator ? e.name === v.regulator : /board|authority|office|commission/i.test(v.claim));
    const targets = entries.filter(e => e.jurisdiction && e.jurisdiction.id === jid &&
      ((e.category === "laws" && e.id === `law-${jid.toLowerCase()}-${slug(j.laws[0])}`) || (e.category === "regulators" && aboutRegulator(e))));
    const msg = problem === "unresolved"
      ? `Open question from the ${fmtDay(v.checked || A.VERIFY_DATE)} source check: ${v.claim}. ${v.fact}`
      : `Supported only by a non-official source in the source check: ${v.claim}. Needs a Tier 1 or 2 source.`;
    for (const e of targets) flag(e, problem === "unresolved" ? "unresolved-fact" : "non-official-evidence", "warn", msg);
    if (!targets.length) report.push({ entryId: null, entryName: v.claim, jurisdiction: j.name, category: "-", code: problem === "unresolved" ? "unresolved-fact" : "non-official-evidence", severity: "warn", message: msg });
  }
}

/* ── 8. Write the outputs ─────────────────────────────────────────────────── */
for (const e of entries) {
  const parts = [e.name, e.shortName, e.number, e.typeLabel, e.summary, e.jurisdiction && e.jurisdiction.name, e.group,
    ...(e.alsoAppliesIn || []).map(x => x.name), ...(e.keyObligations || []).flatMap(o => [o.label, o.text, o.jurisdiction && o.jurisdiction.name, o.act && o.act.shortName])];
  e.searchText = parts.filter(Boolean).join(" ").toLowerCase();
}
const CATEGORIES = [
  { id: "laws", label: "Laws", description: "Acts, regulations, directives, amendments and bills, with the obligations each one puts on companies." },
  { id: "regulators", label: "Regulators", description: "Data protection authorities: what they enforce, incident-reporting clocks, and where complaints go." },
  { id: "data-privacy", label: "Data Privacy", description: "Privacy rules compared across jurisdictions: lawful basis, notices, user rights, transfers, retention, children, sensitive data and tracking." },
  { id: "compliance", label: "Compliance", description: "Programme duties compared across jurisdictions (breach reporting, security, vendors, DPIAs, DPOs, registration, penalties), plus sector-specific rules." }
].map(c => ({ ...c, count: entries.filter(e => e.category === c.id).length }));

const globalFlags = [
  { code: "draft-records", severity: "warn", message: `All ${A.J.length} jurisdiction records are AI-assisted drafts (review status "draft"). None has been signed off by a legal reviewer.` },
  { code: "no-evidence-snapshots", severity: "info", message: `None of the ${Object.keys(A.SOURCES).length} sources has a retrieval date or file hash yet, so there is no saved copy of what each source said when it was cited.` }
];
const meta = { builtAt: BUILT, generatedAt: new Date().toISOString(), jurisdictions: A.J.length, sources: Object.keys(A.SOURCES).length, entries: entries.length };

mkdirSync(OUT, { recursive: true });
const { T, L, E, ...dataset } = A; // builder helpers are code, not data
writeFileSync(join(OUT, "atlas.json"), JSON.stringify({ meta, ...dataset }));
writeFileSync(join(OUT, "library.json"), JSON.stringify({ meta, categories: CATEGORIES, entries, flags: report, globalFlags }));

const sev = { danger: 0, warn: 1, info: 2 };
const md = [
  "# Content flags: draft knowledge base",
  "",
  `Generated by \`npm run kb:build\` from \`knowledge-base/draft\` (dataset of ${BUILT}). These items are ambiguous or lack a verifiable source. They are shown as flags on the Library pages and returned by \`GET /api/v1/flags\`. Nothing was guessed or filled in.`,
  "",
  "## Whole dataset",
  "",
  ...globalFlags.map(f => `- **${f.code}**: ${f.message}`),
  "",
  `## By entry (${report.length})`,
  "",
  "| Severity | Flag | Entry | Jurisdiction | Detail |",
  "|---|---|---|---|---|",
  ...report.slice().sort((a, b) => sev[a.severity] - sev[b.severity] || a.code.localeCompare(b.code) || String(a.jurisdiction).localeCompare(String(b.jurisdiction)))
    .map(f => `| ${f.severity} | ${f.code} | ${f.entryName.replace(/\|/g, "/")} | ${f.jurisdiction} | ${f.message.replace(/\|/g, "/")} |`),
  ""
].join("\n");
mkdirSync(join(root, "docs"), { recursive: true });
writeFileSync(join(root, "docs", "content-flags.md"), md);

const count = (arr, k) => arr.reduce((m, x) => ((m[x[k]] = (m[x[k]] || 0) + 1), m), {});
console.log(`Knowledge base built: ${entries.length} entries`, count(entries, "category"));
console.log(`Flags: ${report.length}`, count(report, "code"));
