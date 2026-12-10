import CardShell from "./CardShell.jsx";
import Citation from "./Citation.jsx";
import { FlagBadge, JurisdictionTag, StatusChip, YearBadge } from "./Chips.jsx";
import { entryHref, plural, truncate } from "../../lib/format.js";

/** An act, regulation, directive, amendment or bill: name, jurisdiction, year, status, summary, obligations. */
export default function ActCard({ entry: e, jurisdiction }) {
  const more = e.obligationsCount - e.obligationsPreview.length;
  return (
    <CardShell
      entry={e}
      href={entryHref(e, jurisdiction)}
      title={e.shortName || e.name}
      sub={e.shortName ? e.name : e.number}
      meta={<YearBadge year={e.yearEnacted} status={e.status} />}
      foot={<>
        <Citation c={e.citation} />
        <span className="lib-count">{plural(e.obligationsCount, "obligation")}</span>
        <FlagBadge flags={e.flags} />
      </>}
    >
      <div className="lib-chips">
        <JurisdictionTag j={e.jurisdiction} />
        {e.alsoAppliesIn && e.alsoAppliesIn.length > 0 && (
          <span className="lib-also" title={`Also applies in ${e.alsoAppliesIn.map(x => x.name).join(", ")}`}>also {e.alsoAppliesIn.map(x => x.flag).join(" ")}</span>
        )}
        <StatusChip status={e.status} />
      </div>
      <p className="lib-summary">{truncate(e.summary, 170) || <span className="gap">No summary in the draft knowledge base.</span>}</p>
      {e.obligationsPreview.length > 0 && (
        <ul className="lib-pills" aria-label="Key obligations">
          {e.obligationsPreview.map(o => <li key={o.topic}>{o.label}</li>)}
          {more > 0 && <li className="more">+{more} more</li>}
        </ul>
      )}
    </CardShell>
  );
}
