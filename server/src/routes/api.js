/** /api/v1 routes. Each route maps to one controller function. */
import { Router } from "express";
import { listEntries, getEntry } from "../controllers/entriesController.js";
import { health, categories, flags, search, dataset, listJurisdictions, getJurisdiction } from "../controllers/metaController.js";
import { apiNotFound } from "../middleware/errors.js";

// The data only changes when a new version is deployed, and every deploy starts with an empty
// CDN cache. So the CDN may keep read-only responses for a day (and serve a stale copy for a week
// while it refreshes). Browsers always check back (max-age=0), so a new deploy shows at once.
export const CACHE_DATA = "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800";
const cacheData = (req, res, next) => { res.set("Cache-Control", CACHE_DATA); next(); };
const noStore = (req, res, next) => { res.set("Cache-Control", "no-store"); next(); };

export function apiRouter(kb) {
  const r = Router();
  r.get("/health", noStore, health(kb));     // never cached, so uptime checks reach the function
  r.use(cacheData);                          // everything below is read-only data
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
