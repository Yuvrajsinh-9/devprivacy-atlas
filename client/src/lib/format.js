/** Formatting helpers shared by the React components (same output as the original pages). */
export const fmtDate = d => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—");

export const CATEGORY_META = {
  laws: { label: "Laws", noun: "law", icon: "§", tone: "accent" },
  regulators: { label: "Regulators", noun: "regulator", icon: "⚖", tone: "info" },
  "data-privacy": { label: "Data Privacy", noun: "privacy reference", icon: "◎", tone: "purple" },
  compliance: { label: "Compliance", noun: "compliance reference", icon: "✓", tone: "ok" }
};

export const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
export const entryHref = (e, jurisdiction) => `#/library/entry/${encodeURIComponent(e.id)}${jurisdiction ? `?j=${jurisdiction}` : ""}`;
export const truncate = (s, n) => (s && s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s || "");

/** Filter labels for entry types, and which types each category holds. */
export const TYPE_LABELS = {
  statute: "Acts / statutes", regulation: "Regulations / rules", directive: "Directives", amendment: "Amendments",
  proposal: "Bills / proposals", regulator: "Regulators", reference: "Topic references", "sector-rule": "Sector rules"
};
export const TYPES_BY_CATEGORY = {
  "": ["statute", "regulation", "directive", "amendment", "proposal", "regulator", "reference", "sector-rule"],
  laws: ["statute", "regulation", "directive", "amendment", "proposal"],
  regulators: ["regulator"],
  "data-privacy": ["reference"],
  compliance: ["reference", "sector-rule"]
};

/** Short names for content-flag codes (the full message comes from the API). */
export const FLAG_LABELS = {
  "date-ambiguity": "Date needs a decision", "scope-ambiguity": "Scope unclear", "no-enacted-date": "No enactment date",
  "not-in-force": "Not binding law yet", "guidance-citation": "Cited to guidance", "no-obligations": "No obligations mapped",
  "no-summary": "No summary in draft", "none-identified": "Gap in coverage", "no-act-link": "No linked act",
  "unresolved-fact": "Unresolved fact", "non-official-evidence": "Non-official evidence", "website-not-own": "Website not the regulator's own",
  "draft-records": "Draft records", "no-evidence-snapshots": "No evidence snapshots"
};

export const RISK_TONE = { high: "danger", medium: "warn", low: "ok" };
