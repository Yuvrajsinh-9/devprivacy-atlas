import { CategoryTag } from "./Chips.jsx";

/**
 * Shared frame for every Library card: category marker and type on top, a title that links to
 * the entry (the whole card is clickable), optional subtitle, body and footer.
 * Links inside the card (citations, websites) stay clickable on their own.
 */
export default function CardShell({ entry, href, title, sub, meta, children, foot }) {
  return (
    <article className={`card lib-card cat-${entry.category}`} data-entry={entry.id}>
      <div className="lib-card-top">
        <CategoryTag category={entry.category} />
        <span className="lib-type">{entry.typeLabel}</span>
        {meta && <span className="lib-meta">{meta}</span>}
      </div>
      <h3 className="lib-title"><a href={href}>{title}</a></h3>
      {sub && <div className="lib-sub">{sub}</div>}
      {children}
      {foot && <div className="lib-foot">{foot}</div>}
    </article>
  );
}
