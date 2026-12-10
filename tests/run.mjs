// Runs the site tests in a real browser:
//   1. every page, filter, export and link (site-tests.js) at desktop size;
//   2. sideways scrolling and hidden menu links (width-check.js) from phone to wide desktop.
// By default it starts the Node server (API + built React app) on a free port:
//   npm run build && npm run test:site        (or `npm test` for API tests + build + site)
// Set TEST_URL to test a deployed site instead, e.g. TEST_URL=https://devprivacy-atlas.vercel.app npm run test:site
// The site loads d3, map data and fonts from CDNs, so this needs internet access.

import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { loadKnowledgeBase } from "../server/src/services/knowledgeBase.js";
import { createApp } from "../server/src/app.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..");
const clientDist = join(root, "client", "dist");
const WIDTHS = [375, 768, 1024, 1280, 1440];
// The test scripts are evaluated in the page (not added as <script> tags, so they never show up in the page's HTML).
const SITE_TESTS = await readFile(join(here, "site-tests.js"), "utf8");
const WIDTH_CHECK = await readFile(join(here, "width-check.js"), "utf8");

let server = null, url;
if (process.env.TEST_URL) {
  url = process.env.TEST_URL.replace(/\/*$/, "/");
  console.log(`Testing ${url}`);
} else {
  if (!existsSync(join(clientDist, "index.html"))) {
    console.error("No built site in client/dist. Run `npm run build` first (or `npm test`, which builds it).");
    process.exit(1);
  }
  server = createServer(createApp(loadKnowledgeBase(join(root, "server", "data")), { clientDist }));
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${server.address().port}/`;
}

// Use Playwright's own Chromium if it is installed, otherwise the local Google Chrome.
async function launch() {
  try { return await chromium.launch(); }
  catch (e) {
    if (!/Executable doesn't exist|install/i.test(String(e))) throw e;
    return chromium.launch({ channel: "chrome" });
  }
}

async function openSite(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(url + "#/", { waitUntil: "load" });
  await page.waitForSelector("#app h1");
  return { page, errors };
}

const browser = await launch();
let failed = 0;
try {
  // 1. Component tests
  const { page, errors } = await openSite(browser, 1280);
  let r;
  try { r = await page.evaluate(SITE_TESTS); }
  catch (e) { r = { total: 0, passed: 0, failed: [`the test script stopped: ${String(e.message).split("\n")[0]}`] }; }
  console.log(`Site tests: ${r.passed} of ${r.total} passed`);
  for (const f of r.failed) console.log(`  ✗ ${f}`);
  failed += r.failed.length;
  if (errors.length) { console.log(`  ✗ page errors: ${errors.join(" | ")}`); failed += errors.length; }
  await page.close();

  // 2. Width checks
  for (const w of WIDTHS) {
    const { page } = await openSite(browser, w);
    const { bad } = await page.evaluate(WIDTH_CHECK);
    console.log(`Width ${w}px: ${bad.length ? bad.length + " problem(s)" : "no sideways scrolling or hidden menu links"}`);
    for (const b of bad) console.log(`  ✗ ${b}`);
    failed += bad.length;
    await page.close();
  }
} finally {
  await browser.close();
  if (server) server.close();
}

console.log(failed ? `\n${failed} problem(s) found.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
