/** Express app: the JSON API under /api/v1 and, when a client build exists, the React site. */
import express from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { apiRouter } from "./routes/api.js";
import { apiNotFound, errorHandler } from "./middleware/errors.js";

export function createApp(kb, { clientDist } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.use("/api/v1", apiRouter(kb));
  app.use("/api", apiNotFound); // unknown API versions or paths: JSON 404, not an HTML page

  // Serve the built React site (npm run build). In development Vite serves it instead.
  if (clientDist && existsSync(join(clientDist, "index.html"))) {
    app.use(express.static(clientDist, { index: "index.html", maxAge: "1h" }));
    // The site routes with #hash URLs, so any other GET can return the app shell.
    app.use((req, res, next) => (req.method === "GET" && !req.path.startsWith("/api/") ? res.sendFile(join(clientDist, "index.html")) : next()));
  }

  app.use(errorHandler);
  return app;
}
