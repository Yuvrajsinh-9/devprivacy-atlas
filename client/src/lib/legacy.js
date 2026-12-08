/**
 * Boots the original page code inside the React app.
 *
 * The nine existing pages (explorer + globe, country profiles, law files, starter, checklist,
 * compare, regulators, change feed, method) keep their tested code in /public/legacy. They read
 * window.ATLAS, which is now filled from the API instead of from static data files.
 */
import { getDataset } from "./api.js";

const SCRIPTS = ["engine.js", "globe.js", "app.js", "lawdoc.js", "checklist.js"];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Couldn't load ${src}`));
    document.body.appendChild(s);
  });
}

let booted = null;
/** Loads the dataset from the API, then the page scripts in their original order. Runs once. */
export function bootLegacy() {
  if (!booted) {
    booted = (async () => {
      const data = await getDataset();
      window.ATLAS = data;
      for (const f of SCRIPTS) await loadScript(`${import.meta.env.BASE_URL}legacy/${f}`);
      if (!window.ATLAS.UI || !window.ATLAS.UI.view) throw new Error("The page code didn't start.");
      return window.ATLAS;
    })();
    booted.catch(() => { booted = null; }); // allow a retry
  }
  return booted;
}
