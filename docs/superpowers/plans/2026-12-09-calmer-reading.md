# Calmer Reading Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every page easier to read: less on screen at once, IT and software information first, and nothing deleted or misleading.

**Architecture:** Native `<details class="fold">` blocks for secondary content, plus a "Show all N" cap on long lists. Capped items stay in the DOM and are hidden with a class. Legacy pages (`client/public/legacy/*.js`) change their HTML templates; the Library changes its React components. One `beforeprint` handler opens every fold for printing.

**Tech Stack:** React 19 + Vite, legacy vanilla JS templates, plain CSS, Playwright site tests (`tests/site-tests.js`).

**Spec:** `docs/superpowers/specs/2026-12-09-calmer-reading-design.md`

## Global Constraints
- No data or legal text is deleted or reworded. Notices are regrouped, never rewritten into new claims.
- These stay visible and are never folded: "General information, not legal advice" and every "Draft · pending review" label.
- Every fold and cap names its count, e.g. "Show all 58 laws", "Show 96 older changes", "Verification log · 6 checks · 1 unresolved".
- "What IT builds" stays open, and is still labelled as engineering practice, not law.
- No new routes, dependencies or URL changes. The `pla:` localStorage prefix is unchanged.
- No commits (the user commits only on request).

## Review Focus
1. Printing a page with closed folds or capped lists → everything prints (beforeprint opens folds and uncaps lists).
2. A filter that matches more than the cap → the "Show N older" or "Show all" number counts only the matching items.
3. Changing Library filters after "Show all" → the cap resets for the new results.
4. Dark mode → folds and plain tags keep readable contrast.
5. Keyboard → a summary or "Show all" button is reachable and toggles with Enter or Space.

---

### Task 1: Fold component, print support, calmer base styles
**Files:** Modify `client/src/styles/site.css`, `client/src/styles/library.css`, `client/src/App.jsx`
**Produces:**
- CSS classes `details.fold` > `summary.fold-sum` (with an optional `.fold-n` count) and `.fold-body`;
- `.capped` (hidden unless printing) and `.show-more` (the button style);
- plain-text tag style for `.ld-tag`, `.lib-pills li` and `.ev-areas`.
- `App.jsx` adds `beforeprint` / `afterprint` listeners. On print they open every `details.fold` and add `printing` to `<html>` (`.printing .capped` displays). After printing they restore the previous open states.
- [ ] Add the styles; `.section` margin-top 36 px → 44 px; lighter `.cite` (no fill).
- [ ] Add a site test, "Print opens folded sections": dispatch `beforeprint` on a profile, assert that every `details.fold` is open; dispatch `afterprint`, assert they are closed again.

### Task 2: Home page (`view.explorer`, `card()` in app.js)
- [ ] Hero: keep the primary "Check which laws reach your product →" and "Build a task checklist" as `.btn`. "Browse law files" and "Compare jurisdictions" become plain links in a `p.hero-links`.
- [ ] Draft notice:
  - visible part: the bold title, then "All N records are AI-assisted drafts and stay <em>Draft · pending review</em> until a legal researcher signs them off.";
  - in a fold, "How they were checked": the source-registry count and the verification numbers, unchanged.
- [ ] `card()`: drop the "Max fine" row.
- [ ] Test: "draft notice keeps its facts". The callout text matches /AI-assisted drafts/ and /Draft · pending review/, and its fold holds /source-checked/.

### Task 3: Change feed (`view.changes` in app.js)
**Produces:** module variable `chOlder` (false), kept like `chKind` while browsing; button `#tlMore`.
- [ ] Area row `#chA` comes first, with a label "IT area". The type row `#chF` moves into `details.fold#chTypes`, summary "Filter by type of change", open when `chKind !== "all"`.
- [ ] In `apply()`, of the matching past items, those after the first 10 get `.capped` unless `chOlder` is set. `#tlMore` shows "Show N older changes" (N = the capped matching items) and is hidden when N = 0. A click sets `chOlder = true` and re-applies.
- [ ] Tests: "older changes start folded" (visible past items = 10 and `#tlMore` names 96). The existing checks click `#tlMore` first, so `allItems` counts every change.

### Task 4: Country page (`view.country` in app.js)
- [ ] The verification log goes into `details.fold`. Summary: "Verification log · N checks" plus " · K unresolved" when K > 0.
- [ ] Sources goes into `details.fold`. Summary: "Sources used on this page · N".
- [ ] `itDo()` drops its tag row and keeps the 2 tasks.
- [ ] Test: "verification log and sources start folded with their counts" (India: summaries match /6 checks/ and /1 unresolved/).

### Task 5: Law file (`view.law` in lawdoc.js)
- [ ] The checklist card goes into `details.fold#ldCkFold`. The summary holds "Your IT checklist" and `#ldCount` ("x of y done").
- [ ] A TOC click on `data-sec="checklist"` opens it.
- [ ] Test: "checklist starts folded and the contents link opens it".

### Task 6: Library (LibraryPage.jsx)
**Produces:** `const CAP_ALL = 6, CAP_ONE = 12`; state `shown` (a Set of open section ids), reset when the filters change.
- [ ] Remove the `.lib-hero-cats` buttons and their CSS.
- [ ] Callout:
  - visible: the strong lead plus the `warn` global messages;
  - fold "Details": the `info` messages, the ⚑ sentence and the flag counts;
  - remove its duplicate "Only entries…" button.
- [ ] Sections:
  - cards past the cap get `className="capped"` through a `capped` prop on CardShell;
  - `button.show-more` reads "Show all {n} {label lowercased}";
  - `.lib-section .lib-card .lib-cat { display: none }`.
- [ ] Tests:
  - "each section shows 6 cards, then Show all": visible cards in the Laws section = 6, and the button text includes "58";
  - after a click, all 58 are visible;
  - "Show all resets when filters change".

### Task 7: Verify
- [ ] `npm test`: API 13/13, site checks all pass, 5 widths clean.
- [ ] Re-run `shots.mjs` (light and dark, 1280 and 375) and compare page heights and word counts with the before set.
