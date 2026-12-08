import ActCard from "./ActCard.jsx";
import RegulatorCard from "./RegulatorCard.jsx";
import ReferenceCard from "./ReferenceCard.jsx";
import SectorRuleCard from "./SectorRuleCard.jsx";

/** Picks the right card for an entry. `jurisdiction` narrows topic references to one country. */
export default function EntryCard({ entry, jurisdiction }) {
  if (entry.category === "laws") return <ActCard entry={entry} jurisdiction={jurisdiction} />;
  if (entry.category === "regulators") return <RegulatorCard entry={entry} jurisdiction={jurisdiction} />;
  if (entry.type === "sector-rule") return <SectorRuleCard entry={entry} jurisdiction={jurisdiction} />;
  return <ReferenceCard entry={entry} jurisdiction={jurisdiction} />;
}
