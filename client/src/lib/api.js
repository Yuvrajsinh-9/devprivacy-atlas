/** Thin client for the Node API (/api/v1). Same origin in production; proxied by Vite in development. */
import { useEffect, useState } from "react";

const BASE = (import.meta.env.VITE_API_BASE || "") + "/api/v1";

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// How long the server may take to start answering. It doesn't limit the download itself, so
// slow connections still get large responses. After a timeout, a network error or a 502/503/504
// the request is tried once more; after that the error is shown with a "Try again" button.
export const TIMEOUT_MS = 6000;
const RETRY_STATUS = new Set([502, 503, 504]);
const ATTEMPTS = 2;

export async function api(path, params, { signal } = {}) {
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false)).toString() : "";
  const url = `${BASE}${path}${qs ? "?" + qs : ""}`;
  for (let attempt = 1; ; attempt++) {
    const ctrl = new AbortController();
    const relay = () => ctrl.abort(); // the caller's signal (e.g. the page changed) cancels this attempt
    if (signal) { if (signal.aborted) ctrl.abort(); else signal.addEventListener("abort", relay, { once: true }); }
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
      clearTimeout(timer);
      if (RETRY_STATUS.has(res.status) && attempt < ATTEMPTS) continue;
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new ApiError(res.status, (body && body.message) || `Request failed (${res.status})`);
      return body;
    } catch (e) {
      clearTimeout(timer);
      if (signal && signal.aborted) throw e;         // cancelled by the caller: not an error to show
      if (e instanceof ApiError) throw e;            // the server answered with an error
      if (attempt < ATTEMPTS) continue;              // timeout or network error: try once more
      throw timedOut ? new ApiError(0, "The server took too long to answer") : new ApiError(0, "Couldn't reach the server");
    } finally {
      if (signal) signal.removeEventListener("abort", relay);
    }
  }
}

/**
 * The full dataset. index.html starts this request before the app has even loaded
 * (window.__datasetRequest); reuse it once if it answers in time, otherwise ask again.
 */
export async function getDataset(opts) {
  const early = !import.meta.env.VITE_API_BASE && window.__datasetRequest;
  window.__datasetRequest = null;
  if (early) {
    const res = await Promise.race([early, new Promise(r => setTimeout(() => r(null), TIMEOUT_MS))]);
    const body = res && res.ok ? await res.json().catch(() => null) : null;
    if (body) return body;
  }
  return api("/dataset", null, opts);
}
export const listEntries = (params, opts) => api("/entries", params, opts);
export const getEntry = (id, params, opts) => api(`/entries/${encodeURIComponent(id)}`, params, opts);
export const getJurisdictions = opts => api("/jurisdictions", null, opts);
export const getCategories = opts => api("/categories", null, opts);
export const getFlags = (params, opts) => api("/flags", params, opts);

/**
 * Runs an API call when `key` changes and tracks loading / error / data.
 * Stale responses are dropped (each run aborts the one before).
 */
export function useApi(fn, key) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  useEffect(() => {
    const ctrl = new AbortController();
    setState(s => ({ loading: true, error: null, data: s.data }));
    fn({ signal: ctrl.signal })
      .then(data => setState({ loading: false, error: null, data }))
      .catch(error => { if (error.name !== "AbortError") setState({ loading: false, error, data: null }); });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}
