// Whole-site component tests. run.mjs loads this into the running site and awaits window.__siteTests.
window.__siteTests = (async () => {
  const T = []; const ok = (area, name, cond, info) => T.push({ area, name, pass: !!cond, info: info === undefined ? "" : String(info).slice(0, 120) });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const go = async (h, ms = 450) => { location.hash = h; await wait(ms); };
  const errs = []; window.addEventListener("error", e => errs.push(e.message)); window.addEventListener("unhandledrejection", e => errs.push(String(e.reason)));
  const dls = []; const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) { dls.push(this.download); return; } return origClick.call(this); };
  let printed = 0; const origPrint = window.print; window.print = () => { printed++; };
  const pressedOf = sel => $$(sel + ' [aria-pressed="true"]').map(b => b.dataset.r || b.dataset.s || b.dataset.k || b.dataset.a || b.dataset.use || b.dataset.l || b.dataset.m || b.dataset.d || b.dataset.team || b.dataset.id);
  const visible = sel => $$(sel).filter(x => !x.hidden && x.offsetParent !== null);
  const toastShown = () => $("#toast").classList.contains("show");
  Object.keys(localStorage).filter(k => k.startsWith("pla:")).forEach(k => localStorage.removeItem(k));
  const A = window.ATLAS;
  await go("#/compare"); await go("#/", 2500); // fresh explorer

  /* ── Navigation ── */
  for (const a of $$("nav.main a")) {
    a.click(); await wait(500);
    ok("Nav", `${a.textContent} renders`, $("#app h1") && a.classList.contains("active"), $("#app h1") && $("#app h1").textContent);
  }
  ok("Nav", "brand link goes home", $(".brand").getAttribute("href") === "#/");

  /* ── Name ── */
  await go("#/", 1200);
  ok("Name", "header shows DevPrivacy Atlas", $(".brand-name") && $(".brand-name").textContent.trim() === "DevPrivacy Atlas", $(".brand-name") && $(".brand-name").textContent);
  ok("Name", "explorer title uses new name", document.title.startsWith("DevPrivacy Atlas"), document.title);
  ok("Name", "old name gone from page", !/Privacy Law Atlas/i.test(document.documentElement.outerHTML), "");

  /* ── Header search ── */
  await go("#/", 1500);
  const q = $("#q");
  q.value = "dpdp"; q.dispatchEvent(new Event("input"));
  ok("Search", "shows results for 'dpdp'", $("#qres").classList.contains("open") && $("#qres").textContent.includes("DPDP Act"));
  q.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  q.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await wait(600);
  ok("Search", "Enter opens the first result", location.hash.startsWith("#/law/IN/") || location.hash.startsWith("#/j/IN"), location.hash);
  ok("Search", "input cleared after opening", q.value === "");
  q.value = "zzzzqq"; q.dispatchEvent(new Event("input"));
  ok("Search", "no-match message", $("#qres").textContent.includes("No matches"));
  q.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  ok("Search", "Escape closes results", !$("#qres").classList.contains("open"));
  q.value = ""; document.activeElement.blur();
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));
  ok("Search", "'/' focuses search", document.activeElement === q); q.blur();
  q.value = "information commission"; q.dispatchEvent(new Event("input"));
  const regHit = $$("#qres a").find(a => a.textContent.includes("Regulator"));
  ok("Search", "finds regulators", !!regHit);
  q.value = ""; q.dispatchEvent(new Event("input"));

  /* ── Theme ── */
  const before = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  $("#theme").click();
  ok("Theme", "toggle switches theme", document.documentElement.dataset.theme && document.documentElement.dataset.theme !== before, document.documentElement.dataset.theme);
  ok("Theme", "choice is saved", localStorage.getItem("pla:theme") === JSON.stringify(document.documentElement.dataset.theme));
  $("#theme").click();
  ok("Theme", "toggle switches back", document.documentElement.dataset.theme === before);

  /* ── Explorer ── */
  await go("#/", 2500);
  ok("Explorer", "hero links to the checklist", $$(".hero a.btn").some(a => a.getAttribute("href") === "#/checklist"));
  ok("Explorer", "hero has two buttons; law files and compare stay as links", $$(".hero a.btn").length === 2 && $('.hero a[href="#/?list=laws"]') && $('.hero a[href="#/compare"]'), $$(".hero a.btn").length);
  ok("Explorer", "no seed-dataset notice on the front page", !$("#seedNote") && !/Seed dataset/.test($("main").textContent));
  const cardsN = () => visible("#cards .jcard").length;
  ok("Explorer", "32 country cards", cardsN() === 32, cardsN());
  ok("Explorer", "country cards show IT facts, not the fine", $$("#cards .jcard").every(c => /Incident clock/.test(c.textContent) && !/Max fine/.test(c.textContent)));
  ok("Explorer", "every country card keeps its Draft label, without the review-due date", $$("#cards .jcard").every(c => /Draft · pending review/.test(c.textContent) && !/Review due/.test(c.textContent)));
  $('#fRegion [data-r="Europe"]').click(); await wait(100);
  ok("Explorer", "region filter Europe", cardsN() === 5 && $$("#cards .jcard").every(c => c.textContent.includes("Europe")), cardsN());
  $('#fRegion [data-r="Europe"]').click(); await wait(100);
  ok("Explorer", "clicking the active region again clears it", cardsN() === 32 && pressedOf("#fRegion")[0] === "All", pressedOf("#fRegion"));
  $('#fRegion [data-r="All"]').click(); await wait(100);
  $('#fStatus [data-s="sectoral"]').click(); await wait(100);
  ok("Explorer", "status filter Sectoral", cardsN() === 1, cardsN());
  $('#fStatus [data-s="sectoral"]').click(); await wait(100);
  ok("Explorer", "clicking the active status again clears it", cardsN() === 32 && pressedOf("#fStatus")[0] === "All", pressedOf("#fStatus"));
  $('#fStatus [data-s="All"]').click();
  $('#fRegion [data-r="Middle East & Africa"]').click(); $('#fStatus [data-s="sectoral"]').click(); await wait(100);
  ok("Explorer", "no-match message for empty filter combo", $("#cards .empty") && /no jurisdictions/i.test($("#cards").textContent));
  ok("Explorer", "empty state offers a way to clear filters", !!$("#cards .empty [data-clear]"));
  if ($("#cards .empty [data-clear]")) { $("#cards .empty [data-clear]").click(); await wait(150); ok("Explorer", "clear filters restores all cards", cardsN() === 32, cardsN()); }
  $('#fRegion [data-r="All"]').click(); $('#fStatus [data-s="All"]').click(); await wait(100);
  // Globe
  ok("Explorer", "globe drew countries", $$("#globeHost path").length > 150, $$("#globeHost path").length);
  ok("Explorer", "globe panel doesn't repeat the globe hint; its 32 country shortcuts stay", !/Drag to spin|EU and EEA members/.test($("#globePanel").textContent) && $$("#globePanel .gp-chip").length === 32, $("#globePanel").textContent);
  $('#globePanel [data-focus="JP"]').click(); await wait(900);
  ok("Explorer", "panel chip opens Japan", $("#globePanel h3").textContent.includes("Japan"));
  ok("Explorer", "panel has law file button", $$("#globePanel a.btn").some(b => b.textContent.includes("Law file")));
  $("#globePanel [data-reset]").click(); await wait(100);
  ok("Explorer", "panel back button resets", $("#globePanel h3").textContent.includes("Click anywhere"));
  $("#flyQ").value = "Brazil"; $("#flyForm").requestSubmit(); await wait(1000);
  ok("Explorer", "fly to Brazil", $("#globePanel h3").textContent.includes("Brazil"), $("#globePanel h3").textContent);
  $("#flyQ").value = "Atlantis"; $("#flyForm").requestSubmit(); await wait(150);
  ok("Explorer", "fly to unknown country shows a message", toastShown() && $("#toast").textContent.includes("Atlantis"));
  $("#flyQ").value = "Kenya"; $("#flyForm").requestSubmit(); await wait(1000);
  ok("Explorer", "fly to Kenya", $("#globePanel h3").textContent.includes("Kenya"));
  $("#flyQ").value = "France"; $("#flyForm").requestSubmit(); await wait(1000);
  ok("Explorer", "fly to EU member maps to EU GDPR", $("#globePanel").textContent.includes("European Union"));
  // The ten countries added 11 Dec 2026 open their own records from the globe (not "Not yet covered").
  const flyBad = [];
  for (const [map, id] of [["Switzerland", "CH"], ["New Zealand", "NZ"], ["Argentina", "AR"], ["Indonesia", "ID"], ["Mexico", "MX"], ["Chile", "CL"], ["Israel", "IL"], ["Turkey", "TR"], ["Vietnam", "VN"], ["Philippines", "PH"]]) {
    $("#flyQ").value = map; $("#flyForm").requestSubmit(); await wait(1000);
    const j = A.J.find(x => x.id === id);
    if (!j || /Not yet covered/.test($("#globePanel .eyebrow").textContent) || !$("#globePanel h3").textContent.includes(j.name)) flyBad.push(map);
  }
  ok("Explorer", "fly to each new country opens its own record", flyBad.length === 0, flyBad.join(", "));
  $("#flyQ").value = "Türkiye"; $("#flyForm").requestSubmit(); await wait(1000);
  ok("Explorer", "fly to a country by its record name (Türkiye)", $("#globePanel h3").textContent.includes("Türkiye") && !/Not yet covered/.test($("#globePanel .eyebrow").textContent), $("#globePanel h3").textContent);
  for (const a of ["in", "out", "spin", "spin", "reset"]) { const b = $(`#globeHost [data-a="${a}"]`); if (b) b.click(); await wait(80); }
  ok("Explorer", "globe controls exist", $$("#globeHost .gbtn").length === 4);
  // Grid mode
  $('#mapMode [data-m="grid"]').click(); await wait(150);
  ok("Explorer", "grid view shows 32 tiles", !$("#tilemap").hidden && $$("#tilemap .tile").length === 32 && $("#globeLayout").hidden);
  ok("Explorer", "grid tiles each have their own cell", new Set($$("#tilemap .tile").map(t => t.style.gridRow + "/" + t.style.gridColumn)).size === 32, $$("#tilemap .tile").length);
  $('#fRegion [data-r="Americas"]').click(); await wait(100);
  ok("Explorer", "grid dims tiles outside region", $$("#tilemap .tile.dim").length === 32 - $$("#cards .jcard").length, $$("#tilemap .tile.dim").length);
  $('#fRegion [data-r="All"]').click();
  $('#mapMode [data-m="globe"]').click(); await wait(1500);
  ok("Explorer", "back to globe view", !$("#globeLayout").hidden && $$("#globeHost path").length > 150);
  // Law files list
  $('#listMode [data-l="laws"]').click(); await wait(200);
  ok("Explorer", "law files list shows 100", $$("#lawFiles .ld-file").length === 100 && $("#cards").hidden);
  const lq = $("#lawQ"); lq.value = "gdpr"; lq.dispatchEvent(new Event("input")); await wait(100);
  ok("Explorer", "law search 'gdpr'", $$("#lawFiles .ld-file").length >= 4 && $$("#lawFiles .ld-file").every(f => /gdpr/i.test(f.textContent) || /European|Germany|United Kingdom/.test(f.closest(".ld-lib-group").textContent)), $$("#lawFiles .ld-file").length);
  lq.value = "zzzz"; lq.dispatchEvent(new Event("input")); await wait(100);
  ok("Explorer", "law search no-match message", /No law file matches/.test($("#lawFiles").textContent));
  lq.value = ""; lq.dispatchEvent(new Event("input"));
  $('#fRegion [data-r="Asia-Pacific"]').click(); await wait(100);
  ok("Explorer", "region filter applies to law files", $$("#lawFiles .ld-lib-group").length === 10, $$("#lawFiles .ld-lib-group").length);
  $('#fRegion [data-r="All"]').click();
  $('#listMode [data-l="countries"]').click(); await wait(150);
  ok("Explorer", "back to countries", cardsN() === 32 && !$("#fStatus").hidden && $("#lawQ").hidden);
  $("#cards .jcard").click(); await wait(400);
  ok("Explorer", "card opens its profile", location.hash.startsWith("#/j/"), location.hash);

  /* ── Country profile ── */
  dls.length = 0; printed = 0;
  await go("#/j/DE");
  $("#dlJ").click(); await wait(50);
  ok("Profile", "Export JSON downloads", dls.includes("de-privacy-law.json"), dls);
  $$(".review-panel .btn").find(b => b.textContent.includes("Print")).click();
  ok("Profile", "Print brief opens print", printed === 1);
  ok("Profile", "law table links to every law file", $$(".law-link").length === A.byId.DE.laws.length && $$(".it-guide-link").length === A.byId.DE.laws.length);
  ok("Profile", "What IT builds boxes", $$(".it-do").length > 5);
  ok("Profile", "inherited topics labelled", $$(".inh").length > 0);
  const cmpLink = $$(".review-panel a").find(a => a.textContent === "Compare");
  ok("Profile", "Compare link", cmpLink && cmpLink.getAttribute("href") === "#/compare?ids=DE,EU");
  const ckLink = $$(".review-panel a").find(a => a.textContent === "Task checklist");
  ok("Profile", "Task checklist link", ckLink && ckLink.getAttribute("href") === "#/checklist?j=DE", ckLink && ckLink.getAttribute("href"));
  $(".review-panel a.primary").click(); await wait(600);
  ok("Profile", "Open law file button", location.hash === A.lawHref(A.byId.DE, A.byId.DE.laws[0]), location.hash);
  await go("#/j/IN");
  const foldBy = re => $$("details.fold").find(d => re.test(d.querySelector("summary").textContent));
  const vlog = foldBy(/Verification log/), srcFold = foldBy(/Sources used on this page/);
  const inChecks = A.byId.IN.review.checks, inOpen = inChecks.filter(c => c.verdict === "unresolved").length;
  ok("Profile", "verification log starts folded, with its counts on the button", vlog && !vlog.open && vlog.querySelector("summary").textContent.includes(`${inChecks.length} checks`) && (!inOpen || vlog.querySelector("summary").textContent.includes(`${inOpen} unresolved`)), vlog && vlog.querySelector("summary").textContent);
  ok("Profile", "rows re-checked after the main pass show their own date, and the page shows the latest check", vlog && /Members appointed[\s\S]*checked 10 Dec 2026/i.test(vlog.textContent) && /Facts source-checked\s*10 Dec 2026/.test($(".review-panel").textContent), $(".review-panel").textContent);
  ok("Profile", "sources start folded, with their count on the button", srcFold && !srcFold.open && srcFold.querySelector("summary").textContent.includes(String(srcFold.querySelectorAll("tbody tr").length)), srcFold && srcFold.querySelector("summary").textContent);
  ok("Profile", "What IT builds boxes stay open without a tag row", $$(".req .it-do").length > 5 && !$(".req .it-do .ld-tags"));
  window.dispatchEvent(new Event("beforeprint"));
  ok("Print", "printing opens every folded section", $$("details.fold").length > 0 && $$("details.fold").every(d => d.open));
  window.dispatchEvent(new Event("afterprint"));
  ok("Print", "after printing the folds close again", vlog && !vlog.open && !srcFold.open);
  await go("#/j/ZZ");
  ok("Profile", "unknown country message", /Unknown jurisdiction/.test($("#app").textContent));
  await go("#/j/US-CA");
  ok("Profile", "US state profile renders", $("#app h1").textContent.includes("California"));

  /* ── Compare ── */
  await go("#/compare?ids=EU,UK");
  const cols = () => $$("table.cmp thead th").length - 1;
  ok("Compare", "two columns", cols() === 2, cols());
  const cmpCk = $$("#app a.btn").find(a => a.textContent.includes("Task checklist"));
  ok("Compare", "Task checklist link for the picked countries", cmpCk && cmpCk.getAttribute("href") === "#/checklist?j=EU,UK", cmpCk && cmpCk.getAttribute("href"));
  $('#cmpPick [data-id="IN"]').click(); await wait(400);
  ok("Compare", "picker adds India", cols() === 3 && location.hash.includes("IN"), location.hash);
  $('#cmpPick [data-id="IN"]').click(); await wait(400);
  ok("Compare", "picker removes India", cols() === 2);
  for (const id of ["IN", "JP", "BR"]) { $(`#cmpPick [data-id="${id}"]`).click(); await wait(350); }
  $('#cmpPick [data-id="SG"]').click(); await wait(200);
  ok("Compare", "sixth pick is refused with a message", cols() === 5 && toastShown() && /Up to 5/.test($("#toast").textContent));
  const rowsSummary = $$("table.cmp tbody tr").length;
  $('#mode [data-d="1"]').click(); await wait(300);
  ok("Compare", "Detailed view adds rows", $$("table.cmp tbody tr").length > rowsSummary);
  $('#mode [data-d="0"]').click(); await wait(300);
  ok("Compare", "Summary view", $$("table.cmp tbody tr").length === rowsSummary);
  dls.length = 0; $("#dlCmp").click();
  ok("Compare", "CSV export", dls.includes("comparison.csv"));
  await go("#/compare?ids=EU");
  ok("Compare", "single pick asks for two", /Select at least two/.test($("#app").textContent));
  await go("#/compare?ids=EU,UK");

  /* ── Compliance starter ── */
  await go("#/starter");
  $("#reset").click(); await wait(300);
  ok("Starter", "empty state before choosing", /Start by choosing/.test($("#out").textContent));
  $("#ex2").click(); await wait(300);
  ok("Starter", "example loads results", $$("#out .result-card").length >= 3, $$("#out .result-card").length);
  ok("Starter", "example product type is SaaS", $("#biz").value === "saas");
  ok("Starter", "links to a matching task checklist", $("#toCk") && $("#toCk").getAttribute("href") === "#/checklist?s=launch,tracking&j=IN,UK,DE&d=abroad", $("#toCk") && $("#toCk").getAttribute("href"));
  $("#toCk").click(); await wait(500);
  ok("Starter", "checklist link opens with those choices", location.hash.startsWith("#/checklist") && $$('#ckPick [aria-pressed="true"]').length === 3 && $$('#ckSits [aria-pressed="true"]').length === 2, location.hash);
  await go("#/starter");
  ok("Starter", "result laws link to law files", $$('#out .result-card a[href^="#/law/"]').length > 0);
  const pickUS = $('.pick[data-field="markets"] [data-id="US-CA"]'); pickUS.click(); await wait(150);
  ok("Starter", "US thresholds panel appears", !$("#usPanel").hidden);
  const caCard = () => $$("#out .result-card").find(c => c.textContent.includes("California"));
  ok("Starter", "California below threshold by default", caCard() && /Threshold not met/.test(caCard().textContent));
  const vol = $("#usVol"); vol.value = "100000"; vol.dispatchEvent(new Event("change", { bubbles: true })); await wait(150);
  ok("Starter", "California applies at 100k consumers", caCard() && /Applies/.test(caCard().querySelector(".chip").textContent));
  pickUS.click(); await wait(150);
  ok("Starter", "US panel hides when no US pick", $("#usPanel").hidden);
  $('#role [data-v="processor"]').click(); await wait(150);
  ok("Starter", "processor role adds trail note", /As a processor/.test($("#out").textContent));
  $('#role [data-v="controller"]').click(); await wait(100);
  const health = $('[data-data="health"]'); health.click(); await wait(150);
  ok("Starter", "health data adds sensitive-data checklist", $$("#out .ck-head .ctl").some(c => /Sensitive/.test(c.textContent)));
  health.click(); await wait(100);
  const biz = $("#biz"); biz.value = "employer"; biz.dispatchEvent(new Event("change", { bubbles: true })); await wait(150);
  ok("Starter", "Internal IT / HR product type works", /Internal IT/.test($("#biz").selectedOptions[0].textContent));
  dls.length = 0; printed = 0;
  $("#dlRes").click(); $("#dlCsv").click(); $$("#out .btn").find(b => b.textContent.includes("Print")).click();
  ok("Starter", "JSON + CSV export and print", dls.includes("compliance-starter.json") && dls.includes("compliance-checklist.csv") && printed === 1, dls);
  await go("#/compare"); await go("#/starter");
  ok("Starter", "choices kept after leaving the page", $$('.pick button[aria-pressed="true"]').length >= 4);
  $("#reset").click(); await wait(200);
  ok("Starter", "reset clears choices", $$('.pick button[aria-pressed="true"]').length === 0 && /Start by choosing/.test($("#out").textContent));


  /* ── Checklist ── */
  Object.keys(localStorage).filter(k => k.startsWith("pla:checklist") || k === "pla:ckDone").forEach(k => localStorage.removeItem(k));
  localStorage.setItem("pla:starter", JSON.stringify({ established: ["IN"], markets: ["UK", "SG"], business: "saas", role: "controller", data: [], monitors: false, transfers: false, us: { volume: 0, revenueOver: false, sale: "none", smallBusiness: false } }));
  await go("#/"); await go("#/checklist", 500);
  const navIds = $$("nav.main a").map(a => a.dataset.nav);
  ok("Checklist", "nav link sits beside Compliance starter", navIds.indexOf("checklist") === navIds.indexOf("starter") + 1, navIds.join());
  ok("Checklist", "nav link is active", $('nav.main a[data-nav="checklist"]').classList.contains("active"));
  ok("Checklist", "page title", document.title === "Checklist · DevPrivacy Atlas", document.title);
  ok("Checklist", "default: Launch picked and in the address", pressedOf("#ckSits").join() === "launch" && location.hash === "#/checklist?s=launch", location.hash);
  ok("Checklist", "warns when no countries are picked", /No countries picked/.test($("#ckOut").textContent));
  ok("Checklist", "the pick-countries hint isn't repeated under every topic", !/Pick countries in step 2 to see/.test($("#ckOut").textContent));
  ok("Checklist", "launch steps grouped by when to do them", $$("#ckOut .ckl-card").length === 1 && $$("#ckOut .ckl-phase").map(p => p.textContent).join() === "Plan,Build,Before go-live,After go-live", $$("#ckOut .ckl-phase").map(p => p.textContent).join());
  const allN = () => +$("#ckAllN").textContent, doneN = () => +$("#ckDoneN").textContent;
  ok("Checklist", "progress counts every task", allN() === $$("#ckOut input[data-id]").length && allN() > 20, allN());
  ok("Checklist", "disclaimer shown", /General information, not legal advice/.test($("#ckOut").textContent));
  // Countries
  $("#ckUseStarter").click(); await wait(120);
  ok("Checklist", "uses the Compliance starter countries", pressedOf("#ckPick").sort().join() === "IN,SG,UK" && location.hash.includes("j=IN,UK,SG"), location.hash);
  $("#ckClearJ").click(); await wait(100);
  ok("Checklist", "clear countries", pressedOf("#ckPick").length === 0 && /No countries picked/.test($("#ckOut").textContent));
  $('#ckPick [data-id="IN"]').click(); await wait(100);
  $('#ckPick [data-id="DE"]').click(); await wait(100);
  ok("Checklist", "picking countries updates the address", location.hash.includes("j=IN,DE"), location.hash);
  ok("Checklist", "Germany brings in EU-wide rules", /Also included: .*European Union/.test($("#ckOut").textContent));
  ok("Checklist", "deadline table lists each country", $$("#ckOut .ckl-key tbody tr").length === 3, $$("#ckOut .ckl-key tbody tr").length);
  ok("Checklist", "deadline table shows draft review labels", /Draft · pending review/.test($("#ckOut .ckl-key").textContent));
  ok("Checklist", "requirements carry citations", $$("#ckOut .ckl-topic .ck-row .cite").length > 5, $$("#ckOut .ckl-topic .ck-row .cite").length);
  ok("Checklist", "DSAR rows show each deadline", $$('#ckOut [data-topic="rightsNote"] .ckl-fact').length >= 2);
  ok("Checklist", "German rows that only repeat EU GDPR are shown once", $$("#ckOut .ckl-topic .inh").length === 0);
  ok("Checklist", "coming-up dates section", /Coming up for these countries/.test($("#ckOut").textContent));
  $('#ckPick [data-id="DE"]').click(); await wait(100);
  ok("Checklist", "clicking a country again removes it", pressedOf("#ckPick").join() === "IN" && !/European Union/.test($("#ckOut .ckl-key").textContent));
  // Situations
  $('#ckSits [data-s="incident"]').click(); await wait(100);
  ok("Checklist", "a second situation adds its steps", $$("#ckOut .ckl-card").length === 2 && location.hash.includes("s=launch,incident"), location.hash);
  ok("Checklist", "incident adds breach topic and regulators", !!$('#ckOut [data-topic="breach"]') && /Who you may need to notify/.test($("#ckOut").textContent));
  $('#ckSits [data-s="incident"]').click(); await wait(100);
  ok("Checklist", "clicking a situation again removes it", $$("#ckOut .ckl-card").length === 1 && !/Who you may need to notify/.test($("#ckOut").textContent));
  $('#ckSits [data-s="launch"]').click(); await wait(100);
  ok("Checklist", "no situation asks you to pick one", /Pick what you are working on/.test($("#ckOut").textContent));
  $('#ckOut [data-act="example"]').click(); await wait(150);
  ok("Checklist", "example loads", pressedOf("#ckSits").join() === "launch" && pressedOf("#ckPick").sort().join() === "DE,IN,UK" && $('[data-flag="abroad"]').checked && !!$('#ckOut [data-topic="transfers"]'));
  // Team
  const topicsAll = $$("#ckOut .ckl-topic").length, stepsAll = $$("#ckOut .ckl-card input").length;
  $('#ckTeam [data-team="security"]').click(); await wait(100);
  ok("Checklist", "team filter narrows steps and topics", $$("#ckOut .ckl-card input").length < stepsAll && $$("#ckOut .ckl-topic").length < topicsAll && location.hash.includes("t=security"), `${stepsAll}/${topicsAll}`);
  ok("Checklist", "hidden topics note offers everyone's view", !!$('#ckOut [data-act="everyone"]'));
  $('#ckTeam [data-team="security"]').click(); await wait(100);
  ok("Checklist", "clicking the active team again shows everyone", pressedOf("#ckTeam").join() === "all" && $$("#ckOut .ckl-topic").length === topicsAll && !location.hash.includes("t="), pressedOf("#ckTeam"));
  $('#ckTeam [data-team="legal"]').click(); await wait(100);
  ok("Checklist", "Legal & compliance sees evidence, not build tasks", $$("#ckOut .ckl-topic").length === topicsAll && $$("#ckOut .ckl-topic input").length > 0 && $$("#ckOut .ckl-topic input").every(i => i.dataset.id.endsWith(".ev")));
  $('#ckTeam [data-team="cloud"]').click(); await wait(100);
  $('#ckOut [data-act="everyone"]').click(); await wait(100);
  ok("Checklist", "'Show everyone's' button resets the team", pressedOf("#ckTeam").join() === "all" && $$("#ckOut .ckl-topic").length === topicsAll);
  // Data flags
  $('[data-flag="children"]').click(); await wait(100);
  ok("Checklist", "children flag adds the children topic", !!$('#ckOut [data-topic="children"]') && location.hash.includes("children"));
  $('[data-flag="children"]').click(); await wait(100);
  ok("Checklist", "unticking a flag removes its topic", !$('#ckOut [data-topic="children"]'));
  $('[data-flag="employee"]').click(); await wait(100);
  ok("Checklist", "employee flag shows extra employment rules", /Extra rules for your data and sector/.test($("#ckOut").textContent));
  $('[data-flag="employee"]').click(); await wait(100);
  // Ticks
  $("#ckOut input[data-id]").click(); await wait(50);
  ok("Checklist", "ticking updates progress", doneN() === 1 && $("#ckBar").style.width !== "0%", $("#ckBar").style.width);
  const cardN = $("#ckOut .ckl-card [data-n]").textContent;
  ok("Checklist", "card counter updates", /^1\//.test(cardN), cardN);
  await go("#/compare"); await go("#/checklist", 500);
  ok("Checklist", "choices and ticks are remembered", pressedOf("#ckPick").length === 3 && $("#ckOut input[data-id]").checked, location.hash);
  dls.length = 0; printed = 0;
  $('#ckOut [data-act="csv"]').click(); $('#ckOut [data-act="md"]').click(); $('#ckOut [data-act="print"]').click();
  ok("Checklist", "CSV + Markdown export and print", dls.includes("privacy-checklist.csv") && dls.includes("privacy-checklist.md") && printed === 1, dls);
  ok("Checklist", "print header carries the scope", /Privacy checklist/.test($("#ckOut .print-only").textContent) && /India/.test($("#ckOut .print-only").textContent));
  const clrBtn = $('#ckOut [data-act="clear"]'); clrBtn.click(); await wait(50);
  ok("Checklist", "clear ticks asks for a second click", doneN() === 1 && /again/.test(clrBtn.textContent));
  clrBtn.click(); await wait(50);
  ok("Checklist", "second click clears the ticks", doneN() === 0 && !$("#ckOut input[data-id]").checked);
  // US state adds the federal layer
  $("#ckClearJ").click(); await wait(80);
  $('#ckPick [data-id="US-CA"]').click(); await wait(100);
  ok("Checklist", "a US state adds the federal layer", /United States \(federal\)/.test($("#ckOut .ckl-key").textContent));
  // Links
  await go("#/checklist?s=dsar,vendor&j=UK&t=data&d=sensitive", 500);
  ok("Checklist", "shared link restores choices", pressedOf("#ckSits").sort().join() === "dsar,vendor" && pressedOf("#ckPick").join() === "UK" && pressedOf("#ckTeam").join() === "data" && $('[data-flag="sensitive"]').checked, location.hash);
  await go("#/checklist?s=bogus&j=XX&t=nope", 400);
  ok("Checklist", "bad link values are ignored safely", /Pick what you are working on/.test($("#ckOut").textContent) && pressedOf("#ckTeam").join() === "all");
  $("#ckReset").click(); await wait(100);
  ok("Checklist", "reset choices", pressedOf("#ckSits").join() === "launch" && pressedOf("#ckPick").length === 0 && location.hash === "#/checklist?s=launch", location.hash);
  const ckBad = [];
  for (const sid of $$("#ckSits [data-s]").map(b => b.dataset.s)) {
    location.hash = `#/checklist?s=${sid}&j=${A.J.map(j => j.id).join(",")}&t=all&d=children,sensitive,abroad,employee`; await wait(150);
    if (!$("#ckOut .ckl-card") || !$("#ckOut .ckl-topic") || $$("#ckOut .ckl-key tbody tr").length !== 32) ckBad.push(sid);
  }
  ok("Checklist", "all 10 situations render for all 32 countries", ckBad.length === 0 && $$("#ckSits [data-s]").length === 10, ckBad.join());
  location.hash = "#/checklist?s=review&j=&t=all&d="; await wait(150);
  ok("Checklist", "annual review covers every topic", $$("#ckOut .ckl-topic").length === A.TOPICS.length, $$("#ckOut .ckl-topic").length);
  $("#ckReset").click(); await wait(80);

  /* ── Regulators ── */
  await go("#/regulators");
  const regRows = () => visible("#rgT tr").length;
  const allRegs = regRows();
  $('#rgF [data-r="Europe"]').click(); await wait(80);
  ok("Regulators", "region filter", regRows() > 0 && regRows() < allRegs, regRows());
  $('#rgF [data-r="Europe"]').click(); await wait(80);
  ok("Regulators", "clicking the active region again clears it", regRows() === allRegs && pressedOf("#rgF")[0] === "All", pressedOf("#rgF"));
  $('#rgF [data-r="All"]').click();
  ok("Regulators", "incident clock column", $$("thead th").some(t => t.textContent === "Incident clock"));

  /* ── Change feed ── */
  await go("#/changes");
  const pastVis = () => visible("#tlPast .tl-item").length, pastAll = $$("#tlPast .tl-item").length;
  const more = () => $("#tlMore");
  ok("Change feed", "IT area filter comes first; type filter folded", $("#chA") && $("#chTypes") && ($("#chA").compareDocumentPosition($("#chTypes")) & Node.DOCUMENT_POSITION_FOLLOWING) && !$("#chTypes").open);
  ok("Change feed", "older changes start folded", pastVis() === 10 && more() && !more().hidden && more().textContent.includes(`Show ${pastAll - 10} older`), `${pastVis()} ${more() && more().textContent}`);
  $('#chA [data-a="security"]').click(); await wait(80);
  const matchPast = $$("#tlPast .tl-item").filter(x => !x.hidden).length;
  ok("Change feed", "older count follows the filter", matchPast > 10 ? pastVis() === 10 && more().textContent.includes(`Show ${matchPast - 10} older`) : pastVis() === matchPast && more().hidden, `${matchPast} ${more() && more().textContent}`);
  $('#chA [data-a="security"]').click(); await wait(80);
  if (more()) more().click(); await wait(80);
  ok("Change feed", "Show older reveals every past change", pastVis() === pastAll && more() && more().hidden, pastVis());
  const items = () => visible(".tl-item").length;
  const allItems = items();
  $('#chF [data-k="rules"]').click(); await wait(80);
  ok("Change feed", "type filter", items() > 0 && items() < allItems, items());
  $('#chF [data-k="rules"]').click(); await wait(80);
  ok("Change feed", "clicking the active type again clears it", items() === allItems && pressedOf("#chF")[0] === "all", pressedOf("#chF"));
  $('#chF [data-k="all"]').click(); await wait(50);
  $('#chA [data-a="children"]').click(); await wait(80);
  ok("Change feed", "IT area filter", items() > 0 && items() < allItems, items());
  $('#chA [data-a="children"]').click(); await wait(80);
  ok("Change feed", "clicking the active IT area again clears it", items() === allItems && pressedOf("#chA")[0] === "all", pressedOf("#chA"));
  $('#chA [data-a="all"]').click(); await wait(50);
  $('#chF [data-k="proposal"]').click(); $('#chA [data-a="hr"]').click(); await wait(80);
  ok("Change feed", "empty filter combo shows a message", items() === 0 && /No changes match/i.test($("#app").textContent));
  const clr = $("#app [data-clear]");
  ok("Change feed", "clear-filters control is offered", !!clr && clr.offsetParent !== null);
  if (clr) { clr.click(); await wait(100); ok("Change feed", "clear filters restores everything", items() === allItems && pressedOf("#chF")[0] === "all" && pressedOf("#chA")[0] === "all"); }
  $('#chF [data-k="proposal"]').click(); await wait(50);
  ok("Change feed", "upcoming count follows the filter", $("#app h2 .chip") && +$("#app h2 .chip").textContent === visible("#tlUp .tl-item").length, $("#app h2 .chip") && $("#app h2 .chip").textContent);
  await go("#/"); await go("#/changes");
  ok("Change feed", "filter is kept when you come back, with a visible Clear", pressedOf("#chF")[0] === "proposal" && !$("#chClear").hidden && /Showing/.test($("#chCount").textContent), pressedOf("#chF"));
  ok("Change feed", "an active type filter keeps its fold open", $("#chTypes") && $("#chTypes").open);
  $("#chClear").click(); await wait(80);
  ok("Change feed", "Clear brings back every change", items() === allItems, items());

  /* ── Method ── */
  await go("#/method"); dls.length = 0;
  $("#dlAll").click(); $("#dlSrc").click();
  ok("Method", "dataset JSON + source CSV", dls.includes("devprivacy-atlas.json") && dls.includes("sources.csv"), dls);

  /* ── Law file ── */
  await go("#/law/IN/dpdp-act", 900);
  ok("Law file", "renders with cards and checklist", $$(".ld-card").length === 14 && $$(".ld-ck").length === 44);
  const ckFold = () => $("#ldCkFold");
  ok("Law file", "IT checklist starts folded, with its count on the button", ckFold() && !ckFold().open && /\d+ of \d+ done/.test(ckFold().querySelector("summary").textContent), ckFold() && ckFold().querySelector("summary").textContent);
  const offN = () => $$(".ld-card.ld-off").length;
  $('.ld-uses [data-use="security"]').click(); await wait(100);
  ok("Law file", "'I work on' filter dims other cards", offN() > 0, offN());
  $('.ld-uses [data-use="security"]').click(); await wait(100);
  ok("Law file", "clicking the active area again clears it", offN() === 0 && pressedOf(".ld-uses")[0] === "all", pressedOf(".ld-uses"));
  $('.ld-uses [data-use="all"]').click();
  const origScrollTo = window.scrollTo; let scrolledTo = null; window.scrollTo = (o) => { scrolledTo = o; };
  const y0 = scrollY; $('.ld-toc a[data-sec="checklist"]').click(); await wait(100); window.scrollTo = origScrollTo;
  ok("Law file", "contents link scrolls to its section", scrolledTo && scrolledTo.top > y0 + 300, JSON.stringify(scrolledTo));
  ok("Law file", "contents link opens the folded checklist", ckFold() && ckFold().open);
  window.dispatchEvent(new Event("scroll")); await wait(100);
  ok("Law file", "reading progress bar moves", parseFloat($("#ldBar").style.width || getComputedStyle($("#ldBar")).width) > 0, $("#ldBar").style.cssText);
  const cb = $(".ld-check input"); const cnt0 = $("#ldCount").textContent; cb.click(); await wait(50);
  ok("Law file", "ticking a task updates the count", $("#ldCount").textContent !== cnt0, `${cnt0} → ${$("#ldCount").textContent}`);
  await go("#/j/IN"); await go("#/law/IN/dpdp-act", 700);
  ok("Law file", "ticked task is remembered", $(".ld-check input").checked);
  $(".ld-check input").click();
  dls.length = 0; $("#ldCsv").click();
  ok("Law file", "checklist CSV download", dls.some(d => d.endsWith("-it-checklist.csv")), dls);
  ok("Law file", "breadcrumb back to law files", $$(".crumbs a").some(a => a.getAttribute("href") === "#/?list=laws"));
  await go("#/law/ZZ/none");
  ok("Law file", "unknown law message", /isn't in the dataset/.test($("#app").textContent));
  await go("#/laws", 1500);
  ok("Law file", "old #/laws link opens law files list", location.hash === "#/?list=laws" && !$("#lawFiles").hidden);
  let bad = [];
  for (const j of A.J) for (const l of j.laws) { location.hash = A.lawHref(j, l); await wait(30); if (!$(".ld-hero")) bad.push(j.id + "/" + l.short); }
  ok("Law file", "all 100 law files open", bad.length === 0, bad.join(", "));
  bad = [];
  for (const j of A.J) { location.hash = "#/j/" + j.id; await wait(30); if (!$(".jhead")) bad.push(j.id); }
  ok("Profile", "all 32 country pages open", bad.length === 0, bad.join(", "));

  /* ── Library (React pages on the Node API) ── */
  // These pages load from the API, so each step waits for its expected result (up to 15 s, enough
  // for a slow or briefly stalled connection) instead of pausing a fixed time. A missing element
  // fails that one check; it never stops the run.
  const until = async (cond, ms = 15000) => {
    const end = Date.now() + ms;
    for (;;) {
      let v = false; try { v = cond(); } catch { v = false; }
      if (v) return true;
      if (Date.now() > end) return false;
      await wait(60);
    }
  };
  const text = s => { const el = $(s); return el ? el.textContent : ""; };
  const setVal = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
  const cards = () => $$(".lib-card:not(.lib-skel)");
  const count = () => text("#lib-count");
  const titles = () => cards().map(c => (c.querySelector(".lib-title") || {}).textContent).join(",");
  const stats = () => $$(".lib-hero .stat .n").map(n => n.textContent);
  const settled = () => !$(".lib-results.is-stale") && !$(".lib-skel") && !$(".lib-page-skel");
  await go("#/library", 50);
  await until(() => /^209 entries/.test(count()) && stats().slice(0, 3).join(",") === "209,32,193" && $(".lib-global"));
  ok("Library", "page renders with its title", $("#app h1") && document.title === "Library · DevPrivacy Atlas", document.title);
  ok("Library", "nav link is active", $('nav.main a[data-nav="library"].active'));
  ok("Library", "lists all 209 entries", /^209 entries/.test(count()), count());
  ok("Library", "four category sections", $$(".lib-section").length === 4, $$(".lib-section").length);
  ok("Library", "a card for every category", ["laws", "regulators", "data-privacy", "compliance"].every(c => $(`.lib-card.cat-${c}`)));
  ok("Library", "stats show entries, jurisdictions, sources", stats().slice(0, 3).join(",") === "209,32,193", stats().join(","));
  ok("Library", "draft-content callout shown", /AI-assisted drafts/.test(text(".lib-global")));
  const libFold = $(".lib-global details.fold");
  ok("Library", "draft warning stays visible; source note and flag counts fold", /AI-assisted drafts/.test(text(".lib-global-lead")) && libFold && !libFold.open && /retrieval date/.test(libFold.textContent) && !$(".lib-global button.fchip"), text(".lib-global-lead"));
  ok("Library", "no duplicate category buttons in the hero", !$(".lib-hero-cats"));
  const visIn = el => el ? [...el.querySelectorAll(".lib-card")].filter(c => c.offsetParent !== null).length : -1;
  const lawsSec = () => $$(".lib-section").find(s => s.querySelector(".lib-card.cat-laws"));
  ok("Library", "each section shows 6 cards, then Show all", await until(() => settled() && $$(".lib-section").length === 4 && $$(".lib-section").every(s => visIn(s) === Math.min(6, s.querySelectorAll(".lib-card").length)) && /Show all 99/.test(lawsSec().querySelector(".show-more").textContent)), $$(".lib-section").map(visIn).join(","));
  ok("Library", "category marker hidden inside its own section", getComputedStyle($(".lib-section .lib-card .lib-cat")).display === "none");
  const showLaws = lawsSec() && lawsSec().querySelector(".show-more"); if (showLaws) showLaws.click();
  ok("Library", "Show all reveals the whole section", await until(() => visIn(lawsSec()) === 99 && !lawsSec().querySelector(".show-more")), visIn(lawsSec()));
  const lawsTab = $$(".lib-tab").find(t => t.textContent.includes("Laws")); if (lawsTab) lawsTab.click();
  ok("Library", "Laws tab shows only laws", await until(() => /^99 entries/.test(count()) && settled() && cards().length > 0 && cards().every(c => c.classList.contains("cat-laws")) && location.hash.includes("cat=laws")), count() + " " + location.hash);
  ok("Library", "a new filter resets Show all (12 cards in one category)", await until(() => visIn($(".lib-section")) === 12 && /Show all 99/.test(text(".lib-section .show-more"))), visIn($(".lib-section")));
  const navLib = $('nav.main a[data-nav="library"]'); if (navLib) navLib.click();
  ok("Library", "nav link resets the filters", await until(() => /^209 entries/.test(count()) && settled() && location.hash === "#/library"), count() + " " + location.hash);
  await go("#/library?cat=laws&j=IN", 50);
  ok("Library", "jurisdiction filter (India laws)", await until(() => titles() === "DPDP Act,DPDP Rules,SPDI Rules"), titles());
  ok("Library", "jurisdiction spotlight links to profile", await until(() => $(".lib-spot a").getAttribute("href") === "#/j/IN"));
  ok("Library", "act card shows year, status and source", await until(() => cards()[0].querySelector(".lib-year").textContent === "2023" && cards()[0].querySelector(".chip .dot") && cards()[0].querySelector(".cite .tier-1")));
  const jSel = $("#lib-j"); if (jSel) { jSel.value = "DE"; jSel.dispatchEvent(new Event("change", { bubbles: true })); }
  ok("Library", "EU GDPR listed for Germany", await until(() => settled() && titles().split(",").includes("EU GDPR") && location.hash.includes("j=DE")), titles() + " " + location.hash);
  const resetBtn = $(".lib-reset"); if (resetBtn) resetBtn.click();
  ok("Library", "clear filters", await until(() => /^209 entries/.test(count()) && settled() && location.hash === "#/library"), location.hash);
  const libQ = $("#lib-q");
  if (libQ) setVal(libQ, "information commissioner");
  ok("Library", "search finds the regulator", await until(() => location.hash.includes("q=information") && settled() && /Information Commissioner/.test((cards().find(c => c.classList.contains("cat-regulators")) || {}).textContent || "")), titles().slice(0, 100));
  if (libQ) setVal(libQ, "zzzzqq");
  ok("Library", "no-match message", await until(() => /Nothing matches/.test(text("#app"))));
  await go("#/library?cat=compliance&j=UK", 50);
  const breach = () => $('.lib-card[data-entry="ref-breach"]');
  ok("Library", "topic card narrows to the UK rule", await until(() => /United Kingdom/.test(breach().querySelector(".lib-peek").textContent)));
  ok("Library", "topic card shows coverage", await until(() => breach().querySelectorAll(".lib-cover-flags span").length === 32));
  await go("#/library?flagged=1", 50);
  ok("Library", "'needs checking' shows only flagged entries", await until(() => location.hash.includes("flagged") && settled() && cards().length > 0 && cards().every(c => c.querySelector(".lib-flag"))), cards().length);
  await go("#/library/entry/law-in-dpdp-act", 50);
  ok("Library entry", "act page renders", await until(() => text("#app h1") === "DPDP Act" && document.title === "DPDP Act · Library · DevPrivacy Atlas"), document.title);
  const head = text(".lib-entry-head");
  ok("Library entry", "year, status and review shown", /Enacted 2023/.test(head) && /Phasing in/.test(head) && /Draft · pending review/.test(head));
  ok("Library entry", "obligations each carry a source", $$(".lib-main .req").length >= 10 && $$(".lib-main .req").every(r => r.querySelector(".cite")), $$(".lib-main .req").length);
  ok("Library entry", "penalties cited", /250 crore/.test(text(".lib-penalty")) && $(".lib-penalty .cite"));
  ok("Library entry", "related entries listed", $$(".lib-entry-page .lib-grid .lib-card").length > 0);
  const lawFile = $$(".lib-side a").find(a => a.textContent === "Open law file");
  ok("Library entry", "links to the law file", lawFile && lawFile.getAttribute("href") === "#/law/IN/dpdp-act");
  if (lawFile) lawFile.click();
  ok("Library entry", "law file opens from the library", await until(() => $(".ld-hero") && location.hash === "#/law/IN/dpdp-act"));
  await go("#/library/entry/reg-uk-1", 50);
  ok("Library entry", "regulator page renders", await until(() => $(".lib-entry-head") && /Incident clock/.test(text(".lib-side")) && $$(".lib-lawlink").length > 0), text("#app h1"));
  await go("#/library/entry/ref-breach", 50);
  const rows = () => $$(".lib-table tbody tr").length;
  ok("Library entry", "topic page compares 32 jurisdictions", await until(() => rows() === 32), rows());
  const europe = $$(".lib-region .fchip").find(b => b.textContent.startsWith("Europe"));
  if (europe) europe.click();
  ok("Library entry", "region filter narrows the table", await until(() => rows() > 0 && rows() < 32), rows());
  ok("Library entry", "practice guidance labelled as not law", /not a legal requirement/.test(text(".lib-guidance")));
  await go("#/library/entry/law-uk-uk-gdpr", 50);
  ok("Library entry", "UK GDPR explains its 2016 text and 2021 start, with no open date question", await until(() => /Withdrawal\) Act 2018/.test(text(".lib-summary-card")) && /Enacted 2016/.test(text(".lib-entry-head"))) && !/Date needs a decision/.test(text("#app")));
  await go("#/library/entry/law-us-hipaa", 50);
  ok("Library entry", "a rules entry says Adopted, not Enacted", await until(() => /Adopted 2000/.test(text(".lib-entry-head")) && /Year adopted\s*2000/.test(text(".lib-side"))), text(".lib-entry-head"));
  await go("#/library/entry/law-ca-bill-c-36", 50);
  ok("Library entry", "a bill says it isn't enacted, instead of calling the date missing", await until(() => /Year enacted\s*Not enacted \(bill\)/.test(text(".lib-side")) && !/Not in the draft|No enactment date/.test(text("#app"))), text(".lib-side"));
  await go("#/library?cat=laws&j=CA", 50);
  const billCard = () => $$(".lib-card").find(c => /Bill C-36/.test(c.textContent));
  ok("Library", "a bill's card says Not enacted instead of Year —", await until(() => settled() && billCard() && billCard().querySelector(".lib-year").textContent === "Not enacted"), billCard() && billCard().querySelector(".lib-year").textContent);
  await go("#/library/entry/no-such-entry", 50);
  ok("Library entry", "unknown entry message", await until(() => /isn't in the knowledge base/.test(text("#app"))));
  await go("#/", 1200);
  q.value = "gdpr"; q.dispatchEvent(new Event("input"));
  const libRow = $$("#qres a").slice(-1)[0];
  ok("Library", "header search offers a library search", libRow && libRow.getAttribute("href") === "#/library?q=gdpr", libRow && libRow.getAttribute("href"));
  q.value = ""; q.dispatchEvent(new Event("input"));
  ok("Library", "footer version line", text("#ver") === "32 jurisdictions · 193 sources · dataset built 11 Dec 2026", text("#ver"));

  /* ── API ── */
  // A network error counts as a failed check (status 0) instead of stopping the whole run.
  const api = p => fetch("/api/v1" + p).then(async r => ({ status: r.status, body: await r.json() })).catch(e => ({ status: 0, body: { error: e.message, items: [], results: [] } }));
  const regs = await api("/entries?category=regulators&jurisdiction=UK");
  ok("API", "filter by category and jurisdiction", regs.status === 200 && regs.body.total > 0 && regs.body.items.every(e => e.category === "regulators" && e.jurisdiction.id === "UK"), regs.body.total);
  const srch = await api("/search?q=dpdp");
  ok("API", "search endpoint", srch.status === 200 && srch.body.results[0] && srch.body.results[0].shortName === "DPDP Act", srch.body.results[0] && srch.body.results[0].shortName);
  ok("API", "bad category is a 400", (await api("/entries?category=bogus")).status === 400);
  ok("API", "unknown route is a JSON 404", (await api("/nope")).status === 404);

  /* ── Wrap up ── */
  await go("#/", 800);
  ok("Global", "no script errors", errs.length === 0, errs.join(" | "));
  HTMLAnchorElement.prototype.click = origClick; window.print = origPrint;
  const fails = T.filter(t => !t.pass);
  return { total: T.length, passed: T.length - fails.length, failed: fails.map(f => `${f.area} › ${f.name}${f.info ? " [" + f.info + "]" : ""}`) };
})();
