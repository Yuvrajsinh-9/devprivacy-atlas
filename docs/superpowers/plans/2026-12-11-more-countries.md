# Ten More Countries Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add full, officially sourced profiles for Switzerland, New Zealand, Argentina, Indonesia, Mexico,
Chile, Israel, Turkey, Vietnam and the Philippines, taking the atlas from 22 to 32 jurisdictions, with every
view and test updated.

**Architecture:**
- **Records:** the ten go into a new draft file, `knowledge-base/draft/jurisdictions-d.js`, using the
  existing record model. `npm run kb:build` turns them into `server/data/atlas.json` and `library.json`.
- **Maps:** the globe and grid views need only lookup entries: an ISO numeric code for the globe and a
  [row, col] position for the grid.
- **Research input:** ten research agents write draft records to the scratchpad; each draft is reviewed
  before it is copied in.

**Tech Stack:** plain JS data files, Node build script, node:test, Playwright site suite (`tests/run.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-11-more-countries-design.md`

## Global Constraints
- Facts are cited to Tier 1 (law text) or Tier 2 (regulator or ministry) sources only. Trackers, law firms
  and news are never cited.
- Anything not officially confirmed is left out, or goes in the verification log as `unresolved`.
- Records stay "Draft · pending review": `review: DRAFT()` with drafted `2026-12-11`, nextDue `2027-03-11`.
- IT and software information only, in plain style. General information, not legal advice.
- The existing 22 records are not changed.
- No new pages, routes or dependencies.
- Regions: CH, TR in Europe; MX, CL, AR in the Americas; IL in Middle East & Africa; ID, VN, PH, NZ in
  Asia-Pacific.
- Grid positions, as [row, col]:

  | Code | Position |
  |---|---|
  | CH | [2,6] |
  | TR | [2,7] |
  | IL | [3,6] |
  | MX | [4,2] |
  | CL | [6,2] |
  | AR | [6,3] |
  | VN | [3,10] |
  | PH | [3,11] |
  | ID | [4,11] |
  | NZ | [5,12] |

- Globe ISO numeric codes:

  | Code | Number |
  |---|---|
  | CH | 756 |
  | NZ | 554 |
  | AR | 032 |
  | ID | 360 |
  | MX | 484 |
  | CL | 152 |
  | IL | 376 |
  | TR | 792 |
  | VN | 704 |
  | PH | 608 |

- Dataset date `BUILT = "2026-12-11"`.
- Work in the main checkout, as in earlier rounds. Nothing is committed, pushed or deployed until the user
  says so (standing rule).

## Review Focus
1. **Two grid tiles share a cell:** one would hide the other. Every tile must sit in its own cell (Task 2
   test).
2. **A future start date shown as "in force":** for example, a law that applies from 2027 marked in force.
   Any new law whose `effective` date is after 2026-12-11 must not have status `in-force` (Task 1 test).
3. **A citation to a source id that doesn't exist, or to a Tier 3/4 source:** the first shows a "missing
   source" warning, the second breaks the official-only rule. Every new source must be Tier 1 or 2, and no
   new entry may carry a warn or danger flag (Task 1 tests).
4. **A new country on the globe opens the wrong record or "not covered":** flying to each one must open its
   own panel (Task 2 test).
5. **Phone layout with 32 chips and a sixth grid row:** nothing should overflow or overlap at 375 px
   (Task 3 browser check).

---

### Task 1: The ten country records

**Files:**
- Create: `knowledge-base/draft/jurisdictions-d.js` (header comment and helpers copied from
  `jurisdictions-c.js`; its own `DRAFT` with drafted `2026-12-11`, nextDue `2027-03-11`)
- Modify: `knowledge-base/draft/sources.js`: the new `S(...)` lines, in a block per country.
- Modify: `knowledge-base/draft/verification.js`: a `CH: [...]` (etc.) block per country, each row with
  `checked: "2026-12-11"`.
- Modify: `server/scripts/build-kb.mjs:23-24`
  - add `"jurisdictions-d"` to `FILES` after `"jurisdictions-c"`;
  - set `BUILT = "2026-12-11"` and update its comment.
- Test: `server/test/content.test.js`

**Interfaces:**
- Consumes: research drafts at `/private/tmp/claude-501/s/792587861838/scratchpad/countries/<ID>.js`
  (sections `// SOURCES`, `// RECORD`, `// VERIFY`, `// NOTES`).
- Produces: `atlas.J` entries with ids `CH NZ AR ID MX CL IL TR VN PH`, used by Task 2.

- [ ] **Step 1: Review each research draft before using it**
  - Check the format.
  - Every URL answers: `curl -sIL -o /dev/null -w "%{http_code}"`, headers only, nothing saved.
  - Spot-check the riskiest facts (start dates, fines, the regulator's name) against the cited page.
  - Drop any statement the draft's NOTES marks as unconfirmed.

- [ ] **Step 2: Write the failing tests** in `server/test/content.test.js`, using
  `NEW = ["CH","NZ","AR","ID","MX","CL","IL","TR","VN","PH"]` and the existing `jur` and `lib` helpers.
  - `"ten new countries have full, cited profiles"`, for each id:
    - `jur(id)` exists;
    - `laws.length >= 1` and `regulators.length >= 1`;
    - every TOPICS key is `null`, or has `text` and a `cite.src` that is in `atlas.SOURCES`;
    - `timeline.length >= 3`, and every event `src` is in `atlas.SOURCES`;
    - `review.status === "draft"` and `review.drafted === "2026-12-11"`;
    - `atlas.VERIFY[id].length >= 2`.
  - `"new countries cite only official sources (Tier 1 or 2)"`: every source id cited by a new record
    (topics, laws, timeline, sector) has `tier` 1 or 2.
  - `"no new law is shown in force before it applies"`: for each law of a new country with
    `effective > "2026-12-11"`, `status !== "in-force"`.
  - `"new countries' library entries carry no warn or danger flags"`:
    - covers entries with `jurisdiction.id` in NEW;
    - no flag has `severity` `warn` or `danger`, except `unresolved-fact` (an open question that is
      deliberately shown);
    - no topic entry's `uncited-statement` message names a new country.

- [ ] **Step 3: Run them and see them fail**
  Run: `cd server && node --test test/content.test.js`
  Expected: the four new tests FAIL (`jur("CH")` is undefined).

- [ ] **Step 4: Add the records, sources and verification rows, and update `FILES` and `BUILT`**, then run
  `npm run kb:build`.

- [ ] **Step 5: Run the server tests**
  Run: `cd server && node --test test/`
  Expected:
  - the content tests PASS;
  - `api.test.js` fails only on its counts (22 jurisdictions, 89 sources). Update those to 32 and the new
    source total, then everything PASSES.
  - If a new warn flag appears, fix the record (missing cite, regulator URL not its own site); never relax
    the test.

### Task 2: Globe, grid and site tests

**Files:**
- Modify: `client/public/legacy/globe.js:15-16`: add the ten codes to `NUM`.
- Modify: `knowledge-base/draft/taxonomy.js` `ATLAS.GRID`: add the ten positions.
- Modify: `client/src/styles/site.css:187`: `grid-template-rows: repeat(6, auto)`.
- Modify: `client/public/legacy/app.js:17` `SHORT`, only if a name needs a short label (default is the
  ISO code; none expected).
- Test: `tests/site-tests.js`

**Interfaces:**
- Consumes: the ten `atlas.J` records from Task 1 (`name` is used in the globe panel title).

- [ ] **Step 1: Write the failing site checks** in `tests/site-tests.js` (Explorer section):
  - `"fly to each new country opens its own record"`:
    - for each pair `[map name, id]`: Switzerland/CH, New Zealand/NZ, Argentina/AR, Indonesia/ID,
      Mexico/MX, Chile/CL, Israel/IL, Turkey/TR, Vietnam/VN, Philippines/PH;
    - set `#flyQ`, submit, wait 1000 ms;
    - assert `#globePanel h3` includes `A.J.find(j => j.id === id).name`.
  - `"grid tiles each have their own cell"`: the set of `gridRow + "/" + gridColumn` over
    `#tilemap .tile` has size 32.
  - Change every hard-coded `22` that means the jurisdiction count to `32`:
    - cards, globe chips, grid tiles, dimmed tiles, checklist key rows;
    - "all 22 country pages open";
    - topic coverage, topic compare rows.
  - The law-file count, the Library stats `"126,22,89"` and the footer
    `"22 jurisdictions · 89 sources · dataset built 10 Dec 2026"` get their new values from the built
    `atlas.json` and `library.json`: entries, jurisdictions, sources, built 11 Dec 2026.

- [ ] **Step 2: Run the site suite and see the new checks fail**
  Run: `npm test` (builds the client, starts the server, runs Playwright).
  Expected: "fly to each new country…" FAILS, since the globe has no codes for them (the panel says not
  covered).

- [ ] **Step 3: Add the globe codes, grid positions and grid row**, then `npm run kb:build`.

- [ ] **Step 4: Run the full suite**
  Run: `npm test`
  Expected: all server tests PASS, and "Site tests: N of N passed".

### Task 3: Docs and a check of the running site

**Files:**
- Modify: `README.md`:
  - line 40: "the 22 jurisdictions" becomes "the 32 jurisdictions";
  - line 91: `jurisdictions-{a,b,c}` becomes `jurisdictions-{a,b,c,d}`.

- [ ] **Step 1: Update the README lines.**
- [ ] **Step 2: Browser check of the local server** (`preview_start` "atlas-node", or the built server):
  - open the explorer;
  - grid view shows 32 tiles with no overlap;
  - one new country page (e.g. `#/j/CL`) shows its laws, regulator and "Draft · pending review";
  - the Library lists the new acts;
  - at 375 px wide (mobile preset), the grid and chips don't overflow.
  - Screenshot as proof. Reset the viewport afterwards.
- [ ] **Step 3: Final review**
  - Run `npm test` once more.
  - Send a fresh reviewer the diff, the spec and this plan, with special attention to fact accuracy
    against the cited pages.
- [ ] **Step 4: Report to the user and ask before commit, push and deploy.**
