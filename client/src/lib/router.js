/**
 * Hash routing. URLs are unchanged from the static site (#/j/IN, #/law/IN/dpdp-act,
 * #/checklist?s=launch …) so saved links and bookmarks keep working.
 */
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

/** Pages still drawn by the original page code (see LegacyView). */
const LEGACY = ["compare", "starter", "regulators", "changes", "method", "checklist"];

export function parseHash(hash) {
  let raw = (hash || "").replace(/^#/, "") || "/";
  if (/^\/laws(\/|$|\?)/.test(raw)) { // old link to the removed law-files page
    history.replaceState(null, "", "#/?list=laws");
    raw = "/?list=laws";
  }
  const [path, qs] = raw.split("?");
  const q = new URLSearchParams(qs || "");
  const parts = path.split("/").filter(Boolean);
  const base = { hash: "#" + raw, path, q };
  if (parts[0] === "library") {
    if (parts[1] === "entry" && parts[2]) return { ...base, kind: "entry", name: "entry", id: decodeURIComponent(parts[2]), nav: "library" };
    return { ...base, kind: "library", name: "library", nav: "library" };
  }
  if (parts[0] === "j" && parts[1]) return { ...base, kind: "legacy", name: "country", arg: decodeURIComponent(parts[1]), nav: "explorer" };
  if (parts[0] === "law" && parts[1]) return { ...base, kind: "legacy", name: "law", arg: { jid: decodeURIComponent(parts[1]), slug: decodeURIComponent(parts[2] || "0") }, nav: "explorer" };
  if (LEGACY.includes(parts[0])) return { ...base, kind: "legacy", name: parts[0], arg: q, nav: parts[0] };
  return { ...base, kind: "legacy", name: "explorer", arg: q, nav: "explorer" };
}

const TITLES = {
  explorer: "DevPrivacy Atlas · for IT & software teams", compare: "Compare · DevPrivacy Atlas", starter: "Compliance starter · DevPrivacy Atlas",
  checklist: "Checklist · DevPrivacy Atlas", regulators: "Regulators · DevPrivacy Atlas", changes: "Change feed · DevPrivacy Atlas",
  method: "Methodology · DevPrivacy Atlas", library: "Library · DevPrivacy Atlas"
};
/** Default title for a route; country, law and entry pages set a more specific one. */
export const titleFor = route => TITLES[route.name] || "DevPrivacy Atlas";

/**
 * Current location, re-read synchronously on every hash change (the old router did the same).
 * `n` counts navigations, so going back to the same hash (after filters rewrote the address
 * with replaceHash) still re-renders the page, exactly like the old hashchange handler.
 */
export function useHashRoute() {
  const [loc, setLoc] = useState(() => ({ hash: window.location.hash, n: 0 }));
  useEffect(() => {
    const onChange = () => flushSync(() => setLoc(l => ({ hash: window.location.hash, n: l.n + 1 })));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return loc;
}

/** Update the address without a navigation (keeps filters shareable, like the Checklist page does). */
export function replaceHash(hash) {
  if (window.location.hash !== hash) history.replaceState(null, "", hash);
}
