import { CATEGORY_META, FLAG_LABELS, fmtDate } from "../../lib/format.js";

/** Category marker (§ Laws, ⚖ Regulators, ◎ Data Privacy, ✓ Compliance). */
export function CategoryTag({ category, plain }) {
  const m = CATEGORY_META[category];
  if (!m) return null;
  return <span className={`lib-cat cat-${category}${plain ? " plain" : ""}`}><span className="ico" aria-hidden="true">{m.icon}</span>{m.label}</span>;
}

/** Flag + jurisdiction name, optionally linking to the country profile. */
export function JurisdictionTag({ j, link }) {
  if (!j) return null;
  const inner = <><span aria-hidden="true" className="fl">{j.flag}</span>{j.name}</>;
  return link ? <a className="lib-jur" href={`#/j/${j.id}`}>{inner}</a> : <span className="lib-jur">{inner}</span>;
}

/** Legal status, same chip as the original pages. */
export function StatusChip({ status }) {
  if (!status) return null;
  return <span className={`chip tone-${status.tone}`}><span className="dot"></span>{status.label}</span>;
}

/** Review state; unreviewed records always say "Draft · pending review". */
export function ReviewChip({ review }) {
  if (!review) return null;
  return review.status === "verified"
    ? <span className="chip tone-ok" title="Verified by a legal reviewer against Tier 1 sources">✓ Verified {fmtDate(review.lastReviewed)}</span>
    : <span className="chip tone-warn" title="AI-assisted draft. Not yet verified by a legal reviewer against primary sources.">Draft · pending review</span>;
}

/** Year enacted. A missing year is shown as missing (and flagged), never estimated. */
export function YearBadge({ year }) {
  return year
    ? <span className="lib-year" title="Year enacted or adopted">{year}</span>
    : <span className="lib-year none" title="No enactment date in the draft knowledge base">Year —</span>;
}

/** Count of content flags on an entry ("needs checking"). */
export function FlagBadge({ flags }) {
  if (!flags || !flags.length) return null;
  const warn = flags.some(f => f.severity === "warn");
  const title = flags.map(f => FLAG_LABELS[f.code] || f.code).join(" · ");
  return <span className={`chip lib-flag tone-${warn ? "warn" : "info"}`} title={title}>⚑ {flags.length === 1 ? FLAG_LABELS[flags[0].code] || "1 flag" : `${flags.length} flags`}</span>;
}
