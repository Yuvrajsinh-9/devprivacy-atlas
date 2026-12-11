# Ten more countries — design (draft, 11 Dec 2026)

## Why
Users want the atlas to cover more of the countries IT and software teams deal with. The site covers
22 jurisdictions today. This adds ten: Switzerland, New Zealand, Argentina and Indonesia (asked for by
name), plus Mexico, Chile, Israel, Turkey, Vietnam and the Philippines (picked on 11 Dec 2026 as large
markets or IT hubs with recent law changes). Result: 32 jurisdictions.

## Goals
- Each new country gets the same full profile as the existing 22:
  - laws and regulator;
  - all 17 topics (scope, consent, notice, user requests, breach, security, vendors, DPIA, DPO, transfers,
    retention, children, sensitive data, tracking, registration, local representative, penalties);
  - rights, comparison-table values, situation rules, timeline, verification log.
- Each country appears everywhere a country appears today: explorer cards and filters, globe, grid view,
  compare, checklist, Library (acts, regulators, topic tables), country page, API.
- Everything is tested: server tests, the full site test suite, and a check of the running site.

## Non-goals / anti-goals
- No misleading information:
  - every fact comes from an official source (Tier 1 law text or Tier 2 regulator or ministry pages);
  - law firms, news and trackers are leads only and are never cited;
  - anything that can't be confirmed officially is left out, or logged as an open question;
  - nothing is presented as legal advice.
- Only IT and software information, in the same plain style as the existing records.
- New records are labelled "Draft · pending review", like all the others.
- No change to how the site works: no new pages, routes or dependencies.
- No change to the existing 22 records.

## Approaches considered
1. **Full profiles in the existing format** (chosen). Same data model as the 22, so every view works
   without new code.
2. **Light profiles** (laws and regulator only). Faster, but leaves empty rows in the compare table and
   checklist and reads as incomplete.
3. **Facts from trackers or law-firm guides.** Fast but breaks the official-sources-only rule.

## Design
1. **Research.** One research agent per country works from official sources only. Each writes a draft
   record in the existing format, plus verification rows dated 11 Dec 2026 and a list of what it could
   not confirm. I then check each draft (format, citations, URLs and the riskiest facts) before adding it.
2. **Data.**
   - New file `knowledge-base/draft/jurisdictions-d.js` holds the ten records:
     - drafted 11 Dec 2026, next review 11 Mar 2027;
     - regions: Switzerland and Turkey in Europe; Mexico, Chile and Argentina in the Americas;
       Israel in Middle East & Africa; Indonesia, Vietnam, the Philippines and New Zealand in Asia-Pacific.
   - Their sources go in `sources.js` and their checks in `verification.js`.
   - The build script reads the new file, and the dataset date becomes 11 Dec 2026.
3. **Maps.**
   - The globe gets the ten countries' map codes.
   - The grid view gets ten tile positions near their neighbours: CH, TR and IL by the EU and Gulf tiles;
     MX under the US; CL and AR under Brazil (a sixth grid row); VN and PH under China and Korea; ID by
     Singapore; NZ by Australia.
4. **Tests.**
   - New server tests: each new country has its regulator, all 17 topics (each cited or confirmed as
     "none"), a cited timeline, no uncited statements and no warning flags.
   - Counts in the tests change from 22 to 32, and the source and entry totals are updated.
   - The site suite also opens each new country page and checks the globe and grid show 32.
   - Then a check of the built site in the browser.
5. **Docs.** README counts and the file list are updated.

## Left to the builder
- Exact wording of each record, within the rules above.
- Which situation rules and timeline events each country needs.
- Any open questions found in research go into the verification log as open questions. They are not
  guessed.
