# Privacy Law Atlas

A website that explains data protection law country by country **for software, IT and corporate teams**. You pick a country and see its laws, regulators, deadlines and rules, each paired with what developers, cloud, data, security and internal IT teams have to build. Every claim links to an **official source**, shows a **source tier** (how authoritative the source is), and has a **last-verified / next-review** date.

> General information, not legal advice. All 22 seed records are **AI-assisted drafts** and are labelled *Draft · pending review*. A legal researcher must check each one against the primary law before it can be marked *Verified*.

### Source-check pass (4 Dec 2026)
46 facts flagged as uncertain (recent dates, amendments, penalties) were checked against official sources by automated research: **25 confirmed, 18 corrected, 3 still open**. Results are in `js/data/verification.js` and show as a *Verification log* on each country page. The 3 open items are: whether India's Data Protection Board members have been appointed, whether Australia's Children's Online Privacy Code was registered by 10 Dec 2026, and whether the UAE has issued its PDPL Executive Regulations. This is not a legal review.

## Run it

Open `index.html` in a browser. There is no build step and no server is needed. The globe loads d3, topojson-client and Natural Earth borders from the jsDelivr CDN, so it needs an internet connection. Offline, the explorer falls back to the tile grid. To run it as a local site instead:

```bash
python3 -m http.server 8765
```

## What's in this build

| Page | Route | What it does |
|---|---|---|
| Global explorer | `#/` | Interactive 3D globe: drag to rotate, scroll or +/− to zoom, click any country (or type one in "Fly to") to see its law in a side panel. EU/EEA members open the EU record, and the 5 covered US states can be clicked. Filters by region and status. Below the map, a **Countries / Law files** switch shows either the country cards with key facts or all 59 law files (searchable, filtered by region); `#/?list=laws` opens the law files directly. A tile-grid view remains available and is used automatically if the globe can't load |
| Country profile | `#/j/IN` | Incident clock and DSAR deadline in the header, scope ("does it reach your software?"), laws and privacy documents, regulators, rules with citations and a "What IT builds" box under each, user rights your product must support, sector rules for software teams, amendment timeline and sources. Exports to JSON or print |
| Law file | `#/law/IN/dpdp-act` | One scroll-animated page per law: does it reach your systems, what the law says next to what IT builds (filter by Web & SaaS, Mobile, Cloud, Data & AI, Security, HR & internal IT), deadlines, key dates, penalties and a checklist you can tick off and download. Opened from the Explorer's law files, country pages, the globe panel, the compliance starter and search. The old `#/laws` link redirects to the Explorer's law files |
| Compliance starter | `#/starter` | You pick where your company and users are, your product type (SaaS, e-commerce, health-tech, fintech, EdTech, ad-tech, IT services, internal IT/HR), data types and what your systems do. It shows which laws apply and why (with sources), an IT checklist with engineering owner, risk and evidence, transfer rules and regulators. Exports to JSON, CSV or print, or turns your answers into a task checklist |
| Checklist | `#/checklist?s=launch&j=IN,UK` | A step-by-step task checklist for the work in front of you. Pick one or more situations (launching a feature, adding a vendor, moving cloud regions, a security incident, a data request, analytics and SDKs, AI and profiling, a new country, HR and internal IT systems, an annual review), the countries involved, your team and any special data (children, sensitive, data abroad, employee). It gives the steps grouped by when to do them, each country's requirement with its deadline and citation, the build tasks and evidence to keep, extra sector rules, regulators to notify for incidents and upcoming law dates. Ticks are saved in the browser, the address keeps your choices so the list can be shared, and it exports to CSV, Markdown or print. Country profiles, Compare and the starter link into it |
| Compare | `#/compare?ids=EU,UK,IN` | Compares 2–5 countries in a summary or detailed view, with a rights matrix and CSV export |
| Regulators | `#/regulators` | Where incidents are reported and complaints go: each regulator with its jurisdiction's incident clock and complaint links |
| Change feed | `#/changes` | Upcoming and past amendments and go-live dates, tagged and filterable by IT area (cookies, transfers & cloud, security, AI, children, sensitive data, DSAR, HR, governance, fines) |
| Method | `#/method` | Source tiers, review workflow, data model, AI policy, and a download of the whole dataset (stands in for an API) |

**Coverage, 22 countries and regions:** EU, Germany (one EU member state with its own extra rules), UK, India, US federal plus California, Colorado, Virginia, Connecticut and Texas, Canada, Brazil, Japan, South Korea, Singapore, Australia, UAE, Saudi Arabia, Nigeria, Kenya, South Africa, China.

## Files

```
index.html             app shell, persistent disclaimer bar
css/styles.css         design tokens, light + dark themes, print styles for briefs
js/data/sources.js     source registry (tier, publisher, URL, retrieved date, hash slot)
js/data/jurisdictions-{a,b,c}.js   jurisdiction records (normalized model)
js/data/verification.js  source-check log (confirmed / corrected / unresolved, with evidence URLs)
js/data/taxonomy.js    requirement topics → checklist controls, sectors, data types
js/globe.js            interactive globe (d3 orthographic projection, country → jurisdiction mapping)
js/lawdoc.js           Law files: the law-file list used by the Explorer and the scroll-animated law pages
js/checklist.js        Checklist page: situations, steps and team filters, built on the jurisdiction records
js/engine.js           rules for when each law applies, with the reasons and sources behind each result
js/app.js              pages and navigation
db/schema.sql          PostgreSQL + pgvector schema for the production version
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
3. Move the front end to Next.js: each country page becomes its own SEO page, and `/api/v1/*` serves the same JSON format this build exports.
4. Add monitoring: scheduled scans of official sites (detecting changes via hashes, sitemaps and RSS), with AI research such as Perplexity Sonar or deep-research agents producing **leads only**. Every lead becomes a `change_proposal` and needs a Tier 1 or 2 source before a reviewer can approve it.
5. Add a Q&A assistant that answers only from approved, article-level chunks of the legal text, and checks that every sentence has a citation.
6. Expand to more countries in waves, starting where users actually operate.
