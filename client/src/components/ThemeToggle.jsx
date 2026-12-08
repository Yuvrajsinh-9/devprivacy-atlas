/** Light / dark toggle. Saves the choice under the same key as before (pla:theme). */
export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("pla:theme", JSON.stringify(next)); } catch (e) { /* storage unavailable */ }
  };
  return (
    <button className="theme-btn" id="theme" title="Toggle light / dark" aria-label="Toggle colour theme" onClick={toggle}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
    </button>
  );
}
