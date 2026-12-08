#!/usr/bin/env node
/**
 * `npm run dev` — starts the API (node --watch, port 3001) and the Vite dev server (port 5173,
 * which proxies /api to the API) together. Ctrl+C stops both.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const vite = join(dirname(createRequire(join(root, "client", "package.json")).resolve("vite/package.json")), "bin", "vite.js");

const tasks = [
  { tag: "\x1b[36m[api]\x1b[0m ", cwd: join(root, "server"), args: ["--watch-path=src", "--watch-path=data", "src/index.js"] },
  { tag: "\x1b[35m[web]\x1b[0m ", cwd: join(root, "client"), args: [vite] }
];

let stopping = false;
const procs = tasks.map(t => {
  const p = spawn(process.execPath, t.args, { cwd: t.cwd, env: process.env, stdio: ["ignore", "pipe", "pipe"] });
  const pipe = stream => chunk => stream.write(String(chunk).replace(/^(?=.)/gm, t.tag));
  p.stdout.on("data", pipe(process.stdout));
  p.stderr.on("data", pipe(process.stderr));
  p.on("exit", code => { if (!stopping) { console.error(`${t.tag}stopped (exit code ${code}); shutting down.`); stop(code || 1); } });
  return p;
});

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const p of procs) p.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300);
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
