import { useLayoutEffect, useRef } from "react";
import { titleFor } from "../lib/router.js";

/**
 * Bridge to the original page code. Mounts `view[name](arg)` into its own element, runs the
 * view's `.after` hook, and its `.cleanup` hook on leave, exactly like the old router did, so
 * the globe, starter, checklist, compare, change feed and law files behave as before.
 * Mounting happens in a layout effect, synchronously with the route change.
 */
export default function LegacyView({ route }) {
  const el = useRef(null);
  useLayoutEffect(() => {
    const A = window.ATLAS, view = A.UI.view, v = view[route.name];
    const mount = () => {
      document.title = titleFor(route); // the view may replace it with a more specific title
      el.current.innerHTML = v(route.arg);
      if (v.after) v.after(route.arg);
    };
    mount();
    A.host = { rerender: () => { if (v.cleanup) v.cleanup(); mount(); } };
    return () => {
      if (v.cleanup) v.cleanup();
      if (A.host && A.host.rerender) A.host = null;
    };
    // `route` changes on every hashchange, so the view re-renders on each one, as before.
  }, [route]);
  return <div ref={el} className="legacy-view" />;
}
