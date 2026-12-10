import { useEffect, useState } from "react";
import Citation from "../components/library/Citation.jsx";
import EntryCard from "../components/library/EntryCard.jsx";
import FlagCallout from "../components/library/FlagCallout.jsx";
import JurisdictionTable from "../components/library/JurisdictionTable.jsx";
import ObligationList from "../components/library/ObligationList.jsx";
import { Coverage } from "../components/library/ReferenceCard.jsx";
import { CategoryTag, isBill, JurisdictionTag, ReviewChip, StatusChip } from "../components/library/Chips.jsx";
import { EmptyState, ErrorState, SkeletonCards, SlowNotice } from "../components/library/Feedback.jsx";
import { getEntry, useApi } from "../lib/api.js";
import { CATEGORY_META, fmtDate, plural, RISK_TONE } from "../lib/format.js";

/** Plain-text citation a reader can paste into a memo or policy. */
function citationText(e) {
  const c = e.citation;
  const parts = [e.name + (e.number ? ` (${e.number})` : ""), e.jurisdiction && e.jurisdiction.name, e.yearEnacted];
  return parts.filter(Boolean).join(", ") + (c && c.url ? `. ${c.publisher}. ${c.url}` : ".");
}

function Row({ k, children }) {
  return <div className="row"><span className="k">{k}</span><span className="v">{children}</span></div>;
}

/** At-a-glance panel: the fixed facts of the entry, its review state and where to go next. */
function Glance({ e }) {
  const copy = () => {
    const text = citationText(e);
    const done = () => window.ATLAS.UI.toast("Citation copied");
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => window.ATLAS.UI.toast(text));
    else window.ATLAS.UI.toast(text);
  };
  return (
    <aside className="lib-side">
      <div className="card review-panel">
        <div className="eyebrow">At a glance</div>
        {e.jurisdiction && <Row k="Jurisdiction"><JurisdictionTag j={e.jurisdiction} link /></Row>}
        <Row k="Type">{e.typeLabel}</Row>
        {e.group && <Row k="Area">{e.group}</Row>}
        {!e.jurisdiction && <>
          <Row k="Jurisdictions">{e.keyObligations.length}</Row>
          <Row k="With a cited rule">{e.keyObligations.filter(r => !r.noneIdentified && r.citation && !r.citation.missing).length}</Row>
          <Row k="None identified">{e.keyObligations.filter(r => r.noneIdentified).length}</Row>
        </>}
        {e.category !== "regulators" && e.jurisdiction && <Row k={e.type === "regulation" ? "Year adopted" : "Year enacted"}>{e.yearEnacted || (isBill(e.status) ? "Not enacted (bill)" : <span className="gap">Not in the draft</span>)}</Row>}
        {e.dates && e.dates.effective && <Row k="Applies from">{fmtDate(e.dates.effective)}</Row>}
        {e.status && <Row k="Status"><StatusChip status={e.status} /></Row>}
        {e.incidentClock && <Row k="Incident clock">{e.incidentClock}</Row>}
        {e.review && <Row k="Review"><ReviewChip review={e.review} /></Row>}
        {e.review && e.review.nextDue && <Row k="Next review due">{fmtDate(e.review.nextDue)}</Row>}
        {e.citation && <Row k="Primary source"><Citation c={e.citation} /></Row>}
        <div className="lib-side-actions">
          {e.links && e.links.lawFile && <a className="btn sm primary" href={e.links.lawFile}>Open law file</a>}
          {e.links && e.links.jurisdiction && <a className="btn sm" href={e.links.jurisdiction}>Country profile</a>}
          {e.jurisdiction && <button type="button" className="btn sm" onClick={copy}>Copy citation</button>}
        </div>
      </div>
      {e.guidance && (
        <div className="card pad lib-guidance">
          <div className="eyebrow">Practice guidance</div>
          <p className="small muted">{e.guidance.note}</p>
          <dl className="facts">
            <dt>Control</dt><dd>{e.guidance.control}</dd>
            <dt>Evidence</dt><dd>{e.guidance.evidence}</dd>
            <dt>Owner</dt><dd>{e.guidance.owner}</dd>
            <dt>Risk</dt><dd><span className={`chip tone-${RISK_TONE[e.guidance.risk] || "muted"}`}>{e.guidance.risk}</span></dd>
          </dl>
        </div>
      )}
    </aside>
  );
}

/** One knowledge-base entry: act, regulator, topic reference or sector rule (GET /api/v1/entries/:id). */
export default function EntryPage({ route }) {
  const j = (route.q.get("j") || "").toUpperCase();
  const [retry, setRetry] = useState(0);
  const { loading, error, data: e } = useApi(opts => getEntry(route.id, { jurisdiction: j }, opts), route.id + "|" + j + "#" + retry);

  useEffect(() => {
    document.title = e ? `${e.shortName || e.name} · Library · DevPrivacy Atlas` : "Library · DevPrivacy Atlas";
  }, [e]);

  if (loading && !e) return <div className="lib"><div className="crumbs"><a href="#/library">Library</a></div><SlowNotice onRetry={() => setRetry(r => r + 1)} /><SkeletonCards n={3} /></div>;
  if (error) {
    return error.status === 404
      ? <EmptyState icon="🔍" title="This entry isn't in the knowledge base" action={<a className="btn primary" href="#/library">Back to the library</a>}>There's no entry with the id “{route.id}”.</EmptyState>
      : <ErrorState error={error} onRetry={() => setRetry(r => r + 1)} />;
  }

  const cat = CATEGORY_META[e.category];
  const isRef = !e.jurisdiction;
  const obligations = e.keyObligations || [];
  return (
    <div className="lib lib-entry-page" data-entry={e.id}>
      <div className="crumbs">
        <a href="#/library">Library</a> › <a href={`#/library?cat=${e.category}`}>{cat.label}</a> › {e.shortName || e.name}
      </div>

      <header className="lib-entry-head">
        <div className="lib-card-top"><CategoryTag category={e.category} /><span className="lib-type">{e.typeLabel}</span>{e.group && <span className="lib-type">· {e.group}</span>}</div>
        <h1>{e.shortName || e.name}</h1>
        {(e.shortName || e.number) && <p className="lead ink2 lib-fullname">{e.shortName ? e.name : ""}{e.shortName && e.number ? " · " : ""}{e.number}</p>}
        <div className="lib-chips">
          <JurisdictionTag j={e.jurisdiction} link />
          {e.alsoAppliesIn && e.alsoAppliesIn.map(x => <JurisdictionTag key={x.id} j={x} link />)}
          {e.yearEnacted ? <span className="lib-year">{e.type === "regulation" ? "Adopted" : "Enacted"} {e.yearEnacted}</span> : null}
          <StatusChip status={e.status} />
          <ReviewChip review={e.review} />
        </div>
      </header>

      <div className="lib-entry">
        <div className="lib-main">
          <FlagCallout flags={e.flags} />

          <section className="card pad lib-summary-card">
            <div className="eyebrow">Summary</div>
            <p className="lib-summary-lg">{e.summary || <span className="gap">No summary in the draft knowledge base.</span>}</p>
            {e.note && <p className="muted small">{e.note}</p>}
            {e.appliesWhen && e.appliesWhen.length > 0 && <p className="small">Applies when: {e.appliesWhen.join(", ")}</p>}
            {e.act && <p className="small">Comes from: <strong>{e.act.name}</strong>{e.act.yearEnacted ? ` (${e.act.yearEnacted})` : ""}</p>}
            {isRef && <Coverage coverage={{ total: obligations.length, cited: obligations.filter(r => !r.noneIdentified && r.citation && !r.citation.missing).length, jurisdictions: obligations.map(r => ({ ...r.jurisdiction, none: r.noneIdentified })) }} />}
          </section>

          {isRef ? (
            <section className="section">
              <div className="section-head">
                <h2>{j && obligations.length === 1 ? `Rule in ${obligations[0].jurisdiction.name}` : "Rule in each jurisdiction"}</h2>
                {j ? <a className="small" href={`#/library/entry/${e.id}`}>Show all jurisdictions</a> : <span className="muted small">{plural(obligations.length, "jurisdiction")}</span>}
              </div>
              <JurisdictionTable rows={obligations} />
            </section>
          ) : (
            <section className="section">
              <div className="section-head">
                <h2>{e.category === "regulators" ? "What it enforces" : "Key obligations for companies"}</h2>
                <span className="muted small">{plural(obligations.length, "cited provision")}</span>
              </div>
              <div className="card pad"><ObligationList rows={obligations} grouped={e.type !== "sector-rule"} /></div>
            </section>
          )}

          {e.penalties && (
            <section className="section">
              <h2>Penalties</h2>
              <div className="card pad lib-penalty">
                <p>{e.penalties.text}</p>
                <Citation c={e.penalties.citation} />
              </div>
            </section>
          )}

          {e.lawsInJurisdiction && e.lawsInJurisdiction.length > 0 && (
            <section className="section">
              <h2>Laws in {e.jurisdiction.name}</h2>
              <div className="lib-lawlinks">
                {e.lawsInJurisdiction.map(l => <a key={l.link} className="card lib-lawlink" href={l.link}><strong>{l.shortName}</strong><span className="muted small">{l.name}</span></a>)}
              </div>
              {e.contact && (e.contact.website || e.contact.complaints) && (
                <p className="small lib-contact">
                  {e.contact.website && <a href={e.contact.website} target="_blank" rel="noopener noreferrer">{e.citation && e.citation.hostedBy ? `Website listed (published by ${e.citation.hostedBy}) ↗` : "Official website ↗"}</a>}
                  {e.contact.website && e.contact.complaints && " · "}
                  {e.contact.complaints && <a href={e.contact.complaints} target="_blank" rel="noopener noreferrer">Complaints ↗</a>}
                </p>
              )}
            </section>
          )}
        </div>
        <Glance e={e} />
      </div>

      {e.related && e.related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>{isRef ? `More ${cat.label.toLowerCase()} topics` : `More from ${e.jurisdiction.name}`}</h2></div>
          <div className="lib-grid">{e.related.map(r => <EntryCard key={r.id} entry={r} />)}</div>
        </section>
      )}
    </div>
  );
}
