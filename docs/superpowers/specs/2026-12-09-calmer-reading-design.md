# Calmer reading — design (approved 9 Dec 2026)

## Why
The site feels crowded and tiring to read. The Library shows all 126 cards (about 6,200 words, ~50 phone screens). The change feed shows all 111 changes under 20 filter buttons. The law file lists its IT tasks twice. Long notices and many coloured chips compete for attention.

## Goals
- Less on screen at once: a short first view, with details one click away.
- IT and software information leads. Legal provenance (verification logs, source tables, flag breakdowns) moves behind a click.
- Every feature keeps working: links, filters, search, exports, print, saved ticks, URLs.

## Non-goals / anti-goals
- No data or legal text is deleted or reworded. Shortened notices keep every fact, only regrouped.
- Nothing misleading:
  - the "General information, not legal advice" bar and every "Draft · pending review" label stay visible;
  - folded content shows its count in the button ("Show all 58 laws", "Verification log · 6 checks · 1 unresolved");
  - generic "What IT builds" practice is never presented as the law.
- No new pages, routes or dependencies.

## Approaches considered
1. **Restyle only** (spacing, type, quieter chips). Low risk, but pages stay just as long.
2. **Restyle + progressive disclosure** (chosen). Long lists are capped with a "Show all" button; secondary and duplicate blocks fold; notices shrink to one sentence plus "Details". All content stays in the page.
3. **Restructure into tabs or pagination.** Biggest gain, but it changes URLs and navigation, which breaks "don't change the site's working".

## Design (approach 2)
1. **Calmer look (CSS):**
   - more space between sections;
   - topic and area tags become plain grey text instead of bordered pills;
   - citation pills are lighter, but their tier colour stays.
2. **Library:**
   - drop the hero's category count buttons, which duplicate the tabs;
   - the draft notice shows its warning sentence, and the source note and flag counts move under "Details";
   - the callout's duplicate "Only entries that need checking" button is removed (the toolbar keeps it);
   - each section shows 6 cards (12 in a single-category view), then "Show all N";
   - inside a section the repeated category marker is hidden.
3. **Change feed:**
   - IT-area filter first, with a label; the type-of-change filter folds under "Filter by type of change", open when one is active;
   - "Recent & historical" shows the 10 latest, then "Show N older changes", remembered while you browse.
4. **Law file:** the IT checklist (the same tasks as the cards) folds, and its "x of y done" count shows on the button. A contents link to it opens it.
5. **Country page:**
   - the verification log and the source table fold, and their buttons show the counts (including unresolved);
   - "What IT builds" stays open, without its tag row.
6. **Home:**
   - two hero buttons; the other two hero links become plain links;
   - the draft notice shows one sentence, with the check details folded;
   - country cards drop the "Max fine" row (it stays on the profile, the law file, Compare and the globe panel).
7. **Print:** every folded block opens for printing and closes again afterwards.

## Change from the proposal
"What IT builds" stays open on the law file and country pages. The proposal folded it, but the user later asked for IT and software information to lead.

## Follow-up trims (10 Dec 2026, asked by the user)
- Home: the "Seed dataset" notice is removed. Draft status stays visible on every country card ("Draft · pending review"), on each profile, in the Library notice and in the footer.
- Home country cards drop "Review due" (it stays in each profile's review panel).
- The globe panel no longer repeats the hint under the globe (drag, zoom, EU/EEA); its 22 country shortcuts stay.
- Checklist: "Pick countries in step 2…" no longer repeats under every topic; the warning at the top already says it.

## Left to the builder
- exact spacing values and fold styling;
- folds use native `<details>`, so Chrome's find-in-page opens them.

## Verification
- `npm test` (API + 195 site checks + 5 widths). Change-feed checks expand older changes first, plus one new check that they start folded.
- Before/after screenshots at 1280 px and 375 px, light and dark.
