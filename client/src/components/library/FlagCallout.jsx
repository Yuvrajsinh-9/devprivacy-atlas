import { FLAG_LABELS } from "../../lib/format.js";

/**
 * Lists the content flags raised for an entry while building the knowledge base: ambiguous
 * dates or scope, missing sources, unresolved facts. Shown instead of guessing.
 */
export default function FlagCallout({ flags, title = "Check before relying on this entry" }) {
  if (!flags || !flags.length) return null;
  const warn = flags.some(f => f.severity === "warn");
  return (
    <div className={`callout ${warn ? "warn" : "info"} lib-flags`} role="note">
      <span className="ico" aria-hidden="true">⚑</span>
      <div>
        <strong>{title}</strong>
        <ul>
          {flags.map((f, i) => (
            <li key={f.code + i}><span className="lib-flag-code">{FLAG_LABELS[f.code] || f.code}</span> {f.message}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
