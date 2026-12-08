import { fmtDate } from "../lib/format.js";

export function DisclaimerBar() {
  return (
    <div className="disclaimer-bar" role="note">
      <div className="wrap"><strong>General information, not legal advice.</strong><span>Laws change and interpretations vary — confirm with qualified local counsel before relying on anything here.</span></div>
    </div>
  );
}

/** Footer; the version line shows once the dataset has loaded from the API. */
export default function SiteFooter({ meta }) {
  return (
    <footer className="site">
      <div className="wrap cols">
        <div>
          <p><strong>DevPrivacy Atlas</strong> gives software, IT and corporate teams general legal information drawn from official sources. It is not legal advice, does not create a lawyer–client relationship, and never certifies compliance. Records labelled “Draft” have not yet been verified by a legal reviewer.</p>
          <p>Official texts remain the authoritative versions. Translations are unofficial unless stated.</p>
        </div>
        <div>
          <p id="ver">{meta ? `${meta.jurisdictions} jurisdictions · ${meta.sources} sources · dataset built ${fmtDate(meta.builtAt)}` : ""}</p>
          <p><a href="#/library">Knowledge library</a> · <a href="#/method">Methodology & source tiers</a></p>
        </div>
      </div>
    </footer>
  );
}
