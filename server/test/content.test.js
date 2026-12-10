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
