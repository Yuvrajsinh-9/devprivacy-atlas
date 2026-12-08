/** Starts the API (and the built site, if present). Settings come from the environment or ../.env. */
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadKnowledgeBase } from "./services/knowledgeBase.js";
import { createApp } from "./app.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const envFile = join(root, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || "127.0.0.1";
const dataDir = resolve(root, process.env.KB_DATA_DIR || "server/data");
const clientDist = resolve(root, process.env.CLIENT_DIST || "client/dist");

const kb = loadKnowledgeBase(dataDir);
const app = createApp(kb, { clientDist });
const server = app.listen(PORT, HOST, () => {
  const { port } = server.address();
  console.log(`DevPrivacy Atlas API on http://${HOST}:${port}/api/v1 (${kb.meta.entries} entries, ${kb.meta.jurisdictions} jurisdictions)`);
  if (existsSync(join(clientDist, "index.html"))) console.log(`Site on http://${HOST}:${port}/`);
});
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.close(() => process.exit(0)));
