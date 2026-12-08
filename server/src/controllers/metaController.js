/** Health, categories, content flags, quick search and the full site dataset. */
import { notFound } from "../middleware/errors.js";

const one = v => (Array.isArray(v) ? v[0] : v);

export const health = kb => (req, res) => {
  res.json({ status: "ok", builtAt: kb.meta.builtAt, entries: kb.meta.entries, jurisdictions: kb.meta.jurisdictions, sources: kb.meta.sources });
};

export const categories = kb => (req, res) => res.json(kb.categories);

export const flags = kb => (req, res) => {
  res.json(kb.flags({ severity: one(req.query.severity) || undefined, code: one(req.query.code) || undefined }));
};

export const search = kb => (req, res) => {
  const q = String(one(req.query.q) || "").slice(0, 100);
  const limit = Math.min(50, Math.max(1, Number.parseInt(one(req.query.limit), 10) || 10));
  res.json({ q, results: kb.search(q, limit) });
};

/** Everything the existing pages (globe, starter, checklist, compare…) need, in one payload. */
export const dataset = kb => (req, res) => {
  res.set("Cache-Control", "public, max-age=300");
  res.json(kb.dataset);
};

export const listJurisdictions = kb => (req, res) => res.json(kb.jurisdictions);

export const getJurisdiction = kb => (req, res) => {
  const j = kb.jurisdiction(String(req.params.id).toUpperCase());
  if (!j) throw notFound(`No jurisdiction with id "${req.params.id}".`);
  res.json(j);
};
