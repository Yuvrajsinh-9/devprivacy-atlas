/** Loading, empty and error states shared by the Library pages and the app shell. */
import { useEffect, useState } from "react";

/**
 * Shown while something is still loading after `after` ms, so a slow or stalled request
 * never looks like a page that will load any moment. Unmounting it (loading done) resets it.
 */
export function SlowNotice({ after = 3000, onRetry, retryLabel = "Try again" }) {
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), after); return () => clearTimeout(t); }, [after]);
  if (!show) return null;
  return (
    <p className="lib-slow" role="status">
      <span>Still loading… this is taking longer than usual.</span>
      {onRetry && <button type="button" className="btn sm" onClick={onRetry}>{retryLabel}</button>}
    </p>
  );
}

export function SkeletonCards({ n = 6 }) {
  return (
    <div className="lib-grid" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div className="card lib-card lib-skel" key={i}>
          <span className="sk w30" /><span className="sk h20 w70" /><span className="sk w50" /><span className="sk w90" /><span className="sk w80" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="lib-page-skel" aria-busy="true" aria-label="Loading">
      <SlowNotice onRetry={() => window.location.reload()} retryLabel="Reload the page" />
      <div className="hero"><div><span className="sk w30" /><span className="sk h40 w80" /><span className="sk w70" /><span className="sk w50" /></div><div className="sk h120" /></div>
      <div className="section"><SkeletonCards n={6} /></div>
    </div>
  );
}

export function EmptyState({ icon = "🔎", title, children, action }) {
  return (
    <div className="card empty lib-empty">
      <div className="big" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {children && <p className="ink2">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState icon="⚠️" title="Couldn't load this from the API" action={onRetry && <button className="btn" onClick={onRetry}>Try again</button>}>
      {error ? error.message : "Unknown error"}. Check that the server is running.
    </EmptyState>
  );
}
