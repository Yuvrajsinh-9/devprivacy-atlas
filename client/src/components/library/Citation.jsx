/**
 * Source chip, same look as the citations on the country and law pages: a tier badge (T1–T4)
 * and the pinpoint (article / section). Regulator websites have no tier and show "WEB".
 * A missing source shows "Source pending" instead of guessing one.
 */
export default function Citation({ c, label }) {
  if (!c || c.missing) return <span className="cite none" title="No source is linked to this statement in the draft knowledge base">Source pending</span>;
  const text = label || c.pin || (c.tier ? c.publisher : "Official website");
  return (
    <a className="cite" href={c.url} target="_blank" rel="noopener noreferrer" title={`${c.title} — ${c.publisher} (${c.tierLabel})`}>
      {c.tier ? <span className={`tier tier-${c.tier}`}>T{c.tier}</span> : <span className="tier tier-web">WEB</span>}
      <span className="pin">{text}</span>
    </a>
  );
}
