/**
 * Vercel serverless function: the same Express API that `npm start` runs, without the static
 * site (Vercel serves client/dist from its CDN). vercel.json rewrites every /api/* request here,
 * and `includeFiles` ships server/data with the function.
 */
import { join } from "node:path";
import { loadKnowledgeBase } from "../server/src/services/knowledgeBase.js";
import { createApp } from "../server/src/app.js";

const app = createApp(loadKnowledgeBase(join(process.cwd(), "server", "data")));

export default function handler(req, res) {
  // The rewrite /api/:path* → /api adds ?path=<rest>. Drop that parameter, and restore the original
  // path if the request arrives as /api?path=… (Vercel normally keeps the original path).
  const url = new URL(req.url, "http://localhost");
  const injected = url.searchParams.get("path");
  if (injected !== null && (url.pathname === "/api" || url.pathname === `/api/${injected}`)) {
    url.searchParams.delete("path");
    req.url = `/api/${injected}${url.search}`;
  }
  return app(req, res);
}
