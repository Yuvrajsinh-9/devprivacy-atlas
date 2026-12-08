/**
 * Knowledge base service: loads the JSON built by `npm run kb:build` once, then answers
 * list / search / filter / lookup questions in memory. Controllers stay thin; all the
 * querying logic lives here so it can be tested without HTTP.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const CATEGORY_IDS = ["laws", "regulators", "data-privacy", "compliance"];
const CATEGORY_ORDER = Object.fromEntries(CATEGORY_IDS.map((c, i) => [c, i]));
const PREVIEW = 3;

export function loadKnowledgeBase(dataDir) {
  const dataset = JSON.parse(readFileSync(join(dataDir, "atlas.json"), "utf8"));
  const library = JSON.parse(readFileSync(join(dataDir, "library.json"), "utf8"));
  return createKnowledgeBase(dataset, library);
}

export function createKnowledgeBase(dataset, library) {
  const entries = library.entries;
  const byId = new Map(entries.map(e => [e.id, e]));
  const jurisdictions = dataset.J.map(j => ({
    id: j.id, name: j.parent && j.id.startsWith("US-") ? `${j.name}, US` : j.name, flag: j.flag, region: j.region, status: j.status, parent: j.parent || null,
    counts: {
      laws: entries.filter(e => e.category === "laws" && (e.jurisdiction.id === j.id || e.alsoAppliesIn.some(x => x.id === j.id))).length,
      regulators: entries.filter(e => e.category === "regulators" && e.jurisdiction.id === j.id).length
    }
  }));
  const jurisdictionIds = new Set(jurisdictions.map(j => j.id));
  const types = [...new Set(entries.map(e => e.type))];

  /** Does the entry concern jurisdiction `jid`? References match when they have a row for it. */
  function inJurisdiction(e, jid) {
    if (e.jurisdiction) return e.jurisdiction.id === jid || (e.alsoAppliesIn || []).some(x => x.id === jid);
    return e.keyObligations.some(r => r.jurisdiction && r.jurisdiction.id === jid);
  }

  /** Search score: 0 = no match. Every word must appear; names and short names rank first. */
  function score(e, q) {
    if (!q) return 1;
    const words = q.split(/\s+/).filter(Boolean);
    if (!words.every(w => e.searchText.includes(w))) return 0;
    const name = e.name.toLowerCase(), short = (e.shortName || "").toLowerCase();
    let s = 1;
    if (short === q || name === q) s += 100;
    if (short.startsWith(q) || name.startsWith(q)) s += 60;
    if (name.includes(q) || short.includes(q)) s += 30;
    s += words.filter(w => name.includes(w) || short.includes(w)).length * 10;
    return s;
  }

  /** The compact shape used for cards and search results. */
  function toCard(e, jid) {
    const rows = jid && !e.jurisdiction ? e.keyObligations.filter(r => r.jurisdiction && r.jurisdiction.id === jid) : e.keyObligations;
    const { searchText, keyObligations, ...rest } = e;
    const card = {
      ...rest,
      obligationsCount: rows.length,
      obligationsPreview: rows.slice(0, PREVIEW),
      jurisdictionsCount: e.jurisdiction ? null : e.keyObligations.length
    };
    // Topic references: how many jurisdictions have a cited rule, and which ones (for the card's flag strip).
    if (!e.jurisdiction) {
      card.coverage = {
        total: e.keyObligations.length,
        cited: e.keyObligations.filter(r => !r.noneIdentified && r.citation && !r.citation.missing).length,
        jurisdictions: e.keyObligations.map(r => ({ id: r.jurisdiction.id, flag: r.jurisdiction.flag, name: r.jurisdiction.name, none: !!r.noneIdentified }))
      };
    }
    return card;
  }

  /**
   * List entries with optional filters, search and paging.
   * @param {{category?:string, jurisdiction?:string, type?:string, q?:string, flagged?:boolean, page?:number, limit?:number}} opts
   */
  function list({ category, jurisdiction, type, q, flagged, page = 1, limit = 50 } = {}) {
    const query = (q || "").trim().toLowerCase();
    const base = entries.filter(e =>
      (!jurisdiction || inJurisdiction(e, jurisdiction)) &&
      (!type || e.type === type) &&
      (!flagged || e.flags.length > 0));
    const scored = base.map(e => ({ e, s: score(e, query) })).filter(x => x.s > 0);
    // Facet counts ignore the category filter so the tabs can show what each category holds.
    const facets = {
      category: Object.fromEntries(CATEGORY_IDS.map(c => [c, scored.filter(x => x.e.category === c).length])),
      type: {}, region: {}
    };
    const inCat = scored.filter(x => !category || x.e.category === category);
    for (const { e } of inCat) {
      facets.type[e.type] = (facets.type[e.type] || 0) + 1;
      if (e.jurisdiction) facets.region[e.jurisdiction.region] = (facets.region[e.jurisdiction.region] || 0) + 1;
    }
    inCat.sort((a, b) => (query ? b.s - a.s : 0) || CATEGORY_ORDER[a.e.category] - CATEGORY_ORDER[b.e.category] ||
      (a.e.jurisdiction ? 0 : 1) - (b.e.jurisdiction ? 0 : 1) || 0);
    const total = inCat.length, pages = Math.max(1, Math.ceil(total / limit));
    const items = inCat.slice((page - 1) * limit, page * limit).map(x => toCard(x.e, jurisdiction));
    return { total, page, pages, limit, facets, items };
  }

  /** Full entry plus a few related entries from the same jurisdiction. */
  function get(id, { jurisdiction } = {}) {
    const e = byId.get(id);
    if (!e) return null;
    const { searchText, ...full } = e;
    if (jurisdiction && !e.jurisdiction) full.keyObligations = e.keyObligations.filter(r => r.jurisdiction && r.jurisdiction.id === jurisdiction);
    const related = e.jurisdiction
      ? entries.filter(x => x.id !== e.id && x.jurisdiction && x.jurisdiction.id === e.jurisdiction.id).slice(0, 6).map(x => toCard(x))
      : entries.filter(x => x.id !== e.id && x.category === e.category && !x.jurisdiction).map(x => toCard(x));
    return { ...full, related };
  }

  /** Quick search across every category (header search, typeahead). */
  function search(q, limit = 10) {
    const query = (q || "").trim().toLowerCase();
    if (!query) return [];
    return entries.map(e => ({ e, s: score(e, query) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || CATEGORY_ORDER[a.e.category] - CATEGORY_ORDER[b.e.category])
      .slice(0, limit)
      .map(({ e }) => ({ id: e.id, name: e.name, shortName: e.shortName, category: e.category, typeLabel: e.typeLabel, jurisdiction: e.jurisdiction, href: `#/library/entry/${e.id}` }));
  }

  function flags({ severity, code } = {}) {
    const items = library.flags.filter(f => (!severity || f.severity === severity) && (!code || f.code === code));
    const counts = {};
    for (const f of library.flags) counts[f.code] = (counts[f.code] || 0) + 1;
    return { global: library.globalFlags, total: items.length, counts, items };
  }

  const jurisdiction = id => {
    const j = dataset.J.find(x => x.id === id);
    if (!j) return null;
    return { ...j, entries: entries.filter(e => e.jurisdiction && inJurisdiction(e, id)).map(e => ({ id: e.id, name: e.name, category: e.category, typeLabel: e.typeLabel })) };
  };

  return {
    meta: library.meta, dataset, categories: library.categories, jurisdictions, jurisdictionIds, types,
    list, get, search, flags, jurisdiction
  };
}
