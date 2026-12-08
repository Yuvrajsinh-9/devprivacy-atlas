/** Thin client for the Node API (/api/v1). Same origin in production; proxied by Vite in development. */
import { useEffect, useState } from "react";

const BASE = (import.meta.env.VITE_API_BASE || "") + "/api/v1";

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export async function api(path, params, { signal } = {}) {
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false)).toString() : "";
  const res = await fetch(`${BASE}${path}${qs ? "?" + qs : ""}`, { signal, headers: { Accept: "application/json" } });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (body && body.message) || `Request failed (${res.status})`);
  return body;
}

export const getDataset = opts => api("/dataset", null, opts);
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
