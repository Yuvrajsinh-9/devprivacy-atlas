/** Library entries: list with filters/search/paging, and a single entry. */
import { CATEGORY_IDS } from "../services/knowledgeBase.js";
import { badRequest, notFound } from "../middleware/errors.js";

const one = v => (Array.isArray(v) ? v[0] : v);

/** Reads and validates the list query. Throws a 400 for values the API doesn't know. */
export function parseListQuery(kb, query) {
  const category = one(query.category) || undefined;
  if (category && category !== "all" && !CATEGORY_IDS.includes(category)) throw badRequest(`Unknown category "${category}". Use one of: ${CATEGORY_IDS.join(", ")}.`);
  const jurisdiction = (one(query.jurisdiction) || "").toUpperCase() || undefined;
  if (jurisdiction && !kb.jurisdictionIds.has(jurisdiction)) throw badRequest(`Unknown jurisdiction "${jurisdiction}". See GET /api/v1/jurisdictions.`);
  const type = one(query.type) || undefined;
  if (type && !kb.types.includes(type)) throw badRequest(`Unknown type "${type}". Use one of: ${kb.types.join(", ")}.`);
  const q = String(one(query.q) || "").slice(0, 100);
  const page = Math.max(1, Number.parseInt(one(query.page), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(one(query.limit), 10) || 50));
  const flagged = ["1", "true", "yes"].includes(String(one(query.flagged) || "").toLowerCase());
  return { category: category === "all" ? undefined : category, jurisdiction, type, q, page, limit, flagged };
}

export const listEntries = kb => (req, res) => {
  const opts = parseListQuery(kb, req.query);
  res.json({ query: opts, ...kb.list(opts) });
};

export const getEntry = kb => (req, res) => {
  const jurisdiction = (one(req.query.jurisdiction) || "").toUpperCase() || undefined;
  const entry = kb.get(req.params.id, { jurisdiction: jurisdiction && kb.jurisdictionIds.has(jurisdiction) ? jurisdiction : undefined });
  if (!entry) throw notFound(`No entry with id "${req.params.id}".`);
  res.json(entry);
};
