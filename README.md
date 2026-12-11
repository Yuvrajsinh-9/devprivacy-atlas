# DevPrivacy Atlas

A website that explains data protection law country by country **for software, IT and corporate teams**. You pick a country and see its laws, regulators, deadlines and rules, each paired with what developers, cloud, data, security and internal IT teams have to build. Every claim links to an **official source**, shows a **source tier** (how authoritative the source is), and has a **last-verified / next-review** date.

> General information, not legal advice. All 22 seed records are **AI-assisted drafts** and are labelled *Draft · pending review*. A legal researcher must check each one against the primary law before it can be marked *Verified*.

### Source-check pass (4 Dec 2026)
46 facts flagged as uncertain (recent dates, amendments, penalties) were checked against official sources by automated research: **25 confirmed, 18 corrected, 3 still open**. Results are in `knowledge-base/draft/verification.js` and show as a *Verification log* on each country page. The 3 open items are: whether India's Data Protection Board members have been appointed, whether Australia's Children's Online Privacy Code was registered by 10 Dec 2026, and whether the UAE has issued its PDPL Executive Regulations. This is not a legal review.

## Run it

React front end (`client/`) + Node.js API (`server/`). Needs **Node.js 22 or newer**.

```bash
npm install            # installs all three workspaces: server, client, tests
npm run kb:build       # draft knowledge base → server/data/*.json + docs/content-flags.md
npm run dev            # API on :3001 and the React dev server on :5173 (proxies /api)
```

Open http://localhost:5173. For a production-style run, build the React app and let the API serve it:

```bash
npm run build          # kb:build + vite build → client/dist
npm start              # http://127.0.0.1:3001 serves the site and /api/v1
```

Settings are optional; copy `.env.example` to `.env` to change them (`PORT`, `HOST`, `KB_DATA_DIR`, `CLIENT_DIST`, `VITE_API_PROXY`). The globe loads d3, topojson-client and Natural Earth borders from the jsDelivr CDN, so it needs an internet connection; offline, the explorer falls back to the tile grid.

## API

All responses are JSON. Base path `/api/v1`.

| Endpoint | What it returns |
|---|---|
| `GET /health` | status, dataset date, entry / jurisdiction / source counts |
| `GET /categories` | the four categories (Laws, Regulators, Data Privacy, Compliance) with counts |
| `GET /entries` | list, search and filter: `category`, `jurisdiction` (e.g. `IN`, `US-CA`), `type`, `q`, `flagged=1`, `page`, `limit` (≤200). Includes facet counts per category, type and region |
| `GET /entries/:id` | one entry with all obligations and citations, plus related entries. `?jurisdiction=UK` narrows a topic reference to one country |
| `GET /search?q=` | quick search across every category (≤50 results) |
| `GET /jurisdictions` | the 32 jurisdictions with law and regulator counts |
| `GET /jurisdictions/:id` | one jurisdiction record and its library entries |
| `GET /flags` | content flags raised while building the knowledge base (`severity`, `code` filters) |
| `GET /dataset` | the full dataset the explorer, starter, checklist, compare and law-file pages use |

Bad parameters return `400`, unknown ids and routes `404`, always as `{ error, message }`.

## Knowledge base

The draft knowledge base lives in `knowledge-base/draft/` (the same records the static site used). `npm run kb:build` turns it into:

- `server/data/atlas.json`: the full dataset for the existing pages;
- `server/data/library.json`: 126 structured entries (58 laws, 32 regulators, 8 data-privacy topics, 28 compliance entries). Each has a name, jurisdiction, year enacted, summary, key obligations for companies and a citation to an official source;
- `docs/content-flags.md`: everything that is ambiguous or lacks a verifiable source. The build flags these instead of guessing, and the Library shows them as ⚑ flags.

## Run the tests

```bash
npm test               # API tests, client build, then browser tests
npm run test:api       # API only (node:test, no browser)
npm run test:site      # browser tests against the built site (run `npm run build` first)
```

The browser tests start the real Node server and open the site in Chromium. They check every page, filter, export and link, that all 22 country pages and 59 law files open, the Library and its API, and that no page scrolls sideways from phone (375 px) to wide desktop (1440 px). They need internet access (CDN map libraries and fonts) and end with "All checks passed" or a list of what failed. Playwright's Chromium is used if installed (`npx playwright install chromium`), otherwise your Google Chrome.

## What's in this build

| Page | Route | What it does |
|---|---|---|
| Knowledge library | `#/library` | Every act, regulator, data-privacy topic and compliance rule in one place: category tabs, search, jurisdiction and type filters, and a "needs checking" filter for flagged content. Each card shows jurisdiction, year enacted, status, a summary, key obligations and an official citation. Entry pages (`#/library/entry/law-in-dpdp-act`) show obligations grouped by area with a source on each, penalties, review dates and related entries; topic pages compare the rule in all 22 jurisdictions. Served by the Node API |
| Global explorer | `#/` | Interactive 3D globe: drag to rotate, scroll or +/− to zoom, click any country (or type one in "Fly to") to see its law in a side panel. EU/EEA members open the EU record, and the 5 covered US states can be clicked. Filters by region and status. Below the map, a **Countries / Law files** switch shows either the country cards with key facts or all 59 law files (searchable, filtered by region); `#/?list=laws` opens the law files directly. A tile-grid view remains available and is used automatically if the globe can't load |
| Country profile | `#/j/IN` | Incident clock and DSAR deadline in the header, scope ("does it reach your software?"), laws and privacy documents, regulators, rules with citations and a "What IT builds" box under each, user rights your product must support, sector rules for software teams, amendment timeline and sources. Exports to JSON or print |
| Law file | `#/law/IN/dpdp-act` | One scroll-animated page per law: does it reach your systems, what the law says next to what IT builds (filter by Web & SaaS, Mobile, Cloud, Data & AI, Security, HR & internal IT), deadlines, key dates, penalties and a checklist you can tick off and download. Opened from the Explorer's law files, country pages, the globe panel, the compliance starter and search. The old `#/laws` link redirects to the Explorer's law files |
| Compliance starter | `#/starter` | You pick where your company and users are, your product type (SaaS, e-commerce, health-tech, fintech, EdTech, ad-tech, IT services, internal IT/HR), data types and what your systems do. It shows which laws apply and why (with sources), an IT checklist with engineering owner, risk and evidence, transfer rules and regulators. Exports to JSON, CSV or print, or turns your answers into a task checklist |
| Checklist | `#/checklist?s=launch&j=IN,UK` | A step-by-step task checklist for the work in front of you. Pick one or more situations (launching a feature, adding a vendor, moving cloud regions, a security incident, a data request, analytics and SDKs, AI and profiling, a new country, HR and internal IT systems, an annual review), the countries involved, your team and any special data (children, sensitive, data abroad, employee). It gives the steps grouped by when to do them, each country's requirement with its deadline and citation, the build tasks and evidence to keep, extra sector rules, regulators to notify for incidents and upcoming law dates. Ticks are saved in the browser, the address keeps your choices so the list can be shared, and it exports to CSV, Markdown or print. Country profiles, Compare and the starter link into it |
| Compare | `#/compare?ids=EU,UK,IN` | Compares 2–5 countries in a summary or detailed view, with a rights matrix and CSV export |
| Regulators | `#/regulators` | Where incidents are reported and complaints go: each regulator with its jurisdiction's incident clock and complaint links |
| Change feed | `#/changes` | Upcoming and past amendments and go-live dates, tagged and filterable by IT area (cookies, transfers & cloud, security, AI, children, sensitive data, DSAR, HR, governance, fines) |
| Method | `#/method` | Source tiers, review workflow, data model, AI policy, and a download of the whole dataset |

**Coverage, 22 countries and regions:** EU, Germany (one EU member state with its own extra rules), UK, India, US federal plus California, Colorado, Virginia, Connecticut and Texas, Canada, Brazil, Japan, South Korea, Singapore, Australia, UAE, Saudi Arabia, Nigeria, Kenya, South Africa, China.

## Files

```
package.json                      npm workspaces (server, client, tests) and the top-level scripts
vercel.json                       Vercel build, CDN output, API rewrite and headers
api/index.js                      Vercel serverless function wrapping the Express API
.env.example                      optional settings for the API and the Vite proxy
scripts/dev.mjs                   `npm run dev`: API and React dev server together

knowledge-base/draft/             the draft knowledge base: sources, jurisdictions-{a,b,c,d}, verification log, taxonomy
docs/content-flags.md             generated: ambiguous or unsourced content, flagged instead of guessed

server/scripts/build-kb.mjs       draft knowledge base → server/data/atlas.json + library.json + flags report
server/src/index.js               starts the API (and serves client/dist when built)
server/src/app.js                 Express app: security headers, /api/v1, static site, error handling
server/src/routes/api.js          API routes
server/src/controllers/           entries (list, search, filter, get) and meta (health, categories, flags, dataset…)
server/src/services/knowledgeBase.js   in-memory queries over the knowledge base
server/src/middleware/errors.js   400 / 404 / 500 as JSON
server/test/api.test.js           API tests (node:test)

client/index.html                 app shell (fonts, theme before first paint, d3 + topojson CDN scripts)
client/src/App.jsx                loads the dataset, routes #hash URLs, renders header, page and footer
client/src/components/            SiteHeader, SiteSearch, ThemeToggle, SiteFooter, LegacyView
client/src/components/library/    reusable cards and parts: ActCard, RegulatorCard, ReferenceCard, SectorRuleCard,
                                  CardShell, EntryCard, Citation, Chips, ObligationList, JurisdictionTable, FlagCallout, Feedback
client/src/pages/                 LibraryPage, EntryPage
client/src/lib/                   api client, hash router, legacy boot, formatting helpers
client/src/styles/site.css        design tokens, light + dark themes, print styles (unchanged design)
client/src/styles/library.css     Library styles, built only from the same tokens
client/public/DevPrivacy-Atlas-Architecture-Review.pdf   architecture review, served at the site root
client/public/legacy/             the existing pages (explorer + globe, profiles, law files, starter, checklist,
                                  compare, regulators, change feed, method), mounted by React through LegacyView

db/schema.sql                     PostgreSQL + pgvector schema for a later database-backed version
tests/run.mjs                     browser test runner: starts the Node app, runs both test scripts
tests/site-tests.js               component tests: every page, filter, export, link, the Library and the API
tests/width-check.js              layout check: no sideways scrolling or hidden menu links
```

## Deploying (Vercel)

Live at https://devprivacy-atlas.vercel.app. `vercel.json` sets everything up:

- install with `npm ci`, build with `npm run build` (knowledge base JSON + React app);
- serve `client/dist` from Vercel's CDN;
- run the API as one serverless function, [api/index.js](api/index.js) (the same Express app as `npm start`). Every `/api/*` request is rewritten to it, and `server/data` is shipped with it;
- run that function in Mumbai (`"regions": ["bom1"]`), next to the main audience. Read-only API responses carry `s-maxage=86400`, so Vercel's CDN answers repeat requests itself. The data only changes with a deploy, and each deploy starts with an empty cache. `/api/v1/health` and all errors are `no-store`.

Pushes to GitHub don't deploy automatically (`git.deploymentEnabled: false`). Deploy with the Vercel CLI:

```bash
vercel deploy --prod
```

After a deploy, run the browser tests against the live site:

```bash
TEST_URL=https://devprivacy-atlas.vercel.app npm run test:site
```

## How the two plans were reconciled

| Area | My first plan | Your research script | What was built / adjusted |
|---|---|---|---|
| Product framing | Country encyclopedia with a map | A platform that tells you which laws apply to your situation, not a generic encyclopedia | **Script wins.** The compliance starter is the main feature, and each country page shows **scope before obligations** |
| Data model | Same fields for every country | 10 related tables (Jurisdiction, Law, Amendment, Regulator, Requirement, Right, Cross-border, Sector, Source, Checklist) | **Script wins.** A requirement is one country × one topic, so one change updates every page that uses it |
| Source tiers | 3 tiers | 4 tiers, with the tier shown beside every claim | **Script wins.** The T1–T4 badge appears on every citation |
| Perplexity / deep research | Perplexity Sonar to find changes | Not mentioned | **Kept, but limited.** AI research only finds *leads* (Tier 4) that feed a review queue. It is never cited |
| Applicability | Not covered | Rules engine with a list of reasons for each result | **Built.** Each law's coverage rules are written into the data, including US state thresholds |
| Freshness | "Last verified" date | Last reviewed + next review due, as main UI elements | Both shown. Records stay **Draft** until a reviewer approves them |
| Evidence | Not covered | Saved copies of raw source files, with hashes | Space for retrieval dates and hashes in the source registry, and a matching table in `schema.sql` |
| Launch set | ~15 countries | 15–25, including US states, Nigeria and Kenya | 22, following the script's list |
| Comparison, regulators, change feed | Compare + change feed | Compare 2–5, regulator directory, change feed, API/exports | All built. The dataset JSON download stands in for the API |
| UK vs EU | Flagged as separate | Separate laws, linked by "shared origin" | Modelled that way, and **updated for the Data (Use and Access) Act 2025**, which the script didn't mention |
| India | DPDP 2023 | DPDP Act + Rules (Nov 2025) | Added the **phased start dates**: Board immediately, Consent Managers at 12 months, main duties at 18 months |
| Things the script missed | — | — | DOJ rule on sending US sensitive data to countries of concern (2025), Bill C-27 lapsing in Canada (Jan 2025), Connecticut's 2025 amendments, Australia's 2024 reforms (deadline 10 Dec 2026), China's 2024–26 cross-border and incident-reporting rules |

## Path to production

1. Load this seed data into Postgres (`db/schema.sql`) and build an admin screen where reviewers approve or edit change proposals.
2. Have legal researchers verify the 10 most important countries against primary sources. Only then switch their status from `draft` to `verified`.
3. ~~Serve the knowledge base from an API~~ (done: `/api/v1`, Node.js). Next, render country and library pages on the server so each one is its own SEO page.
4. Add monitoring: scheduled scans of official sites (detecting changes via hashes, sitemaps and RSS), with AI research such as Perplexity Sonar or deep-research agents producing **leads only**. Every lead becomes a `change_proposal` and needs a Tier 1 or 2 source before a reviewer can approve it.
5. Add a Q&A assistant that answers only from approved, article-level chunks of the legal text, and checks that every sentence has a citation.
6. Expand to more countries in waves, starting where users actually operate.
