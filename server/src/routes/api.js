/** /api/v1 routes. Each route maps to one controller function. */
import { Router } from "express";
import { listEntries, getEntry } from "../controllers/entriesController.js";
import { health, categories, flags, search, dataset, listJurisdictions, getJurisdiction } from "../controllers/metaController.js";
import { apiNotFound } from "../middleware/errors.js";

export function apiRouter(kb) {
  const r = Router();
  r.get("/health", health(kb));
  r.get("/categories", categories(kb));
  r.get("/entries", listEntries(kb));          // ?category=&jurisdiction=&type=&q=&flagged=&page=&limit=
  r.get("/entries/:id", getEntry(kb));         // ?jurisdiction= narrows a reference to one jurisdiction
  r.get("/search", search(kb));                // ?q=&limit=
  r.get("/jurisdictions", listJurisdictions(kb));
  r.get("/jurisdictions/:id", getJurisdiction(kb));
  r.get("/flags", flags(kb));                  // ?severity=&code=
  r.get("/dataset", dataset(kb));              // full dataset for the existing pages
  r.use(apiNotFound);
  return r;
}
