import SiteSearch from "./SiteSearch.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export const NAV = [
  { id: "explorer", href: "#/", label: "Explorer" },
  { id: "library", href: "#/library", label: "Library" },
  { id: "starter", href: "#/starter", label: "Compliance starter" },
  { id: "checklist", href: "#/checklist", label: "Checklist" },
  { id: "compare", href: "#/compare", label: "Compare" },
  { id: "regulators", href: "#/regulators", label: "Regulators" },
  { id: "changes", href: "#/changes", label: "Change feed" },
  { id: "method", href: "#/method", label: "Method" }
];

export function BrandMark() {
  return (
    <span className="brand-mark" title="Globe with a shield and section sign — privacy law worldwide">
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="16" cy="16" r="11.25" />
          <ellipse cx="16" cy="16" rx="5" ry="11.25" strokeOpacity=".6" />
          <path d="M5.6 11.5h20.8M5.6 20.5h20.8" strokeOpacity=".6" />
        </g>
        <path d="M16 8.6l6.2 2.3v4.6c0 4-2.7 6.7-6.2 8-3.5-1.3-6.2-4-6.2-8v-4.6z" fill="currentColor" style={{ stroke: "var(--accent)" }} strokeWidth="1.6" strokeLinejoin="round" />
        <text x="16" y="19.6" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="700" fontSize="10" style={{ fill: "var(--accent)" }}>§</text>
      </svg>
    </span>
  );
}

/** Site header: brand, main navigation, search and theme toggle. `active` is the nav id to highlight. */
export default function SiteHeader({ active, ready }) {
  return (
    <header className="site">
      <div className="wrap">
        <a className="brand" href="#/"><BrandMark /><span className="brand-name">DevPrivacy Atlas</span></a>
        <nav className="main" aria-label="Main">
          {NAV.map(n => (
            <a key={n.id} href={n.href} data-nav={n.id} className={active === n.id ? "active" : undefined} aria-current={active === n.id ? "page" : undefined}>{n.label}</a>
          ))}
        </nav>
        <SiteSearch ready={ready} />
        <ThemeToggle />
      </div>
    </header>
  );
}
