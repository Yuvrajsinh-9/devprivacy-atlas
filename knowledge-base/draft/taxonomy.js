/*
 * Requirement taxonomy + compliance-checklist controls.
 * A "Requirement" in the data model = Jurisdiction × Topic. Each topic maps to a
 * checklist control (control, evidence, owner, risk) so one legal change updates
 * every country page, comparison and checklist that uses it.
 */
window.ATLAS = window.ATLAS || {};

ATLAS.TOPICS = [
  { key: "scope", label: "Scope & reach", group: "Scope" },
  { key: "lawfulBasis", label: "Consent & lawful basis", group: "Product & UX",
    control: "Map every feature and data pipeline to a purpose and lawful basis; run a consent service that logs each opt-in and opt-out.",
    evidence: "Purpose register per feature; consent logs (user, purpose, timestamp, notice version)", owner: "Product + Engineering", risk: "high" },
  { key: "notice", label: "Privacy notice in app & web", group: "Product & UX",
    control: "Ship versioned privacy notices in the app and website, plus just-in-time notices at sign-up and permission prompts.",
    evidence: "Notice version history in the repo or CMS; screenshots of collection points", owner: "Product + Legal", risk: "medium" },
  { key: "rightsNote", label: "User data requests (DSAR)", group: "Product & UX",
    control: "Build a DSAR pipeline: intake → identity check → find data across services → export or delete → close within each statutory deadline.",
    evidence: "DSAR ticket log with received/closed dates; SLA dashboard; runbook; appeal records", owner: "Engineering + Privacy Ops", risk: "high" },
  { key: "breach", label: "Incident & breach reporting", group: "Security & SOC",
    control: "Wire SIEM alerts into an incident runbook that carries each jurisdiction's notification clock and regulator contact.",
    evidence: "IR runbook; incident / breach register; tabletop exercise record", owner: "Security / SOC", risk: "high" },
  { key: "security", label: "Security controls", group: "Security & SOC",
    control: "Encrypt, restrict and log access to personal data; patch, scan and test restores — and document the measures.",
    evidence: "Security policy; KMS and IAM configuration; access reviews; pen-test reports", owner: "Security engineering", risk: "high" },
  { key: "vendors", label: "Vendors, SaaS & cloud processors", group: "Cloud & vendors",
    control: "Keep an inventory of every vendor, SaaS tool and API that receives personal data, each with signed data-processing terms.",
    evidence: "Signed DPAs; vendor / sub-processor inventory; integration review records", owner: "IT procurement + Security", risk: "medium" },
  { key: "dpia", label: "Privacy impact assessments (DPIA)", group: "Governance",
    control: "Add a privacy review gate to the SDLC and complete a DPIA / risk assessment before high-risk features launch.",
    evidence: "DPIA screening in design docs or tickets; completed assessments with sign-off", owner: "Engineering + Privacy", risk: "medium" },
  { key: "dpo", label: "DPO / privacy officer", group: "Governance",
    control: "Appoint a DPO / privacy officer where required and publish the contact in the app and website.",
    evidence: "Appointment record; published contact; regulator notification if needed", owner: "Leadership / CISO", risk: "medium" },
  { key: "transfers", label: "Cross-border transfers & cloud regions", group: "Cloud & vendors", when: (i) => i.transfers,
    control: "Map the cloud region of every datastore, backup and support team, and put the required transfer mechanism in place (adequacy, SCCs/IDTA, consent, filing).",
    evidence: "Region map / data-flow diagram; transfer register; signed SCCs/IDTA; transfer impact assessments; filings", owner: "Cloud / infra + Legal", risk: "high" },
  { key: "retention", label: "Retention & deletion", group: "Data engineering",
    control: "Set a retention period per data category and enforce it with TTLs, lifecycle rules and deletion jobs, including backups and logs.",
    evidence: "Retention schedule; lifecycle / TTL configuration; deletion job logs", owner: "Data engineering", risk: "medium" },
  { key: "children", label: "Children's data & age checks", group: "Special data", when: (i) => i.data.includes("children") || i.business === "edtech",
    control: "Age assurance and parental-consent flows; switch off profiling, tracking and ad SDKs for minors.",
    evidence: "Age-gate design; parental-consent records; ad / SDK configuration for child accounts", owner: "Product + Engineering", risk: "high" },
  { key: "sensitive", label: "Sensitive / special-category data", group: "Special data", when: (i) => i.data.some(d => ATLAS.SENSITIVE.includes(d)),
    control: "Tag sensitive fields in the schema, apply the stricter legal condition (explicit / opt-in consent) and tighter access controls.",
    evidence: "Data catalogue with sensitivity tags; explicit-consent records; access restrictions", owner: "Data engineering + Security", risk: "high" },
  { key: "tracking", label: "Cookies, SDKs & tracking", group: "Special data", when: (i) => i.monitors || ["adtech", "ecommerce"].includes(i.business),
    control: "Run consent management for cookies, pixels and mobile SDKs; honour opt-outs and browser signals (e.g. Global Privacy Control); marketing consent.",
    evidence: "CMP configuration; tag / SDK inventory; GPC handling test; marketing consent records", owner: "Web & mobile engineering + Marketing", risk: "medium" },
  { key: "registration", label: "Registration & fees", group: "Governance",
    control: "Complete regulator registrations and pay required fees.",
    evidence: "Registration certificates / receipts", owner: "Legal / Compliance", risk: "low" },
  { key: "representative", label: "Local representative", group: "Governance", when: () => true, onlyIfNotEstablished: true,
    control: "Appoint a local representative where you target the market without an establishment.",
    evidence: "Representative agreement; published contact", owner: "Legal / Compliance", risk: "medium" },
  { key: "penalties", label: "Penalties (exposure)", group: "Enforcement" }
];

ATLAS.TOPIC = Object.fromEntries(ATLAS.TOPICS.map(t => [t.key, t]));

ATLAS.BUSINESS = [
  { id: "saas", label: "SaaS / B2B software" },
  { id: "ecommerce", label: "E-commerce platform / marketplace" },
  { id: "healthcare", label: "Health-tech software" },
  { id: "finance", label: "Fintech / payments software" },
  { id: "edtech", label: "EdTech / children's apps" },
  { id: "adtech", label: "Ad-tech / martech platform" },
  { id: "itservices", label: "IT services / outsourcing (MSP, BPO)" },
  { id: "employer", label: "Internal IT / HR systems" },
  { id: "other", label: "Other software / IT" }
];

ATLAS.DATA = [
  { id: "contact", label: "Account & contact data (name, email, phone)" },
  { id: "purchase", label: "Usage, telemetry & purchase history" },
  { id: "financial", label: "Payment / financial data" },
  { id: "health", label: "Health data" },
  { id: "biometric", label: "Biometric data (face, fingerprint, voice)" },
  { id: "location", label: "Precise location (GPS)" },
  { id: "children", label: "Children's data" },
  { id: "employee", label: "Employee / HR data" }
];
ATLAS.SENSITIVE = ["financial", "health", "biometric", "location", "children"];

ATLAS.US_VOLUME = [
  { id: 0, label: "Fewer than 10,000" },
  { id: 10000, label: "10,000 – 24,999" },
  { id: 25000, label: "25,000 – 34,999" },
  { id: 35000, label: "35,000 – 99,999" },
  { id: 100000, label: "100,000 or more" }
];
ATLAS.US_SALE = [
  { id: "none", label: "We don't sell or share personal data" },
  { id: "some", label: "We sell/share data — under 20% of revenue" },
  { id: "over20", label: "20–50% of revenue from selling/sharing data" },
  { id: "over50", label: "Over 50% of revenue from selling/sharing data" }
];

ATLAS.STATUS = {
  "in-force": { label: "In force", tone: "ok" },
  "phasing-in": { label: "Phasing in", tone: "warn" },
  "sectoral": { label: "Sectoral only", tone: "info" },
  "proposed": { label: "Proposed", tone: "purple" },
  "adopted": { label: "Adopted, not yet applicable", tone: "warn" },
  "lapsed": { label: "Lapsed", tone: "muted" },
  "being-replaced": { label: "Being replaced", tone: "muted" }
};

ATLAS.EVENT_KINDS = {
  enacted: "Enacted", effective: "Takes effect", amendment: "Amendment", rules: "Rules / regulations",
  guidance: "Guidance / decision", proposal: "Proposal", enforcement: "Enforcement"
};

/* Tile-grid "map" positions [row, col] — a cartogram, not a geographic projection. */
ATLAS.GRID = {
  "CA": [1, 2], "US-CA": [2, 1], "US-CO": [2, 2], "US-CT": [2, 3], "US": [3, 1], "US-TX": [3, 2], "US-VA": [3, 3],
  "BR": [5, 3],
  "UK": [1, 5], "EU": [2, 5], "DE": [1, 6],
  "NG": [4, 5], "KE": [4, 7], "ZA": [5, 6],
  "SA": [3, 7], "AE": [3, 8], "IN": [3, 9],
  "CN": [2, 10], "KR": [2, 11], "JP": [2, 12], "SG": [4, 10], "AU": [5, 11],
  "CH": [2, 6], "TR": [2, 7], "IL": [3, 6], "MX": [4, 2], "CL": [6, 2], "AR": [6, 3],
  "VN": [3, 10], "PH": [3, 11], "ID": [4, 11], "NZ": [5, 12]
};
