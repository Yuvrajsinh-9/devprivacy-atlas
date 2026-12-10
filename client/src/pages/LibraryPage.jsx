import { useEffect, useMemo, useRef, useState } from "react";
import EntryCard from "../components/library/EntryCard.jsx";
import { CategoryTag } from "../components/library/Chips.jsx";
import { EmptyState, ErrorState, SkeletonCards, SlowNotice } from "../components/library/Feedback.jsx";
import { getCategories, getFlags, getJurisdictions, listEntries, useApi } from "../lib/api.js";
import { CATEGORY_META, FLAG_LABELS, plural, TYPE_LABELS, TYPES_BY_CATEGORY } from "../lib/format.js";
import { replaceHash } from "../lib/router.js";

const CATS = ["laws", "regulators", "data-privacy", "compliance"];
// Long sections show their first cards, then "Show all" (6 per section when all categories show, 12 in one).
const CAP_ALL = 6, CAP_ONE = 12;

/** Filters live in the address (#/library?cat=laws&j=IN&q=breach) so any view can be shared. */
function readFilters(q) {
  const cat = CATS.includes(q.get("cat")) ? q.get("cat") : "";
  const type = TYPES_BY_CATEGORY[cat].includes(q.get("type")) ? q.get("type") : "";
  return { cat, type, j: (q.get("j") || "").toUpperCase(), q: (q.get("q") || "").slice(0, 100), flagged: q.get("flagged") === "1" };
}
function toHash(f) {
  const p = new URLSearchParams();
  if (f.cat) p.set("cat", f.cat);
  if (f.j) p.set("j", f.j);
  if (f.type) p.set("type", f.type);
  if (f.q) p.set("q", f.q);
  if (f.flagged) p.set("flagged", "1");
  const s = p.toString();
  return "#/library" + (s ? "?" + s : "");
}

/**
 * Knowledge library: every act, regulator, privacy topic and compliance rule in the knowledge
 * base, served by GET /api/v1/entries, with category tabs, search and jurisdiction / type filters.
 */
export default function LibraryPage({ route }) {
  const [f, setF] = useState(() => readFilters(route.q));
  const [text, setText] = useState(f.q);
  const searchRef = useRef(null);
  const set = patch => setF(x => ({ ...x, ...patch }));

  useEffect(() => { document.title = "Library · DevPrivacy Atlas"; }, []);
  // Debounced search box → filter.
  useEffect(() => {
    const t = setTimeout(() => setF(x => (x.q === text.trim() ? x : { ...x, q: text.trim() })), 250);
    return () => clearTimeout(t);
  }, [text]);
  useEffect(() => { replaceHash(toHash(f)); }, [f]);

  const params = { category: f.cat, jurisdiction: f.j, type: f.type, q: f.q, flagged: f.flagged ? 1 : "", limit: 200 };
  const [retry, setRetry] = useState(0);
  const res = useApi(opts => listEntries(params, opts), JSON.stringify(params) + "#" + retry);
  const cats = useApi(opts => getCategories(opts), "categories");
  const jurs = useApi(opts => getJurisdictions(opts), "jurisdictions");
  const flags = useApi(opts => getFlags(null, opts), "flags");

  const regions = useMemo(() => {
    const m = new Map();
    for (const j of jurs.data || []) { if (!m.has(j.region)) m.set(j.region, []); m.get(j.region).push(j); }
    return [...m];
  }, [jurs.data]);
  const jur = (jurs.data || []).find(j => j.id === f.j);
  const total = (cats.data || []).reduce((n, c) => n + c.count, 0);
  const facets = res.data && res.data.facets.category;
  const allCount = facets ? Object.values(facets).reduce((a, b) => a + b, 0) : null;
  const items = (res.data && res.data.items) || [];
  const meta = window.ATLAS && window.ATLAS.meta;
  const active = !!(f.cat || f.j || f.type || f.q || f.flagged);
  // Sections opened with "Show all", for the current filters only: a new filter starts capped again.
  const [shown, setShown] = useState({ key: "", ids: [] });
  const filterKey = toHash(f);
  const open = shown.key === filterKey ? shown.ids : [];
  const cap = f.cat ? CAP_ONE : CAP_ALL;
  const reset = () => { setText(""); setF({ cat: "", type: "", j: "", q: "", flagged: false }); };

  // Group by category when showing all categories, so the page reads as sections.
  const sections = f.cat ? [{ id: f.cat, items }] : CATS.map(id => ({ id, items: items.filter(e => e.category === id) })).filter(s => s.items.length);

  return (
    <div className="lib">
      <section className="hero lib-hero">
        <div>
          <div className="eyebrow">Knowledge library</div>
          <h1>Every act, regulator and privacy rule, with its source</h1>
          <p className="lead">Laws, regulators, data-privacy topics and compliance duties from the knowledge base, each with jurisdiction, year enacted, a summary, key obligations for companies and an official citation.</p>
        </div>
        <div className="stats">
          <div className="stat"><div className="n">{total || "–"}</div><div className="l">entries in the library</div></div>
          <div className="stat"><div className="n">{meta ? meta.jurisdictions : "–"}</div><div className="l">jurisdictions</div></div>
          <div className="stat"><div className="n">{meta ? meta.sources : "–"}</div><div className="l">official sources cited</div></div>
          <div className="stat"><div className="n">{flags.data ? flags.data.items.length : "–"}</div><div className="l">content flags to check</div></div>
        </div>
      </section>

      {flags.data && (
        <div className="callout warn lib-global" role="note">
          <span className="ico" aria-hidden="true">⚑</span>
          <div>
            {/* The warnings stay in view; the source note and the flag counts fold. Same text as before, regrouped. */}
            <p className="lib-global-lead">
              <strong>Draft content, flagged where it's unclear.</strong>{" "}
              {flags.data.global.filter(g => g.severity === "warn").map(g => g.message).join(" ")}
            </p>
            <details className="fold">
              <summary className="fold-sum">Source note and flag counts</summary>
              <div className="fold-body">
                {flags.data.global.filter(g => g.severity !== "warn").map(g => g.message).join(" ")}{" "}
                Entries with an ambiguous date or scope, a missing source or an unresolved fact carry a ⚑ flag instead of a guess. Use “⚑ Needs checking” below to list them.
                <div className="lib-global-row">
                  {Object.entries(flags.data.counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([code, n]) => (
                    <span key={code} className="lib-mini">{FLAG_LABELS[code] || code} · {n}</span>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>
      )}

      <div className="lib-tabs" role="tablist" aria-label="Categories">
        <button role="tab" type="button" aria-selected={!f.cat} className="lib-tab" onClick={() => set({ cat: "", type: "" })}>All <span className="ct">{allCount ?? "–"}</span></button>
        {CATS.map(id => (
          <button key={id} role="tab" type="button" aria-selected={f.cat === id} className={`lib-tab cat-${id}`} onClick={() => set({ cat: id, type: TYPES_BY_CATEGORY[id].includes(f.type) ? f.type : "" })}>
            <span className="ico" aria-hidden="true">{CATEGORY_META[id].icon}</span>{CATEGORY_META[id].label} <span className="ct">{facets ? facets[id] : "–"}</span>
          </button>
        ))}
      </div>

      <div className="card lib-toolbar">
        <div className="lib-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <label htmlFor="lib-q" className="sr-only">Search the library</label>
          <input id="lib-q" ref={searchRef} type="search" placeholder="Search acts, regulators, obligations…" value={text} maxLength={100} autoComplete="off" onChange={e => setText(e.target.value)} />
        </div>
        <label className="lib-field">
          <span className="sr-only">Jurisdiction</span>
          <select id="lib-j" value={f.j} onChange={e => set({ j: e.target.value })}>
            <option value="">All jurisdictions</option>
            {regions.map(([region, list]) => (
              <optgroup key={region} label={region}>
                {list.map(j => <option key={j.id} value={j.id}>{j.flag} {j.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        {TYPES_BY_CATEGORY[f.cat].length > 1 && (
          <label className="lib-field">
            <span className="sr-only">Type</span>
            <select id="lib-type" value={f.type} onChange={e => set({ type: e.target.value })}>
              <option value="">All types</option>
              {TYPES_BY_CATEGORY[f.cat].map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="fchip" id="lib-flagged" aria-pressed={f.flagged} onClick={() => set({ flagged: !f.flagged })}>⚑ Needs checking</button>
        {active && <button type="button" className="btn sm lib-reset" onClick={reset}>Clear filters</button>}
      </div>

      {jur && (
        <div className="card lib-spot">
          <span className="fl" aria-hidden="true">{jur.flag}</span>
          <div className="lib-spot-txt">
            <strong>{jur.name}</strong>
            <span className="muted">{plural(jur.counts.laws, "law")} · {plural(jur.counts.regulators, "regulator")} · {jur.region}. Topic references below show {jur.name}'s rule.</span>
          </div>
          <a className="btn sm" href={`#/j/${jur.id}`}>Country profile →</a>
        </div>
      )}

      <div className="lib-results-head" aria-live="polite">
        <span id="lib-count">{res.data ? `${plural(res.data.total, "entry", "entries")}` : "Loading…"}</span>
        {f.cat && <span className="muted"> in {CATEGORY_META[f.cat].label}</span>}
        {f.q && <span className="muted"> matching “{f.q}”</span>}
        {res.loading && res.data && <span className="lib-spin" aria-hidden="true" />}
      </div>

      {res.loading && <SlowNotice onRetry={() => setRetry(r => r + 1)} />}
      <div className={"lib-results" + (res.loading && res.data ? " is-stale" : "")}>
        {res.error ? <ErrorState error={res.error} onRetry={() => setRetry(r => r + 1)} />
          : !res.data ? <SkeletonCards n={9} />
          : !items.length ? (
            <EmptyState title="Nothing matches these filters" action={<button className="btn primary" onClick={reset}>Clear filters</button>}>
              Try fewer words, another jurisdiction, or a different category.
            </EmptyState>
          ) : sections.map(s => (
            <section className="lib-section" key={s.id}>
              {(!f.cat || cats.data) && (
                <div className="section-head">
                  <h2 className="lib-h2"><CategoryTag category={s.id} plain /> <span className="ct">{s.items.length}</span></h2>
                  <span className="muted small">{((cats.data || []).find(c => c.id === s.id) || {}).description}</span>
                </div>
              )}
              <div className={"lib-grid" + (!open.includes(s.id) && s.items.length > cap ? ` cap-${cap}` : "")}>
                {s.items.map(e => <EntryCard key={e.id} entry={e} jurisdiction={f.j} />)}
              </div>
              {!open.includes(s.id) && s.items.length > cap && (
                <button type="button" className="btn show-more" onClick={() => setShown({ key: filterKey, ids: [...open, s.id] })}>
                  Show all {plural(s.items.length, CATEGORY_META[s.id].noun)}
                </button>
              )}
            </section>
          ))}
      </div>

      <p className="muted small lib-api-note">Served by the Node API: <code>GET /api/v1/entries?category=&amp;jurisdiction=&amp;type=&amp;q=</code>. General information, not legal advice.</p>
    </div>
  );
}
