/**
 * Boots the original page code inside the React app.
 *
 * The nine existing pages (explorer + globe, country profiles, law files, starter, checklist,
 * compare, regulators, change feed, method) keep their tested code in /public/legacy. They read
 * window.ATLAS, which is now filled from the API instead of from static data files.
 */
import { getDataset } from "./api.js";

// index.html preloads all of these, so by the time the dataset has arrived
// they are usually downloaded already. Keep the URLs in step with the preload links there.
// The globe libraries are optional: without them the globe falls back to a tile grid, as before.
const LIBS = [
  "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js",
  "https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js"
];
const SCRIPTS = ["engine.js", "globe.js", "app.js", "lawdoc.js", "checklist.js"];

/** Adds a script that downloads in parallel with the others but runs in the order added. */
function addScript(src, { optional = false } = {}) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => (optional ? resolve() : reject(new Error(`Couldn't load ${src}`)));
    document.body.appendChild(s);
  });
}

let booted = null;
/** Loads the dataset from the API, then runs the globe libraries and page scripts in order. Runs once. */
export function bootLegacy() {
  if (!booted) {
    booted = (async () => {
      const data = await getDataset();
      window.ATLAS = data;
      await Promise.all([
        ...LIBS.map(src => addScript(src, { optional: true })),
        ...SCRIPTS.map(f => addScript(`${import.meta.env.BASE_URL}legacy/${f}`))
      ]);
      if (!window.ATLAS.UI || !window.ATLAS.UI.view) throw new Error("The page code didn't start.");
      return window.ATLAS;
    })();
    booted.catch(() => { booted = null; }); // allow a retry
  }
  return booted;
}
