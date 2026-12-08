import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/** Builds the quick-search index from the loaded dataset (countries, laws, regulators), as before. */
function buildIndex(A) {
  const jname = j => (j.parent && j.id.startsWith("US-") ? `${j.name}, US` : j.name);
  const idx = [];
  A.J.forEach(j => {
    idx.push({ kind: "Jurisdiction", label: `${j.flag} ${jname(j)}`, hay: `${j.name} ${j.iso} ${j.region}`, href: `#/j/${j.id}` });
    j.laws.forEach(l => idx.push({ kind: "Law · " + j.name, label: `${l.short} — ${l.title}`, hay: `${l.short} ${l.title} ${l.number}`, href: A.lawHref ? A.lawHref(j, l) : `#/j/${j.id}` }));
    j.regulators.forEach(r => idx.push({ kind: "Regulator · " + j.name, label: r.name, hay: r.name, href: `#/j/${j.id}` }));
  });
  return idx;
}

/**
 * Header search (press "/" to focus). Same markup and keyboard behaviour as the original:
 * ↑/↓ to move, Enter to open, Esc to close. The last row searches the whole Library.
 * Listens with native events so it reacts the same way to typing and to scripted input.
 */
export default function SiteSearch({ ready }) {
  const inp = useRef(null), wrap = useRef(null);
  const [view, setView] = useState({ open: false, hits: [], hl: -1, q: "" });

  useEffect(() => {
    if (!ready) return;
    const input = inp.current, index = buildIndex(window.ATLAS);
    let hl = -1, hits = [];
    const show = (open, q = "") => flushSync(() => setView({ open, hits, hl, q }));
    const close = () => { hl = -1; show(false); };
    const draw = () => {
      const t = input.value.trim().toLowerCase();
      if (!t) return close();
      hits = index.filter(x => x.hay.toLowerCase().includes(t) || x.label.toLowerCase().includes(t)).slice(0, 12);
      hits = [...hits, { kind: "Library", label: `Search the library for “${input.value.trim()}”`, href: `#/library?q=${encodeURIComponent(input.value.trim())}`, library: true }];
      show(true, t);
    };
    const go = h => { window.location.hash = h.href; input.value = ""; close(); input.blur(); };
    const onInput = () => { hl = -1; draw(); };
    const onKey = e => {
      if (e.key === "ArrowDown") { hl = Math.min(hl + 1, hits.length - 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { hl = Math.max(hl - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter") { const h = hits[hl < 0 ? 0 : hl]; if (h && input.value.trim()) go(h); }
      else if (e.key === "Escape") { close(); input.blur(); }
    };
    const onDocClick = e => { if (!e.target.closest(".search")) close(); };
    const onDocKey = e => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "SELECT" && tag !== "TEXTAREA") { e.preventDefault(); input.focus(); }
    };
    input.addEventListener("input", onInput);
    input.addEventListener("keydown", onKey);
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onDocKey);
    return () => {
      input.removeEventListener("input", onInput);
      input.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onDocKey);
    };
  }, [ready]);

  const pick = () => { inp.current.value = ""; flushSync(() => setView({ open: false, hits: [], hl: -1, q: "" })); };
  const realHits = view.hits.filter(h => !h.library);

  return (
    <div className="search" role="search" ref={wrap}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <label htmlFor="q" className="sr-only">Search laws, countries, regulators</label>
      <input id="q" ref={inp} type="search" placeholder={ready ? "Search laws, countries…  ( / )" : "Loading…"} autoComplete="off" disabled={!ready} />
      <div className={"search-results" + (view.open ? " open" : "")} id="qres" onClick={pick}>
        {view.open && !realHits.length && <a><span className="muted">No matches</span></a>}
        {view.open && view.hits.map((x, i) => (
          <a key={x.href + i} href={x.href} className={(i === view.hl ? "hl" : "") + (x.library ? " lib-search-all" : "") || undefined}>
            <div className="kind">{x.kind}</div>{x.label}
          </a>
        ))}
      </div>
    </div>
  );
}
