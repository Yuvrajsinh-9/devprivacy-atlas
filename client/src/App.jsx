import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter, { DisclaimerBar } from "./components/SiteFooter.jsx";
import LegacyView from "./components/LegacyView.jsx";
import { PageSkeleton } from "./components/library/Feedback.jsx";
import LibraryPage from "./pages/LibraryPage.jsx";
import EntryPage from "./pages/EntryPage.jsx";
import { parseHash, useHashRoute } from "./lib/router.js";
import { bootLegacy } from "./lib/legacy.js";

/**
 * App shell. Loads the knowledge base from the API, then shows the page for the current
 * #hash route: a Library page (React) or one of the existing pages through LegacyView.
 */
export default function App() {
  const loc = useHashRoute();
  const route = useMemo(() => ({ ...parseHash(loc.hash), n: loc.n }), [loc]);
  const [boot, setBoot] = useState({ status: "loading", error: null, meta: null });
  const lastPath = useRef(null);

  const start = () => {
    setBoot({ status: "loading", error: null, meta: null });
    bootLegacy()
      .then(A => setBoot({ status: "ready", error: null, meta: { ...A.meta, jurisdictions: A.J.length, sources: Object.keys(A.SOURCES).length } }))
      .catch(error => setBoot({ status: "error", error, meta: null }));
  };
  useEffect(start, []);

  // Printing shows everything: open every folded section and uncap long lists, then restore.
  useEffect(() => {
    let opened = [];
    const before = () => {
      document.documentElement.classList.add("printing");
      opened = [...document.querySelectorAll("details.fold:not([open])")];
      opened.forEach(d => { d.open = true; });
    };
    const after = () => {
      document.documentElement.classList.remove("printing");
      opened.forEach(d => { d.open = false; });
      opened = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);

  // Scroll to the top when the page (not just its query string) changes, as before.
  useLayoutEffect(() => {
    if (boot.status !== "ready") return;
    if (lastPath.current !== null && lastPath.current !== route.path) window.scrollTo(0, 0);
    lastPath.current = route.path;
  }, [route.path, boot.status]);

  let page;
  if (boot.status === "loading") page = <PageSkeleton />;
  else if (boot.status === "error") page = (
    <div className="empty boot-error">
      <div className="big">⚠️</div>
      <h1>The knowledge base didn't load</h1>
      <p className="ink2">{boot.error.message}. Check that the API server is running (<code>npm run dev</code> or <code>npm start</code>), then try again.</p>
      <button className="btn primary" onClick={start}>Try again</button>
    </div>
  );
  else if (route.kind === "library") page = <LibraryPage key={route.n} route={route} />;
  else if (route.kind === "entry") page = <EntryPage key={route.n} route={route} />;
  else page = <LegacyView route={route} />;

  return (
    <>
      <DisclaimerBar />
      <SiteHeader active={route.nav} ready={boot.status === "ready"} />
      <main><div className="wrap" id="app">{page}</div></main>
      <SiteFooter meta={boot.meta} />
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
    </>
  );
}
