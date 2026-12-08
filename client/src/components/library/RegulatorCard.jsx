import CardShell from "./CardShell.jsx";
import Citation from "./Citation.jsx";
import { FlagBadge, JurisdictionTag } from "./Chips.jsx";
import { entryHref, truncate } from "../../lib/format.js";

/** A data protection authority: powers, incident-reporting clock, laws it enforces, website and complaints. */
export default function RegulatorCard({ entry: e, jurisdiction }) {
  const laws = e.lawsInJurisdiction || [];
  return (
    <CardShell
      entry={e}
      href={entryHref(e, jurisdiction)}
      title={e.name}
      foot={<>
        {e.contact && e.contact.website
          ? <Citation c={e.citation} label={e.citation.hostedBy ? `Website (${e.citation.hostedBy})` : "Official website"} />
          : <span className="cite none" title="The draft knowledge base lists no official website">No official website</span>}
        {e.contact && e.contact.complaints && <a className="lib-link" href={e.contact.complaints} target="_blank" rel="noopener noreferrer">Complaints ↗</a>}
        <FlagBadge flags={e.flags} />
      </>}
    >
      <div className="lib-chips">
        <JurisdictionTag j={e.jurisdiction} />
        {e.incidentClock && <span className="chip tone-info" title="Incident-reporting clock">⏱ {e.incidentClock}</span>}
      </div>
      <p className="lib-summary">{truncate(e.summary, 170) || <span className="gap">No description in the draft knowledge base.</span>}</p>
      {laws.length > 0 && (
        <ul className="lib-pills" aria-label="Laws in this jurisdiction">
          {laws.slice(0, 3).map(l => <li key={l.link}>{l.shortName}</li>)}
          {laws.length > 3 && <li className="more">+{laws.length - 3} more</li>}
        </ul>
      )}
    </CardShell>
  );
}
