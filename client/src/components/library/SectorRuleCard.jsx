import CardShell from "./CardShell.jsx";
import Citation from "./Citation.jsx";
import { FlagBadge, JurisdictionTag, YearBadge } from "./Chips.jsx";
import { entryHref, truncate } from "../../lib/format.js";

/** A sector-specific rule (health, children, finance…) and the act it comes from. */
export default function SectorRuleCard({ entry: e, jurisdiction }) {
  return (
    <CardShell
      entry={e}
      href={entryHref(e, jurisdiction)}
      title={e.name}
      sub={e.act ? `Under ${e.act.shortName || e.act.name}` : "No linked act in the draft"}
      meta={<YearBadge year={e.yearEnacted} />}
      foot={<><Citation c={e.citation} /><FlagBadge flags={e.flags} /></>}
    >
      <div className="lib-chips"><JurisdictionTag j={e.jurisdiction} /></div>
      <p className="lib-summary">{truncate(e.summary, 190)}</p>
    </CardShell>
  );
}
