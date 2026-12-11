/** API tests: run with `npm test` in server/ (uses node:test, no extra packages). */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadKnowledgeBase } from "../src/services/knowledgeBase.js";
import { createApp } from "../src/app.js";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
let server, base;
before(async () => {
  const app = createApp(loadKnowledgeBase(dataDir));
  await new Promise(r => { server = app.listen(0, "127.0.0.1", r); });
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
after(() => server.close());
const get = async path => { const r = await fetch(base + path); return { status: r.status, body: await r.json() }; };

test("health reports the knowledge base", async () => {
  const { status, body } = await get("/health");
  assert.equal(status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.jurisdictions, 32);
  assert.ok(body.entries >= 100);
});

test("categories cover the four areas", async () => {
  const { body } = await get("/categories");
  assert.deepEqual(body.map(c => c.id), ["laws", "regulators", "data-privacy", "compliance"]);
  assert.ok(body.every(c => c.count > 0));
});

test("list filters by category and jurisdiction", async () => {
  const { body } = await get("/entries?category=laws&jurisdiction=IN");
  assert.deepEqual(body.items.map(e => e.shortName), ["DPDP Act", "DPDP Rules", "SPDI Rules"]);
  assert.ok(body.items.every(e => e.category === "laws" && e.jurisdiction.id === "IN"));
  assert.equal(body.facets.category.regulators, 2); // Data Protection Board of India and MeitY
});

test("an EU act also appears for Germany", async () => {
  const { body } = await get("/entries?category=laws&jurisdiction=DE");
  assert.ok(body.items.some(e => e.shortName === "EU GDPR"));
});

test("search ranks the exact short name first", async () => {
  const { body } = await get("/entries?q=dpdp%20act");
  assert.equal(body.items[0].shortName, "DPDP Act");
  const quick = await get("/search?q=information%20commissioner");
  assert.ok(quick.body.results.some(r => r.category === "regulators"));
});

test("a reference narrowed to one jurisdiction keeps only that row", async () => {
  const { body } = await get("/entries?category=compliance&jurisdiction=UK&q=breach");
  const ref = body.items.find(e => e.id === "ref-breach");
  assert.ok(ref);
  assert.equal(ref.obligationsCount, 1);
  assert.equal(ref.obligationsPreview[0].jurisdiction.id, "UK");
});

test("an act entry has every required field", async () => {
  const { status, body } = await get("/entries/law-in-dpdp-act");
  assert.equal(status, 200);
  for (const k of ["name", "jurisdiction", "yearEnacted", "summary", "keyObligations", "citation"]) assert.ok(body[k], k);
  assert.equal(body.yearEnacted, 2023);
  assert.ok(body.keyObligations.every(o => o.citation && o.citation.url));
  assert.ok(Array.isArray(body.related));
});

test("flagged=true returns only entries with flags, and flags list them", async () => {
  const { body } = await get("/entries?flagged=true&limit=200");
  assert.ok(body.total > 0 && body.items.every(e => e.flags.length > 0));
  const f = await get("/flags?code=not-in-force");
  assert.ok(f.body.items.length > 0 && f.body.items.every(x => x.code === "not-in-force"));
  assert.ok(f.body.items.some(x => x.entryId === "law-eu-digital-omnibus"));
  assert.equal(f.body.global.length, 2);
});

test("paging", async () => {
  const { body } = await get("/entries?limit=10&page=2");
  assert.equal(body.items.length, 10);
  assert.equal(body.page, 2);
  assert.ok(body.pages >= 10);
});

test("bad input gives 400, unknown ids give 404", async () => {
  assert.equal((await get("/entries?category=nope")).status, 400);
  assert.equal((await get("/entries?jurisdiction=XX")).status, 400);
  assert.equal((await get("/entries/nope")).status, 404);
  assert.equal((await get("/jurisdictions/XX")).status, 404);
  assert.equal((await get("/nope")).status, 404);
});

test("read-only data is cacheable at the CDN; health checks and errors are not", async () => {
  const cacheControl = async p => (await fetch(base + p)).headers.get("cache-control");
  for (const p of ["/categories", "/entries?category=laws", "/entries/law-in-dpdp-act", "/search?q=gdpr", "/jurisdictions", "/jurisdictions/IN", "/flags", "/dataset"]) {
    assert.match(await cacheControl(p), /\bs-maxage=\d+/, p);
  }
  for (const p of ["/health", "/entries?category=nope", "/entries/nope", "/nope", "/entries/%E0%A4%A"]) {
    assert.equal(await cacheControl(p), "no-store", p);
  }
});

test("a URL with broken encoding is a JSON 400, not a server error", async () => {
  const { status, body } = await get("/entries/%E0%A4%A");
  assert.equal(status, 400);
  assert.equal(body.error, "bad_request");
});

test("dataset serves the full records the existing pages use", async () => {
  const { body } = await get("/dataset");
  assert.equal(body.J.length, 32);
  assert.equal(Object.keys(body.SOURCES).length, 193);
  assert.ok(body.TOPICS && body.VERIFY && body.GRID);
});
