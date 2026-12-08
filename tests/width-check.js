// Checks every page for horizontal overflow and hidden main-nav links at the current window width.
// Below the header breakpoint the nav is a full-width strip that scrolls sideways by design, so only overflow counts there.
window.__widthCheck = (async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pages = ["#/", "#/?list=laws", "#/starter", "#/checklist?s=launch,incident,review&j=IN,UK,DE,US-CA,BR&d=abroad,children,sensitive,employee", "#/compare?ids=EU,UK,IN,US-CA,BR", "#/regulators", "#/changes", "#/method", "#/j/DE", "#/j/US-CA", "#/law/IN/dpdp-act", "#/law/EU/gdpr",
    "#/library", "#/library?cat=compliance&j=UK", "#/library?cat=laws&j=IN&flagged=1", "#/library/entry/law-in-dpdp-act", "#/library/entry/reg-uk-1", "#/library/entry/ref-rights-note"];
  const bad = [];
  for (const p of pages) {
    location.hash = p; await wait(p.startsWith("#/?") || p === "#/" ? 1500 : p.startsWith("#/library") ? 900 : 450);
    const n = document.querySelector("nav.main");
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const navStrip = getComputedStyle(n).flexBasis === "100%";
    const hiddenNav = navStrip ? 0 : n.scrollWidth - n.clientWidth;
    if (over > 0 || hiddenNav > 0) {
      const W = document.documentElement.clientWidth;
      const culprit = [...document.querySelectorAll("#app *")].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.right > W + 1; }).slice(-1).map(el => `${el.tagName}.${[...el.classList].join(".")}`)[0] || "";
      bad.push(`${p} overflow=${over} navHidden=${hiddenNav} ${culprit}`);
    }
  }
  return { width: innerWidth, bad };
})();
