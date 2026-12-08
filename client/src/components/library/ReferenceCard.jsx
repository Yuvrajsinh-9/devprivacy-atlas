import CardShell from "./CardShell.jsx";
import Citation from "./Citation.jsx";
import { FlagBadge, JurisdictionTag } from "./Chips.jsx";
import { entryHref, RISK_TONE, truncate } from "../../lib/format.js";

/** Coverage strip: share of jurisdictions with a cited rule, plus their flags (gaps are faded). */
export function Coverage({ coverage }) {
  if (!coverage) return null;
  const pct = coverage.total ? Math.round((coverage.cited / coverage.total) * 100) : 0;
  return (
    <div className="lib-cover">
      <div className="lib-cover-row">
        <span className="bar" role="img" aria-label={`${coverage.cited} of ${coverage.total} jurisdictions have a cited rule`}><span style={{ width: pct + "%" }} /></span>
        <span className="lib-count">{coverage.cited}/{coverage.total} cited</span>
      </div>
      <div className="lib-cover-flags" aria-hidden="true">
        {coverage.jurisdictions.map(j => <span key={j.id} className={j.none ? "none" : undefined} title={`${j.name}${j.none ? " — none identified" : ""}`}>{j.flag}</span>)}
      </div>
    </div>
  );
}

/**
 * A privacy or compliance topic compared across jurisdictions (lawful basis, breach reporting…).
 * With a jurisdiction filter, the card shows that jurisdiction's rule and source.
 */
export default function ReferenceCard({ entry: e, jurisdiction }) {
  const row = jurisdiction ? e.obligationsPreview[0] : null;
  const risk = e.guidance && e.guidance.risk;
  return (
    <CardShell
      entry={e}
      href={entryHref(e, jurisdiction)}
      title={e.name}
      sub={e.group}
      meta={risk && <span className={`chip tone-${RISK_TONE[risk] || "muted"}`} title="Practice risk rating (guidance, not law)">{risk} risk</span>}
      foot={<>
        {row ? <Citation c={row.citation} /> : <span className="lib-count">Compared across {e.jurisdictionsCount} jurisdictions</span>}
        <FlagBadge flags={e.flags} />
      </>}
    >
      {row ? (
        <div className="lib-peek">
          <div className="lib-chips"><JurisdictionTag j={row.jurisdiction} />{row.act && <span className="lib-also">{row.act.shortName || row.act.name}</span>}</div>
          <p className={"lib-summary" + (row.noneIdentified ? " gap" : "")}>{truncate(row.text, 200)}</p>
        </div>
      ) : (
        <p className="lib-summary">{e.guidance ? truncate(e.guidance.control, 170) : e.summary}</p>
      )}
      <Coverage coverage={e.coverage} />
    </CardShell>
  );
}
