/**
 * Content checks on the built knowledge base (server/data/library.json).
 * They pin the fixes for the warnings visitors saw on the site: each one is either
 * resolved in the records or still shown as an open question, never silently dropped.
 * Run `npm run kb:build` first if you edited knowledge-base/draft.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const lib = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "data", "library.json"), "utf8"));
const entry = id => {
  const e = lib.entries.find(x => x.id === id);
  assert.ok(e, `entry ${id} exists`);
  return e;
};
const codes = id => entry(id).flags.map(f => f.code);
const laws = lib.entries.filter(e => e.category === "laws");

test("a bill or proposal isn't flagged for lacking an enactment date (it hasn't been enacted)", () => {
  const bills = laws.filter(e => ["proposed", "lapsed"].includes(e.status.code));
  assert.ok(bills.length >= 3, "the Digital Omnibus, Bill C-27 and Bill C-36 are bills");
  for (const e of bills) assert.ok(!codes(e.id).includes("no-enacted-date"), e.id);
});

test("every law in the Library has a description", () => {
  assert.deepEqual(laws.filter(e => !e.summary).map(e => e.id), []);
});

test("UK GDPR: the date question is settled and both dates are explained", () => {
  const e = entry("law-uk-uk-gdpr");
  assert.ok(!codes(e.id).includes("date-ambiguity"));
  assert.equal(e.dates.enacted, "2016-04-27");
  assert.equal(e.dates.effective, "2021-01-01");
  assert.match(e.note, /27 April 2016/);
  assert.match(e.note, /European Union \(Withdrawal\) Act 2018/);
});

test("HIPAA: a rules entry carries the date the first rule was issued, and names the 1996 statute", () => {
  const e = entry("law-us-hipaa");
  assert.ok(!codes(e.id).includes("date-ambiguity"));
  assert.equal(e.type, "regulation");
  assert.equal(e.dates.enacted, "2000-12-28");
  assert.match(e.summary, /21 August 1996/);
  assert.match(e.summary, /Security Rule/);
  assert.match(e.summary, /Breach Notification Rule/);
});

test("COPPA: one entry for the FTC Rule, with the 1998 Act named as its basis", () => {
  const e = entry("law-us-coppa");
  assert.ok(!codes(e.id).includes("scope-ambiguity"));
  assert.equal(e.type, "regulation");
  assert.equal(e.name, "Children's Online Privacy Protection Rule");
  assert.equal(e.dates.enacted, "1999-11-03");
  assert.match(e.summary, /21 October 1998/);
  assert.ok(e.keyObligations.length > 0 && e.keyObligations.every(o => /^16 CFR/.test(o.citation.pin)), "obligations are cited to the Rule");
});

test("Australia: the Children's Online Privacy Code is shown as registered, with its 2027 start, not as an open question", () => {
  assert.ok(!codes("law-au-privacy-act").includes("unresolved-fact"));
  const row = entry("ref-children").keyObligations.find(r => r.jurisdiction.id === "AU");
  assert.match(row.text, /registered the Children's Online Privacy Code on 10 Dec 2026/);
  assert.match(row.text, /From 10 Dec 2027/);
  assert.equal(row.citation.sourceId, "au-cop-code");
});

test("ADGM Data Protection Regulations: enacted 11 Feb 2021, in force 14 Feb 2021", () => {
  const e = entry("law-ae-adgm-dpr");
  assert.equal(e.dates.enacted, "2021-02-11");
  assert.equal(e.dates.effective, "2021-02-14");
});

test("an open question says when it was last checked", () => {
  const open = lib.flags.filter(f => f.code === "unresolved-fact");
  assert.ok(open.length > 0);
  for (const f of open) assert.match(f.message, /^Open question from the \d{1,2} [A-Z][a-z]{2} 20\d\d source check: /, f.message);
});

test("India: the Board links to its own portal; only the members question stays open, on the Board and the Act", () => {
  const board = entry("reg-in-1");
  assert.equal(board.contact.website, "https://dpbi.gov.in/");
  assert.ok(!codes("reg-in-1").includes("website-not-own"));
  const open = lib.flags.filter(f => f.code === "unresolved-fact" && /members appointed/.test(f.message));
  assert.deepEqual(open.map(f => f.entryId).sort(), ["law-in-dpdp-act", "reg-in-1"]);
  assert.ok(open.every(f => /10 Dec 2026 source check/.test(f.message)));
  assert.ok(!codes("reg-in-2").includes("unresolved-fact"), "MeitY isn't the Board");
});

test("UAE: no open PDPL question; the Data Office's missing website is a checked fact, not a warning", () => {
  assert.ok(!codes("law-ae-uae-pdpl").includes("unresolved-fact"));
  const f = entry("reg-ae-1").flags.find(x => x.code === "website-not-own");
  assert.equal(f.severity, "info");
  assert.match(f.message, /No website of its own found \(checked 10 Dec 2026\)/);
});

test("no statement rests on non-official evidence alone", () => {
  assert.deepEqual(lib.flags.filter(f => f.code === "non-official-evidence").map(f => f.entryId), []);
});

test("Connecticut SB 4 (2026) cites Public Act 26-64 itself", () => {
  const e = entry("law-us-ct-sb-4-2026");
  assert.equal(e.number, "Public Act 26-64");
  assert.equal(e.citation.tier, 1);
  assert.match(e.summary, /precise geolocation/);
});

test("Colorado CPA Rules: adopted 23 Feb 2023", () => {
  assert.equal(entry("law-us-co-cpa-rules").dates.enacted, "2023-02-23");
});

test("Nigeria GAID: dated from issuance, and the secondary-only 19 Sept 2025 date is labelled as such", () => {
  const e = entry("law-ng-gaid-2025");
  assert.equal(e.dates.effective, "2025-03-20");
  assert.match(e.summary, /Some secondary sources give 19 September 2025/);
});

const atlas = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "data", "atlas.json"), "utf8"));
const jur = id => atlas.J.find(j => j.id === id);

test("HIPAA: the Nov 2026 Privacy Rule amendments (15-day access from 19 July 2027) are recorded and cited", () => {
  const e = entry("law-us-hipaa");
  assert.match(e.summary, /19 November 2026/);
  assert.match(e.summary, /15 calendar days/);
  assert.match(e.summary, /19 July 2027/);
  const rights = jur("US").topics.rightsNote.text;
  assert.match(rights, /30 days/);
  assert.match(rights, /15 calendar days from 19 July 2027/);
  const tl = jur("US").timeline.filter(t => t.src === "us-hipaa-2026").map(t => t.date).sort();
  assert.deepEqual(tl, ["2026-11-19", "2027-01-19", "2027-07-19"]);
  assert.equal(atlas.SOURCES["us-hipaa-2026"].tier, 1);
});

test("India: the DPDP (Removal of Difficulties) Order, 2026 is on the timeline with its official source", () => {
  const ev = jur("IN").timeline.find(t => t.src === "in-dpdp-rdo-2026");
  assert.ok(ev, "timeline event");
  assert.equal(ev.date, "2026-10-06");
  assert.match(ev.title, /Removal of Difficulties\) Order, 2026/);
  assert.equal(atlas.SOURCES["in-dpdp-rdo-2026"].tier, 1);
});

/* ── Ten countries added 11 Dec 2026 ── */
const NEW = ["CH", "NZ", "AR", "ID", "MX", "CL", "IL", "TR", "VN", "PH"];
const TOPIC_KEYS = atlas.TOPICS.map(t => t.key);
/** Every source id a record cites: topics, applicability, laws, timeline, situation rules. */
const citedBy = j => [
  ...Object.values(j.topics).filter(Boolean).map(t => t.cite && t.cite.src),
  j.app.estab && j.app.estab.cite && j.app.estab.cite.src, j.app.reachText && j.app.reachText.cite && j.app.reachText.cite.src,
  ...j.laws.map(l => l.src), ...j.timeline.map(e => e.src), ...(j.sector || []).map(s => s.src)
].filter(Boolean);

test("ten new countries have full, cited profiles", () => {
  for (const id of NEW) {
    const j = jur(id);
    assert.ok(j, `${id} record exists`);
    assert.ok(j.laws.length >= 1 && j.regulators.length >= 1, `${id} has a law and a regulator`);
    for (const k of TOPIC_KEYS) {
      const v = j.topics[k];
      assert.ok(v === null || (v.text && v.cite && atlas.SOURCES[v.cite.src]), `${id}.${k} is cited or confirmed as none`);
    }
    assert.ok(j.timeline.length >= 3 && j.timeline.every(e => atlas.SOURCES[e.src]), `${id} timeline is cited`);
    assert.equal(j.review.status, "draft");
    assert.equal(j.review.drafted, "2026-12-11");
    assert.ok((atlas.VERIFY[id] || []).length >= 2, `${id} has verification rows`);
  }
});

test("new countries cite only official sources (Tier 1 or 2)", () => {
  for (const id of NEW) {
    const j = jur(id);
    assert.ok(j, `${id} record exists`);
    for (const src of citedBy(j)) assert.ok([1, 2].includes(atlas.SOURCES[src] && atlas.SOURCES[src].tier), `${id} cites ${src} at Tier 1 or 2`);
  }
});

test("no new law is shown in force before it applies", () => {
  for (const id of NEW) {
    const j = jur(id);
    assert.ok(j, `${id} record exists`);
    for (const l of j.laws) if (l.effective && l.effective > "2026-12-11") assert.notEqual(l.status, "in-force", `${id} ${l.short} starts ${l.effective}`);
  }
});

test("new countries' library entries carry no warn or danger flags", () => {
  const mine = lib.entries.filter(e => e.jurisdiction && NEW.includes(e.jurisdiction.id));
  assert.ok(mine.length >= 20, `library has entries for the new countries (${mine.length})`);
  const bad = mine.flatMap(e => e.flags.filter(f => ["warn", "danger"].includes(f.severity) && f.code !== "unresolved-fact").map(f => `${e.id}: ${f.code}`));
  assert.deepEqual(bad, []);
  const names = NEW.map(id => jur(id).name);
  const uncited = lib.entries.flatMap(e => e.flags.filter(f => f.code === "uncited-statement" && names.some(n => f.message.includes(n))).map(() => e.id));
  assert.deepEqual(uncited, []);
});

test("every jurisdiction's status has an explorer filter and a map colour", () => {
  // The explorer filters and the globe/grid colours cover only these three; any other status leaves a country uncoloured and unfilterable.
  const SHOWN = ["in-force", "phasing-in", "sectoral"];
  const bad = atlas.J.filter(j => !SHOWN.includes(j.status)).map(j => `${j.id}: ${j.status}`);
  assert.deepEqual(bad, []);
});

/* ── Final-review fixes (11 Dec 2026) ── */
test("Chile isn't shown as reaching foreign companies before 15 Oct 2027", () => {
  const cl = jur("CL");
  assert.notEqual(cl.app.reach, "yes"); // the starter would say "Applies" today
  assert.match(cl.app.reachText.text, /^Until 14 Oct 2027/);
});

test("fine amounts and PIA guidelines cite the instrument that sets them", () => {
  const ph = jur("PH"), vn = jur("VN");
  assert.equal(ph.topics.penalties.cite.src, "ph-npc-2201"); // administrative fines are in NPC Circular 2022-01, not RA 10173
  assert.equal(ph.topics.dpia.cite.src, "ph-npc-2601");
  assert.match(ph.topics.dpia.text, /Circular 2026-01/);
  assert.doesNotMatch(vn.topics.penalties.text, /VND 40–60 million/); // Decree 330 amounts, not in the 2025 law
  assert.match(vn.laws.find(l => l.src === "vn-decree330").note, /VND 40–60 million/);
});

test("no new law is marked not yet applicable with a start date that has passed", () => {
  const bad = NEW.flatMap(id => jur(id).laws.filter(l => ["adopted", "proposed"].includes(l.status) && l.effective && l.effective <= "2026-12-11").map(l => `${id} ${l.short}: ${l.effective}`));
  assert.deepEqual(bad, []);
});

test("headline fine figures keep their condition", () => {
  const cl = jur("CL").headline, vn = jur("VN").headline;
  if (/4% of/.test(cl)) assert.match(cl, /repeat/);
  if (/5% of/.test(vn)) assert.match(vn, /transfer/);
  assert.match(jur("VN").q.dsr, /10–30 days/); // rightsNote: up to 30 days for deletion via processors
});
