import { useMemo, useState } from "react";
import Citation from "./Citation.jsx";
import { JurisdictionTag } from "./Chips.jsx";

/**
 * One topic across jurisdictions: the rule, the act it comes from (with year) and the source.
 * Region chips filter the rows; "none identified" rows are shown as gaps, not filled in.
 */
export default function JurisdictionTable({ rows }) {
  const regions = useMemo(() => [...new Set(rows.map(r => r.jurisdiction.region))], [rows]);
  const [region, setRegion] = useState("");
  const shown = region ? rows.filter(r => r.jurisdiction.region === region) : rows;
  return (
    <>
      {regions.length > 1 && (
        <div className="filters lib-region" role="group" aria-label="Filter by region">
          <button type="button" className="fchip" aria-pressed={!region} onClick={() => setRegion("")}>All · {rows.length}</button>
          {regions.map(r => (
            <button type="button" key={r} className="fchip" aria-pressed={region === r} onClick={() => setRegion(r)}>{r} · {rows.filter(x => x.jurisdiction.region === r).length}</button>
          ))}
        </div>
      )}
      <div className="table-wrap">
        <table className="lib-table">
          <thead><tr><th scope="col">Jurisdiction</th><th scope="col">Rule for companies</th><th scope="col">Act &amp; source</th></tr></thead>
          <tbody>
            {shown.map(r => (
              <tr key={r.jurisdiction.id}>
                <td><JurisdictionTag j={r.jurisdiction} link />{r.inheritedFrom && <div className="inh">Inherited from {r.inheritedFrom}</div>}</td>
                <td>
                  <div className={r.noneIdentified ? "gap" : undefined}>{r.text}</div>
                  {r.rights && r.rights.length > 0 && (
                    <div className="rights lib-rights">{r.rights.map(x => <span className="right" key={x.id}>{x.label}</span>)}</div>
                  )}
                </td>
                <td>
                  {r.act ? <div className="lib-act">{r.act.shortName || r.act.name}{r.act.yearEnacted ? <span className="muted"> · {r.act.yearEnacted}</span> : null}</div> : <div className="gap">No linked act</div>}
                  <Citation c={r.citation} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
