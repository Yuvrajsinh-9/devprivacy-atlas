import Citation from "./Citation.jsx";

/**
 * Key obligations of one act, regulator or sector rule, grouped by area (Scope, Product & UX,
 * Security & SOC…). Uses the same row layout as the country profile pages.
 */
export default function ObligationList({ rows, grouped = true }) {
  if (!rows || !rows.length) return <p className="gap">No obligations are mapped to this entry in the draft knowledge base.</p>;
  const groups = [];
  for (const r of rows) {
    const g = grouped ? r.group || "Other" : "";
    let bucket = groups.find(x => x.name === g);
    if (!bucket) groups.push(bucket = { name: g, rows: [] });
    bucket.rows.push(r);
  }
  return groups.map(g => (
    <div className="lib-ob-group" key={g.name || "all"}>
      {g.name && <div className="lib-ob-head">{g.name}</div>}
      {g.rows.map((r, i) => (
        <div className="req" key={(r.topic || "") + i}>
          <div className="lbl">{r.label}{r.inheritedFrom && <small className="inh">Inherited from {r.inheritedFrom}</small>}</div>
          <div>
            <div className="txt">{r.text}</div>
            <div className="src"><Citation c={r.citation} /></div>
          </div>
        </div>
      ))}
    </div>
  ));
}
