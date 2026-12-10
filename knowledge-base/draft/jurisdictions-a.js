/*
 * Jurisdiction records (part A): EU, Germany, UK, India, US federal, US states.
 *
 * Each record follows the normalized model:
 *   Jurisdiction → Laws (with status/dates/source) → Regulators → Requirements (topics)
 *   → Rights → Cross-border rule (topics.transfers) → Sector rules → Amendments (timeline)
 *
 * Every requirement carries a citation {src, pin} that resolves to ATLAS.SOURCES.
 * Review status "draft" = AI-assisted draft, pending verification by a legal
 * researcher against Tier 1 sources. Only a reviewer can set status "verified".
 */
window.ATLAS = window.ATLAS || {};
ATLAS.J = ATLAS.J || [];

ATLAS.T = (text, src, pin) => ({ text, cite: src ? { src, pin: pin || "" } : null });
ATLAS.L = (o) => Object.assign({ kind: "statute", status: "in-force", lang: "en" }, o);
ATLAS.E = (date, kind, title, src, note) => ({ date, kind, title, src, note: note || "" });

ATLAS.RIGHTS = {
  info: "Be informed / right to know",
  access: "Access",
  rectify: "Correction",
  erase: "Deletion / erasure",
  restrict: "Restriction",
  port: "Portability",
  object: "Objection",
  adm: "Automated-decision safeguards",
  withdraw: "Withdraw consent",
  optout_sale: "Opt out of sale / sharing",
  optout_ads: "Opt out of targeted ads",
  optout_profiling: "Opt out of profiling",
  limit_sensitive: "Limit sensitive-data use",
  appeal: "Appeal a refusal",
  grievance: "Grievance redressal",
  nominate: "Nominate a representative",
  complain: "Complain to regulator"
};

(function () {
  const { T, L, E } = ATLAS;
  const DRAFT = (next) => ({ status: "draft", drafted: "2026-12-04", lastReviewed: null, nextDue: next || "2027-03-04", reviewer: null });

  /* ───────────────────────── European Union ───────────────────────── */
  ATLAS.J.push({
    id: "EU", name: "European Union", flag: "🇪🇺", iso: "EU", region: "Europe", legalSystem: "Supranational (civil law members)",
    currency: "EUR", status: "in-force",
    headline: "One regulation for all 27 member states (plus EEA via the EEA Agreement), enforced by national supervisory authorities coordinated by the EDPB.",
    statusNote: "GDPR is in force. A new GDPR procedural regulation (2025/2518) applies from 2 April 2027. The 'Digital Omnibus' (COM(2025) 837) is still a proposal: the Council agreed its position on 21 Oct 2026 and Parliament's committee vote is pending.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to processing in the context of an establishment in the EU, wherever the processing happens.", "eu-gdpr", "Art. 3(1)"),
      reachText: T("Applies to non-EU organisations that offer goods or services to people in the EU, or monitor their behaviour in the EU.", "eu-gdpr", "Art. 3(2)") },
    laws: [
      L({ title: "General Data Protection Regulation", short: "EU GDPR", number: "Regulation (EU) 2016/679", enacted: "2016-04-27", effective: "2018-05-25", src: "eu-gdpr" }),
      L({ title: "ePrivacy Directive (cookies, e-marketing)", short: "ePrivacy", number: "Directive 2002/58/EC, as amended", kind: "directive", enacted: "2002-07-12", effective: "2003-10-31", src: "eu-eprivacy", note: "Implemented through national laws (e.g. Germany's TDDDG)." }),
      L({ title: "Digital Omnibus — targeted amendments to GDPR and cookie rules", short: "Digital Omnibus", number: "COM(2025) 837 · 2025/0360(COD)", kind: "proposal", status: "proposed", enacted: null, effective: null, src: "eu-omnibus-oeil", note: "Proposal only. Council mandate agreed 21 Oct 2026; Parliament committee vote still pending as of 10 Dec 2026." }),
      L({ title: "GDPR Procedural Regulation (cross-border enforcement)", short: "GDPR Procedural Reg.", number: "Regulation (EU) 2025/2518", status: "adopted", enacted: "2025-11-26", effective: "2027-04-02", src: "eu-procreg", note: "In force 1 Jan 2026; applies from 2 Apr 2027." })
    ],
    regulators: [
      { name: "European Data Protection Board (EDPB)", url: "https://www.edpb.europa.eu/", complaint: "https://www.edpb.europa.eu/about-edpb/about-edpb/members_en", powers: "Consistency mechanism, binding decisions in cross-border disputes, guidelines." },
      { name: "National supervisory authorities (one per member state)", url: "https://www.edpb.europa.eu/about-edpb/about-edpb/members_en", complaint: "https://www.edpb.europa.eu/about-edpb/about-edpb/members_en", powers: "Investigations, corrective orders, fines. Lead authority under the one-stop-shop for cross-border processing." }
    ],
    topics: {
      scope: T("Applies to controllers and processors established in the EU, and to non-EU organisations offering goods/services to, or monitoring, people in the EU.", "eu-gdpr", "Art. 2–3"),
      lawfulBasis: T("One of six lawful bases is required: consent, contract, legal obligation, vital interests, public task or legitimate interests. Consent must be freely given, specific, informed, unambiguous and withdrawable.", "eu-gdpr", "Art. 6–7"),
      notice: T("Give transparent information at collection: identity, purposes and bases, recipients, transfers, retention, rights and the right to complain.", "eu-gdpr", "Art. 12–14"),
      rightsNote: T("Respond within one month; extendable by two further months for complex or numerous requests. Free of charge in most cases.", "eu-gdpr", "Art. 12(3)"),
      breach: T("Notify the competent supervisory authority within 72 hours of becoming aware, unless the breach is unlikely to result in risk. Tell affected individuals without undue delay if the risk is high.", "eu-gdpr", "Art. 33–34"),
      security: T("Implement appropriate technical and organisational measures (e.g. pseudonymisation, encryption, resilience, regular testing).", "eu-gdpr", "Art. 32"),
      vendors: T("Use processors only under a written contract containing the mandatory Article 28 terms; processors need authorisation for sub-processors.", "eu-gdpr", "Art. 28"),
      dpia: T("A DPIA is required before processing likely to result in high risk — e.g. large-scale special-category data, systematic monitoring of public areas, significant automated decisions.", "eu-gdpr", "Art. 35"),
      dpo: T("A DPO is mandatory for public authorities and where core activities involve large-scale regular and systematic monitoring or large-scale special-category data. Member states may require more.", "eu-gdpr", "Art. 37"),
      transfers: T("Transfers outside the EEA need an adequacy decision (incl. the EU–US Data Privacy Framework for certified US companies), Standard Contractual Clauses with a transfer impact assessment, BCRs, or an Article 49 derogation.", "eu-gdpr", "Art. 44–49"),
      retention: T("Storage limitation: keep identifiable data no longer than necessary for the purpose.", "eu-gdpr", "Art. 5(1)(e)"),
      children: T("Online services relying on consent need parental authorisation below 16; member states may set 13–16.", "eu-gdpr", "Art. 8"),
      sensitive: T("Special-category data (health, biometric, genetic, racial/ethnic origin, political opinions, religion, union membership, sex life/orientation) is prohibited unless an Article 9(2) condition applies.", "eu-gdpr", "Art. 9–10"),
      tracking: T("Storing or reading information on a user's device (cookies, SDKs, pixels) requires prior consent unless strictly necessary — implemented in national ePrivacy laws.", "eu-eprivacy", "Art. 5(3)"),
      registration: T("No general registration duty under GDPR; some member states require DPO contact details to be notified to the authority.", "eu-gdpr", "Art. 37(7)"),
      representative: T("Non-EU organisations caught by Article 3(2) must appoint a representative in the EU (limited exemption for occasional, low-risk processing).", "eu-gdpr", "Art. 27"),
      penalties: T("Up to €20 million or 4% of total worldwide annual turnover, whichever is higher (lower tier: €10m or 2%).", "eu-gdpr", "Art. 83")
    },
    rights: ["info", "access", "rectify", "erase", "restrict", "port", "object", "adm", "withdraw", "complain"],
    q: { breach: "72 hours", fine: "€20m or 4%", dpo: "Conditional", child: "16 (MS may set 13–16)", transfers: "Adequacy · SCCs · BCRs", dsr: "1 month", basis: "6 lawful bases" },
    sector: [
      { when: { data: ["health"] }, title: "Health data", text: "Health data is special-category data; member states may add further conditions for health, genetic and biometric data.", src: "eu-gdpr", pin: "Art. 9(4)" },
      { when: { sector: ["employer"], data: ["employee"] }, title: "Employment", text: "Member states may adopt more specific rules for employee data (e.g. Germany §26 BDSG).", src: "eu-gdpr", pin: "Art. 88" },
      { when: { sector: ["adtech", "ecommerce"] }, title: "Online platforms & advertising", text: "The Digital Services Act bans ads based on profiling with special-category data and profiling-based ads to known minors on online platforms.", src: "eu-dsa", pin: "Art. 26, 28" },
      { when: { data: ["biometric"] }, title: "AI systems", text: "If AI systems are used (e.g. recruitment, credit scoring, biometric identification), the EU AI Act adds risk-based obligations alongside GDPR.", src: "eu-aiact", pin: "Regulation (EU) 2024/1689" }
    ],
    timeline: [
      E("2016-04-27", "enacted", "GDPR adopted", "eu-gdpr"),
      E("2018-05-25", "effective", "GDPR applies across the EU", "eu-gdpr"),
      E("2023-07-10", "guidance", "EU–US Data Privacy Framework adequacy decision adopted", "eu-adequacy"),
      E("2025-09-03", "enforcement", "EU General Court dismisses the Latombe challenge to the EU–US Data Privacy Framework (T-553/23)", "eu-adequacy"),
      E("2025-10-31", "enforcement", "Appeal lodged at the Court of Justice (C-703/25 P); DPF stays in force while pending", "eu-dpf-appeal"),
      E("2025-11-26", "enacted", "GDPR Procedural Regulation adopted (Regulation (EU) 2025/2518)", "eu-procreg"),
      E("2025-11-19", "proposal", "Commission proposes 'Digital Omnibus' amendments to GDPR and cookie rules (COM(2025) 837)", "eu-omnibus-oeil", "Proposal — not in force."),
      E("2026-10-21", "proposal", "Council agrees its negotiating position on the Digital Omnibus", "eu-omnibus-oeil", "Parliament position pending; trilogues not started."),
      E("2027-04-02", "effective", "GDPR Procedural Regulation applies", "eu-procreg")
    ],
    related: [{ id: "UK", rel: "Shared origin (UK GDPR retained from EU GDPR in 2021) — now diverging; model as separate instruments." }, { id: "DE", rel: "Member state: GDPR applies directly, plus national BDSG/TDDDG rules." }],
    review: DRAFT()
  });

  /* ───────────────────────── Germany (EU member state) ───────────────────────── */
  ATLAS.J.push({
    id: "DE", name: "Germany", flag: "🇩🇪", iso: "DE", region: "Europe", legalSystem: "Civil law (EU member)", currency: "EUR", status: "in-force", parent: "EU",
    headline: "EU GDPR applies directly; the BDSG and TDDDG add German-specific rules (DPO threshold, employee data, cookies).",
    statusNote: "Member-state variation layered on the EU GDPR. Topics not listed here inherit the EU record.",
    app: { kind: "eu-member", reach: "yes",
      estab: T("Establishment in Germany → EU GDPR plus BDSG.", "de-bdsg", "§1"),
      reachText: T("Targeting people in Germany triggers EU GDPR Art. 3(2); German supervisory authorities may be competent.", "eu-gdpr", "Art. 3(2)") },
    laws: [
      L({ title: "EU General Data Protection Regulation (applies directly)", short: "EU GDPR", number: "Regulation (EU) 2016/679", enacted: "2016-04-27", effective: "2018-05-25", src: "eu-gdpr" }),
      L({ title: "Federal Data Protection Act", short: "BDSG", number: "BGBl. I 2017 S. 2097", enacted: "2017-06-30", effective: "2018-05-25", src: "de-bdsg", lang: "de" }),
      L({ title: "Telecommunications Digital Services Data Protection Act", short: "TDDDG", number: "Formerly TTDSG (renamed May 2024)", enacted: "2021-06-23", effective: "2021-12-01", src: "de-tdddg", lang: "de", note: "§25 governs cookie/device-access consent." })
    ],
    regulators: [
      { name: "Federal Commissioner for Data Protection (BfDI)", url: "https://www.bfdi.bund.de/", complaint: "https://www.bfdi.bund.de/", powers: "Federal public bodies, telecoms and postal services." },
      { name: "16 state data protection authorities (Landesdatenschutzbehörden)", url: "https://www.datenschutzkonferenz-online.de/", complaint: "https://www.datenschutzkonferenz-online.de/", powers: "Supervise private companies in their state; coordinated via the DSK." }
    ],
    topics: {
      dpo: T("A DPO is required where at least 20 people are regularly engaged in automated processing, or where processing requires a DPIA or is for commercial transfer / market research — stricter than GDPR alone. Federal and state governments agreed in Dec 2025 to propose repealing the 20-person rule; no bill had passed as of Nov 2026.", "de-bdsg", "§38"),
      children: T("Germany has not lowered the GDPR age: parental consent is required below 16 for online services relying on consent.", "eu-gdpr", "Art. 8"),
      tracking: T("Storing or accessing information on end-user devices requires consent unless strictly necessary for a service the user requested.", "de-tdddg", "§25"),
      sensitive: T("GDPR Art. 9 plus BDSG §22 national conditions for special-category data (e.g. health care, social security).", "de-bdsg", "§22")
    },
    rights: ["info", "access", "rectify", "erase", "restrict", "port", "object", "adm", "withdraw", "complain"],
    q: { breach: "72 hours", fine: "€20m or 4%", dpo: "Yes if ≥20 staff process data", child: "16", transfers: "Adequacy · SCCs · BCRs", dsr: "1 month", basis: "GDPR Art. 6 + §26 BDSG" },
    sector: [
      { when: { sector: ["employer"], data: ["employee"] }, title: "Employee data", text: "§26 BDSG governs employment data; a 2023 CJEU ruling on an equivalent state provision (C-34/21) means employers should also rely on GDPR Art. 6 directly.", src: "de-bdsg", pin: "§26" }
    ],
    timeline: [
      E("2018-05-25", "effective", "BDSG (new) applies alongside GDPR", "de-bdsg"),
      E("2021-12-01", "effective", "TTDSG cookie-consent rules in force (§25)", "de-tdddg"),
      E("2024-05-14", "amendment", "TTDSG renamed TDDDG following the Digital Services Act implementation", "de-tdddg"),
      E("2025-12-04", "proposal", "Federal–state modernisation agenda commits to a bill repealing the §38 BDSG 20-person DPO threshold", "de-bdsg", "Not enacted as of Nov 2026.")
    ],
    related: [{ id: "EU", rel: "Parent regime — GDPR applies directly." }],
    review: DRAFT()
  });

  /* ───────────────────────── United Kingdom ───────────────────────── */
  ATLAS.J.push({
    id: "UK", name: "United Kingdom", flag: "🇬🇧", iso: "GB", region: "Europe", legalSystem: "Common law", currency: "GBP", status: "in-force",
    headline: "UK GDPR + Data Protection Act 2018 + PECR, amended by the Data (Use and Access) Act 2025. Not identical to EU GDPR.",
    statusNote: "All Data (Use and Access) Act 2025 data-protection changes are now in force: most from 5 Feb 2026 (SI 2026/82), the new complaints regime from 19 June 2026. The ICO became the Information Commission on 30 Sept 2026.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to processing in the context of a UK establishment.", "uk-gdpr", "Art. 3(1)"),
      reachText: T("Applies to non-UK organisations offering goods/services to, or monitoring, people in the UK.", "uk-gdpr", "Art. 3(2)") },
    laws: [
      L({ title: "UK General Data Protection Regulation", short: "UK GDPR", number: "Retained Regulation (EU) 2016/679, as amended", enacted: "2016-04-27", effective: "2021-01-01", src: "uk-gdpr", note: "Text adopted by the EU on 27 April 2016 as Regulation (EU) 2016/679. The European Union (Withdrawal) Act 2018 kept it as UK law from the end of the Brexit transition period (11pm on 31 December 2020), so it applies as the UK GDPR from 1 January 2021. It is now a separate instrument from the EU GDPR and has been amended separately, most recently by the Data (Use and Access) Act 2025." }),
      L({ title: "Data Protection Act 2018", short: "DPA 2018", number: "2018 c. 12", enacted: "2018-05-23", effective: "2018-05-25", src: "uk-dpa" }),
      L({ title: "Privacy and Electronic Communications Regulations", short: "PECR", number: "SI 2003/2426", kind: "regulation", enacted: "2003-09-18", effective: "2003-12-11", src: "uk-pecr" }),
      L({ title: "Data (Use and Access) Act 2025", short: "DUAA", number: "2025 c. 18", status: "in-force", enacted: "2025-06-19", effective: "2026-02-05", src: "uk-duaa", note: "First provisions 20 Aug 2025; main data-protection changes 5 Feb 2026 (SI 2026/82); complaints regime 19 June 2026." })
    ],
    regulators: [
      { name: "Information Commission (ICO)", url: "https://ico.org.uk/", complaint: "https://ico.org.uk/make-a-complaint/", powers: "Investigations, enforcement notices, fines under UK GDPR and PECR. Replaced the Information Commissioner on 30 Sept 2026; still uses the 'ICO' name." }
    ],
    topics: {
      scope: T("UK GDPR applies to UK-established controllers/processors and to non-UK organisations offering goods/services to, or monitoring, people in the UK.", "uk-gdpr", "Art. 3"),
      lawfulBasis: T("Same six lawful bases as EU GDPR. DUAA adds 'recognised legitimate interests' (e.g. crime prevention, safeguarding, emergencies) that need no balancing test.", "uk-duaa", "Part 5"),
      notice: T("Transparency information at collection (UK GDPR Art. 13–14). DUAA relaxes notice for further processing for research where it would involve disproportionate effort.", "uk-gdpr", "Art. 13–14"),
      rightsNote: T("One month, extendable. DUAA confirms controllers need only make 'reasonable and proportionate' searches and may pause the clock while awaiting clarification. Since 19 June 2026 controllers must run their own data protection complaints process before people go to the ICO.", "uk-duaa", "Part 5"),
      breach: T("Notify the ICO within 72 hours of becoming aware unless unlikely to result in risk; tell individuals without undue delay if high risk. Telecom providers: 24 hours under PECR.", "uk-gdpr", "Art. 33–34"),
      security: T("Appropriate technical and organisational measures.", "uk-gdpr", "Art. 32"),
      vendors: T("Written processor contracts with Article 28 terms.", "uk-gdpr", "Art. 28"),
      dpia: T("DPIA required for likely high-risk processing; ICO publishes a list of processing types that always need one.", "uk-gdpr", "Art. 35"),
      dpo: T("DPO required for public authorities and large-scale monitoring or special-category processing.", "uk-gdpr", "Art. 37"),
      transfers: T("Restricted transfers need UK adequacy regulations ('data bridges', e.g. EEA, UK–US Data Bridge for DPF-certified companies), the IDTA or UK Addendum to EU SCCs, or exceptions. DUAA introduces a 'not materially lower' data protection test.", "uk-gdpr", "Ch. V"),
      retention: T("Storage limitation principle.", "uk-gdpr", "Art. 5(1)(e)"),
      children: T("Age of digital consent is 13. Online services likely to be accessed by children must follow the ICO Age Appropriate Design Code.", "uk-dpa", "s. 9"),
      sensitive: T("Special-category data needs an Article 9 condition plus, often, a DPA 2018 Schedule 1 condition and an appropriate policy document.", "uk-dpa", "Sch. 1"),
      tracking: T("Cookie consent under PECR reg. 6; DUAA adds exemptions for low-risk purposes such as analytics and service improvement (with an opt-out).", "uk-pecr", "reg. 6"),
      registration: T("Most controllers must pay the ICO data protection fee.", "uk-ico", "Data protection fee"),
      representative: T("Non-UK organisations caught by Article 3(2) must appoint a UK representative.", "uk-gdpr", "Art. 27"),
      penalties: T("Up to £17.5 million or 4% of worldwide annual turnover. Since 5 Feb 2026 the same maximum applies to PECR (cookies, e-marketing).", "uk-gdpr", "Art. 83")
    },
    rights: ["info", "access", "rectify", "erase", "restrict", "port", "object", "adm", "withdraw", "complain"],
    q: { breach: "72 hours", fine: "£17.5m or 4%", dpo: "Conditional", child: "13", transfers: "Data bridges · IDTA/Addendum", dsr: "1 month", basis: "6 bases + recognised LI" },
    sector: [
      { when: { data: ["children"], sector: ["edtech"] }, title: "Children's code", text: "The Age Appropriate Design Code (15 standards) applies to online services likely to be accessed by under-18s.", src: "uk-ico", pin: "Children's code" },
      { when: { sector: ["ecommerce", "adtech"] }, title: "E-marketing", text: "PECR governs marketing emails/SMS (consent or soft opt-in for existing customers) and cookies.", src: "uk-pecr", pin: "reg. 22" }
    ],
    timeline: [
      E("2018-05-25", "effective", "Data Protection Act 2018 in force", "uk-dpa"),
      E("2021-01-01", "effective", "UK GDPR becomes domestic law after Brexit transition", "uk-gdpr"),
      E("2021-06-28", "guidance", "EU adopts adequacy decisions for the UK", "eu-adequacy"),
      E("2023-10-12", "guidance", "UK–US Data Bridge in force", "uk-ico"),
      E("2025-06-19", "enacted", "Data (Use and Access) Act 2025 receives Royal Assent", "uk-duaa"),
      E("2025-08-20", "effective", "First DUAA provisions commenced (SI 2025/904)", "uk-duaa-plan"),
      E("2025-12-19", "guidance", "EU renews UK adequacy decisions until 27 Dec 2031", "eu-uk-adequacy-2025"),
      E("2026-02-05", "effective", "Main DUAA data-protection changes commenced (SI 2026/82): recognised legitimate interests, ADM, transfers test, cookie exemptions, PECR fines", "uk-duaa-plan"),
      E("2026-06-19", "effective", "New data protection complaints regime in force (DPA 2018 ss164A–164B)", "uk-ico"),
      E("2026-09-30", "effective", "Information Commission replaces the Information Commissioner", "uk-ico")
    ],
    related: [{ id: "EU", rel: "Shared origin with EU GDPR, separate instrument with its own amendments (DUAA 2025)." }],
    review: DRAFT("2027-01-04")
  });

  /* ───────────────────────── India ───────────────────────── */
  ATLAS.J.push({
    id: "IN", name: "India", flag: "🇮🇳", iso: "IN", region: "Asia-Pacific", legalSystem: "Common law", currency: "INR", status: "phasing-in",
    headline: "Digital Personal Data Protection Act 2023 + DPDP Rules 2025. Consent-centric, no 'sensitive data' tier, strong children's protections.",
    statusNote: "DPDP Rules, 2025 (G.S.R. 846(E)) were notified on 13 Nov 2025. Board provisions applied immediately; Consent Manager registration from 13 Nov 2026; notice, consent, security, breach, rights and children's duties — and penalties — from 13 May 2027. A Jan 2026 proposal to shorten the 18-month window was not adopted. The Board's portal, dpbi.gov.in, opened on 14 Nov 2026; official sources show no Board members appointed as of 10 Dec 2026.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to processing of digital personal data within India (including data collected offline and later digitised).", "in-dpdp", "s. 3(a)"),
      reachText: T("Applies to processing outside India if connected to offering goods or services to Data Principals in India.", "in-dpdp", "s. 3(b)") },
    laws: [
      L({ title: "Digital Personal Data Protection Act, 2023", short: "DPDP Act", number: "Act No. 22 of 2023", status: "phasing-in", enacted: "2023-08-11", effective: "2025-11-13", src: "in-dpdp", note: "Provisions commence in phases via notification." }),
      L({ title: "Digital Personal Data Protection Rules, 2025", short: "DPDP Rules", number: "G.S.R. 846(E), 13 Nov 2025", kind: "regulation", status: "phasing-in", enacted: "2025-11-13", effective: "2025-11-13", src: "in-gazette", note: "Board rules immediate; Consent Managers +12 months; substantive duties +18 months." }),
      L({ title: "IT Act s.43A & SPDI Rules, 2011", short: "SPDI Rules", number: "G.S.R. 313(E)", kind: "regulation", status: "being-replaced", enacted: "2011-04-11", effective: "2011-04-11", src: "in-indiacode", note: "Section 43A is omitted by DPDP Act s.44 on commencement — transitional." })
    ],
    regulators: [
      { name: "Data Protection Board of India", url: "https://dpbi.gov.in/", complaint: null, powers: "Inquiries into breaches and complaints, directions, monetary penalties. Operates as a digital office. Established in law from 13 Nov 2025 (Chairperson + 4 Members); no appointments found in official sources as of 10 Dec 2026. Its portal, dpbi.gov.in, opened on 14 Nov 2026 for Consent Manager registration; its inquiry and penalty processes start on 13 May 2027." },
      { name: "Ministry of Electronics & IT (MeitY)", url: "https://www.meity.gov.in/", complaint: null, powers: "Rule-making; notifies Significant Data Fiduciaries and transfer restrictions." }
    ],
    topics: {
      scope: T("Covers digital personal data processed in India, and processing abroad connected to offering goods/services in India. Excludes personal/domestic use and data made publicly available by the individual or under law.", "in-dpdp", "s. 3"),
      lawfulBasis: T("Consent (free, specific, informed, unconditional, unambiguous, by clear affirmative action) or a listed 'legitimate use' (e.g. data voluntarily provided for a purpose, employment, legal duty, emergencies). No general legitimate-interests basis.", "in-dpdp", "s. 4, 6, 7"),
      notice: T("Every consent request needs a standalone, plain-language, itemised notice: the data, the purpose, how to withdraw consent and exercise rights, and how to complain to the Board.", "in-dpdp", "s. 5; Rule 3"),
      rightsNote: T("Rights: access to a summary, correction/completion/updating/erasure, grievance redressal, nomination. The Rules set an outer time limit (90 days) for responding to grievances.", "in-dpdp", "s. 11–14; Rules"),
      breach: T("Every personal data breach must be reported — no risk threshold. Inform affected Data Principals and the Board without delay, then give the Board a detailed report within 72 hours.", "in-dpdp", "s. 8(6); Rule 7"),
      security: T("Reasonable security safeguards incl. encryption/masking, access controls, logs retained for at least one year, and backups for continuity.", "in-dpdp", "s. 8(5); Rule 6"),
      vendors: T("Engage Data Processors only under a valid contract; the Data Fiduciary remains responsible.", "in-dpdp", "s. 8(2)"),
      dpia: T("Significant Data Fiduciaries must conduct periodic (annual) DPIAs and audits and check that algorithmic software does not pose risks to rights.", "in-dpdp", "s. 10; Rule 13"),
      dpo: T("Significant Data Fiduciaries must appoint an India-based DPO and an independent data auditor. All fiduciaries must publish contact details of a person who answers data questions.", "in-dpdp", "s. 8(9), 10"),
      transfers: T("Transfers abroad are allowed except to countries restricted by Central Government notification ('negative list'). Sector laws (e.g. RBI payment-data storage) can be stricter.", "in-dpdp", "s. 16; Rule 15"),
      retention: T("Erase data when consent is withdrawn or the purpose is no longer served. Large e-commerce, social media and online gaming platforms must erase after 3 years' inactivity, with 48 hours' prior notice.", "in-dpdp", "s. 8(7); Rule 8"),
      children: T("Verifiable parental consent for anyone under 18. No tracking, behavioural monitoring or targeted advertising directed at children (limited exemptions in the Rules).", "in-dpdp", "s. 9; Rule 10"),
      sensitive: T("No separate 'sensitive data' category in the Act; heavier duties attach to children's data and Significant Data Fiduciaries instead.", "in-dpdp", "s. 9–10"),
      tracking: T("No separate cookie law — tracking and ad personalisation need consent unless a legitimate use applies; never for children.", "in-dpdp", "s. 6, 9"),
      registration: T("Consent Managers must register with the Board. No general registration for Data Fiduciaries.", "in-dpdp", "s. 6(9); Rule 4"),
      representative: null,
      penalties: T("Up to ₹250 crore per instance for failing to take security safeguards; up to ₹200 crore for breach-notification or children's-data failures; up to ₹150 crore for SDF failures.", "in-dpdp", "s. 33; Schedule")
    },
    rights: ["access", "rectify", "erase", "withdraw", "grievance", "nominate", "complain"],
    q: { breach: "Without delay · 72h report", fine: "₹250 crore", dpo: "SDFs only (India-based)", child: "18", transfers: "Allowed unless blacklisted", dsr: "≤90 days (grievance)", basis: "Consent + legitimate uses" },
    sector: [
      { when: { sector: ["finance"], data: ["financial"] }, title: "Payment data localisation", text: "RBI requires all payment-system data to be stored only in India (processing abroad allowed with data returned within a set window).", src: "in-rbi", pin: "Storage of Payment System Data (2018)" },
      { when: { data: ["children"], sector: ["edtech"] }, title: "Children's data", text: "Verifiable parental consent mechanisms (e.g. via DigiLocker or existing reliable identity) and a ban on targeted advertising to children.", src: "in-dpdp", pin: "s. 9; Rule 10" }
    ],
    timeline: [
      E("2023-08-11", "enacted", "DPDP Act receives Presidential assent", "in-dpdp"),
      E("2025-01-03", "proposal", "Draft DPDP Rules published for consultation", "in-dpdp"),
      E("2025-11-13", "rules", "DPDP Rules, 2025 notified (G.S.R. 846(E)); Data Protection Board provisions in force", "in-gazette"),
      E("2026-01-15", "proposal", "MeitY consults on shortening the 18-month phase to 12 months", "in-dpdp", "Not adopted — original dates stand."),
      E("2026-10-06", "amendment", "Digital Personal Data Protection (Removal of Difficulties) Order, 2026 (S.O. 5458(E)) in force", "in-dpdp-rdo-2026", "Wording fixes only: consent for a person with disability comes from their lawful guardian (s. 9(1)), and a Significant Data Fiduciary's periodic audit is a 'data audit' (s. 10(2)(c)(ii))."),
      E("2026-11-13", "effective", "Consent Manager registration (Rule 4) takes effect", "in-gazette"),
      E("2027-05-13", "effective", "Main obligations and penalties take effect: Rules 3, 5–16, 22–23 (notice, consent, security, breach, rights, children)", "in-gazette")
    ],
    related: [],
    review: DRAFT("2027-01-04")
  });

  /* ───────────────────────── United States — federal ───────────────────────── */
  ATLAS.J.push({
    id: "US", name: "United States (federal)", flag: "🇺🇸", iso: "US", region: "Americas", legalSystem: "Common law (federal)", currency: "USD", status: "sectoral",
    headline: "No comprehensive federal privacy law. Sector statutes (HIPAA, GLBA, COPPA), FTC Act §5 and a 2025 DOJ rule on sensitive-data transfers to countries of concern.",
    statusNote: "No comprehensive federal privacy law. The SECURE Data Act (H.R. 8413, introduced Apr 2026) and other bills remain in committee. Comprehensive rules come from states — see California, Colorado, Virginia, Connecticut and Texas.",
    app: { kind: "us-federal", reach: "yes",
      estab: T("FTC Act §5 reaches unfair or deceptive practices in or affecting US commerce.", "us-ftc", "15 U.S.C. §45"),
      reachText: T("Sector laws apply by entity type and data (e.g. COPPA to online services directed at US children).", "us-coppa", "16 CFR 312") },
    laws: [
      L({ title: "Federal Trade Commission Act §5 (unfair or deceptive practices)", short: "FTC Act", number: "15 U.S.C. §45", enacted: "1914-09-26", effective: "1914-09-26", src: "us-ftc" }),
      L({ title: "Children's Online Privacy Protection Rule", short: "COPPA", number: "16 CFR Part 312 (under 15 U.S.C. §§6501–6506)", kind: "regulation", enacted: "1999-11-03", effective: "2000-04-21", src: "us-coppa", note: "The FTC rule that puts the Children's Online Privacy Protection Act (enacted 21 October 1998) into effect. First issued 3 November 1999 and in force from 21 April 2000. The amended Rule took effect on 23 June 2025, with compliance required by 22 April 2026." }),
      L({ title: "HIPAA Privacy, Security & Breach Notification Rules", short: "HIPAA", number: "45 CFR Parts 160, 164", kind: "regulation", enacted: "2000-12-28", effective: "2003-04-14", src: "us-hipaa", note: "Rules issued by HHS under the HIPAA statute (Public Law 104-191, signed 21 August 1996): the Privacy Rule (final rule published 28 December 2000; compliance from 14 April 2003), the Security Rule (published 20 February 2003; compliance from 20 April 2005) and the Breach Notification Rule (2009, under the HITECH Act), all updated by the 2013 Omnibus Rule. A further Privacy Rule amendment was published on 19 November 2026 (91 FR 74848): covered entities must act on access requests within 15 calendar days instead of 30 (one extension of up to 30 days), post estimated fee schedules for copies, and clarifies when health information may be shared for care coordination and case management. It takes effect on 19 January 2027, with compliance required by 19 July 2027." }),
      L({ title: "Gramm-Leach-Bliley Act & Safeguards Rule", short: "GLBA", number: "15 U.S.C. §6801; 16 CFR Part 314", enacted: "1999-11-12", effective: "2001-07-01", src: "us-glba" }),
      L({ title: "DOJ Data Security Program (bulk sensitive data & countries of concern)", short: "DOJ DSP", number: "28 CFR Part 202", kind: "regulation", enacted: "2025-01-08", effective: "2025-04-08", src: "us-doj-dsp" })
    ],
    regulators: [
      { name: "Federal Trade Commission (FTC)", url: "https://www.ftc.gov/", complaint: "https://reportfraud.ftc.gov/", powers: "Enforces FTC Act §5, COPPA, GLBA Safeguards Rule, Health Breach Notification Rule." },
      { name: "HHS Office for Civil Rights", url: "https://www.hhs.gov/ocr/", complaint: "https://www.hhs.gov/hipaa/filing-a-complaint/index.html", powers: "Enforces HIPAA." },
      { name: "DOJ National Security Division", url: "https://www.justice.gov/nsd/data-security", complaint: null, powers: "Administers the Data Security Program (28 CFR 202)." }
    ],
    topics: {
      scope: T("No comprehensive federal law. Obligations depend on sector and entity type; the FTC polices unfair or deceptive data practices across most of the economy.", "us-ftc", "FTC Act §5"),
      lawfulBasis: T("No lawful-basis concept; notice-and-choice model with sector-specific consent rules (HIPAA authorisations, COPPA parental consent).", "us-ftc", "FTC Act §5"),
      notice: T("Privacy statements must be truthful and honoured (FTC Act §5). GLBA privacy notices and HIPAA Notices of Privacy Practices apply in those sectors.", "us-ftc", "FTC Act §5"),
      rightsNote: T("Sector-specific: e.g. HIPAA access within 30 days (15 calendar days from 19 July 2027 under the 2026 Privacy Rule amendments); COPPA parental review and deletion.", "us-hipaa", "45 CFR 164.524"),
      breach: T("No single federal rule. HIPAA: individuals within 60 days. GLBA Safeguards Rule: notify the FTC within 30 days for events affecting 500+ consumers. All 50 states have breach-notification laws.", "us-glba", "16 CFR 314.4(j)"),
      security: T("GLBA Safeguards Rule written security program; HIPAA Security Rule; FTC orders require 'reasonable' security.", "us-glba", "16 CFR Part 314"),
      vendors: T("HIPAA business associate agreements; GLBA service-provider oversight.", "us-hipaa", "45 CFR 164.504(e)"),
      dpia: null, dpo: T("No general DPO duty; HIPAA requires a designated privacy official and security official.", "us-hipaa", "45 CFR 164.530"),
      transfers: T("No general transfer restriction, but the DOJ Data Security Program prohibits or restricts certain bulk US sensitive personal data and government-related data transactions with countries of concern (China, Russia, Iran, North Korea, Cuba, Venezuela).", "us-doj-dsp", "28 CFR Part 202"),
      retention: T("COPPA requires a written data-retention policy for children's data; otherwise sector rules.", "us-coppa", "16 CFR 312.10"),
      children: T("COPPA: verifiable parental consent before collecting personal information from children under 13 on child-directed services or with actual knowledge. 2025 amendments add separate consent for third-party disclosure for advertising.", "us-coppa", "16 CFR 312.5"),
      sensitive: T("Handled by sector (health, financial, children). FTC enforcement targets sale of precise location and health data.", "us-ftc", "FTC Act §5"),
      tracking: T("No federal cookie rule; FTC treats undisclosed tracking (e.g. pixels sharing health data) as unfair or deceptive. CAN-SPAM governs marketing email.", "us-ftc", "FTC Act §5"),
      registration: null, representative: null,
      penalties: T("FTC civil penalties per violation for rule violations (inflation-adjusted, over US$50,000 per violation); HIPAA tiered penalties.", "us-ftc", "FTC Act §5(m)")
    },
    rights: ["access", "rectify"],
    q: { breach: "Sector & state rules", fine: "Per-violation civil penalties", dpo: "No (HIPAA officials)", child: "13 (COPPA)", transfers: "DOJ rule: countries of concern", dsr: "Sector-specific", basis: "Notice & choice" },
    sector: [
      { when: { sector: ["healthcare"], data: ["health"] }, title: "HIPAA", text: "Covered entities (providers, plans, clearinghouses) and their business associates must comply with HIPAA Privacy, Security and Breach Notification Rules. Non-HIPAA health apps fall under the FTC Health Breach Notification Rule.", src: "us-hipaa", pin: "45 CFR 164" },
      { when: { sector: ["finance"], data: ["financial"] }, title: "GLBA", text: "Financial institutions must give privacy notices, offer opt-outs for certain sharing and maintain a written information security program.", src: "us-glba", pin: "16 CFR 313–314" },
      { when: { data: ["children"], sector: ["edtech"] }, title: "COPPA", text: "Verifiable parental consent for under-13s; separate consent for disclosing children's data to third parties for advertising.", src: "us-coppa", pin: "16 CFR 312" }
    ],
    timeline: [
      E("2024-06-23", "effective", "Protecting Americans' Data from Foreign Adversaries Act (PADFA) takes effect", "us-ftc"),
      E("2025-04-08", "effective", "DOJ Data Security Program (28 CFR 202) takes effect", "us-doj-dsp"),
      E("2025-06-23", "amendment", "Amended COPPA Rule takes effect", "us-coppa"),
      E("2025-10-06", "effective", "DOJ DSP due-diligence, audit and reporting provisions apply", "us-doj-dsp"),
      E("2026-04-22", "effective", "Compliance deadline for amended COPPA Rule", "us-coppa"),
      E("2026-11-19", "amendment", "HHS final rule amends the HIPAA Privacy Rule: access requests within 15 calendar days, fee schedules, care coordination", "us-hipaa-2026", "91 FR 74848."),
      E("2027-01-19", "effective", "2026 HIPAA Privacy Rule amendments take effect", "us-hipaa-2026"),
      E("2027-07-19", "effective", "Compliance date for the 2026 HIPAA Privacy Rule amendments (15-day access deadline)", "us-hipaa-2026"),
      E("2026-04-22", "proposal", "SECURE Data Act (H.R. 8413) introduced — federal comprehensive privacy bill", "us-secure-data", "In committee; not enacted.")
    ],
    related: [{ id: "US-CA", rel: "State comprehensive law" }, { id: "US-CO", rel: "State comprehensive law" }, { id: "US-VA", rel: "State comprehensive law" }, { id: "US-CT", rel: "State comprehensive law" }, { id: "US-TX", rel: "State comprehensive law" }],
    review: DRAFT()
  });

  /* ───────────────────────── California ───────────────────────── */
  ATLAS.J.push({
    id: "US-CA", name: "California", flag: "🇺🇸", iso: "US-CA", region: "Americas", legalSystem: "US state", currency: "USD", status: "in-force", parent: "US",
    headline: "CCPA as amended by CPRA — the broadest US state law: covers employees and B2B data, has a dedicated agency (CPPA) and new ADMT/risk-assessment rules.",
    statusNote: "CPPA regulations on automated decision-making, risk assessments and cybersecurity audits took effect 1 Jan 2026 with phased compliance dates.",
    app: { kind: "us-state", reach: "threshold", threshold: "ca",
      estab: T("Applies to for-profit businesses doing business in California that meet a revenue or volume threshold.", "us-ca-ccpa", "§1798.140(d)"),
      reachText: T("Thresholds: >US$25m revenue (CPI-adjusted to US$26.625m from 2025), or buy/sell/share data of 100,000+ consumers or households, or 50%+ of revenue from selling/sharing personal information.", "us-ca-ccpa", "§1798.140(d)(1)") },
    laws: [
      L({ title: "California Consumer Privacy Act, as amended by the California Privacy Rights Act", short: "CCPA/CPRA", number: "Cal. Civ. Code §1798.100 et seq.", enacted: "2018-06-28", effective: "2020-01-01", src: "us-ca-ccpa", note: "CPRA amendments operative 1 Jan 2023." }),
      L({ title: "CCPA Regulations — ADMT, risk assessments, cybersecurity audits", short: "CPPA Regs 2025", number: "Cal. Code Regs. tit. 11, §7000 et seq.", kind: "regulation", status: "phasing-in", enacted: "2025-09-22", effective: "2026-01-01", src: "us-ca-cppa", note: "Risk assessments from 1 Jan 2026 (attestations due 1 Apr 2028); ADMT from 1 Jan 2027; cybersecurity audit certifications due 1 Apr 2028/2029/2030 by revenue band." }),
      L({ title: "Delete Act (data broker deletion platform 'DROP')", short: "Delete Act", number: "SB 362 (2023)", status: "in-force", enacted: "2023-10-10", effective: "2024-01-01", src: "us-ca-cppa", note: "Requires data brokers to register with the California Privacy Protection Agency. Since 1 January 2026 consumers can ask every registered data broker to delete their personal information with one request through the Agency's Delete Request and Opt-out Platform (DROP). From 1 August 2026 brokers must process DROP requests at least every 45 days (every 30 days from 2027)." })
    ],
    regulators: [
      { name: "California Privacy Protection Agency (CPPA)", url: "https://cppa.ca.gov/", complaint: "https://cppa.ca.gov/webapplications/complaint", powers: "Rule-making, audits, administrative enforcement and fines." },
      { name: "California Attorney General", url: "https://oag.ca.gov/privacy/ccpa", complaint: "https://oag.ca.gov/contact/consumer-complaint-against-business-or-company", powers: "Civil enforcement." }
    ],
    topics: {
      scope: T("For-profit businesses doing business in California meeting a threshold. Unlike other states, covers employee, applicant and B2B contact data.", "us-ca-ccpa", "§1798.140(d), (i)"),
      lawfulBasis: T("Notice plus opt-out model; opt-in consent to sell/share data of consumers under 16. Processing must be reasonably necessary and proportionate to disclosed purposes.", "us-ca-ccpa", "§1798.100(c), .120"),
      notice: T("Notice at collection and an annually updated privacy policy; 'Do Not Sell or Share' and 'Limit the Use of My Sensitive Personal Information' links (or an alternative opt-out link) where applicable.", "us-ca-ccpa", "§1798.100, .130, .135"),
      rightsNote: T("Respond within 45 days, extendable once by 45 days. Must honour opt-out preference signals such as Global Privacy Control.", "us-ca-cppa", "§7025, §7021"),
      breach: T("Since 1 Jan 2026 (SB 446), notify affected residents within 30 calendar days of discovering the breach (delay allowed for law-enforcement needs or to determine scope). If more than 500 residents are notified, send a sample notice to the AG within 15 days. Consumers may sue for breaches caused by unreasonable security (US$107–799 per consumer per incident, CPI-adjusted).", "us-ca-sb446", "§1798.82; §1798.150"),
      security: T("Reasonable security procedures appropriate to the information; annual cybersecurity audits for high-risk businesses phased in from 2028.", "us-ca-ccpa", "§1798.81.5, .100(e)"),
      vendors: T("Contracts with service providers, contractors and third parties must contain statutory terms.", "us-ca-ccpa", "§1798.100(d)"),
      dpia: T("Risk assessments for processing presenting significant risk (selling/sharing, sensitive data, ADMT for significant decisions) under the 2025 regulations; attestations to the CPPA due from 2028.", "us-ca-cppa", "§7150 et seq."),
      dpo: null,
      transfers: T("No cross-border restriction in the CCPA (federal DOJ rule may apply).", "us-ca-ccpa", ""),
      retention: T("Disclose how long each category is kept; no longer than reasonably necessary.", "us-ca-ccpa", "§1798.100(a)(3)"),
      children: T("Opt-in consent required to sell or share personal information of consumers under 16 (parental consent under 13).", "us-ca-ccpa", "§1798.120(c)"),
      sensitive: T("Consumers can limit use of sensitive personal information (SSN, precise geolocation, health, biometrics, union membership, contents of communications, etc.) to necessary purposes.", "us-ca-ccpa", "§1798.121"),
      tracking: T("Cross-context behavioural advertising is 'sharing' — offer an opt-out and honour Global Privacy Control signals.", "us-ca-ccpa", "§1798.120, .135"),
      registration: T("Data brokers must register with the CPPA; from August 2026 they must process deletion requests submitted through the DROP platform.", "us-ca-cppa", "Delete Act"),
      representative: null,
      penalties: T("Administrative fines of US$2,663 per violation or US$7,988 per intentional violation or violation involving consumers under 16 (CPI-adjusted from 1 Jan 2025; next adjustment Jan 2027).", "us-ca-cpi", "§1798.155, .199.90")
    },
    rights: ["info", "access", "rectify", "erase", "port", "optout_sale", "limit_sensitive", "adm", "appeal"],
    q: { breach: "30 days", fine: "US$7,988 / intentional violation", dpo: "No", child: "16 (opt-in to sell)", transfers: "No restriction", dsr: "45 days", basis: "Notice + opt-out" },
    sector: [
      { when: { sector: ["employer"], data: ["employee"] }, title: "Workforce data", text: "Employee, applicant and contractor data is fully covered since 2023 — notices and rights apply to staff.", src: "us-ca-ccpa", pin: "§1798.145(m) sunset" }
    ],
    timeline: [
      E("2020-01-01", "effective", "CCPA takes effect", "us-ca-ccpa"),
      E("2023-01-01", "amendment", "CPRA amendments operative; employee/B2B exemptions expire", "us-ca-ccpa"),
      E("2025-09-22", "rules", "ADMT, risk-assessment and cybersecurity-audit regulations approved by OAL", "us-ca-cppa"),
      E("2025-10-03", "amendment", "SB 446 signed: 30-day breach-notice deadline from 2026", "us-ca-sb446"),
      E("2026-01-01", "effective", "New CPPA regulations take effect; DROP opens to consumers", "us-ca-cppa"),
      E("2026-08-01", "effective", "Data brokers must start processing DROP deletion requests", "us-ca-cppa"),
      E("2027-01-01", "effective", "ADMT compliance obligations begin; data brokers must check DROP at least every 30 days (AB 883)", "us-ca-cppa"),
      E("2028-04-01", "effective", "First risk-assessment attestations and cybersecurity audit certifications (revenue over US$100m) due", "us-ca-cppa")
    ],
    related: [{ id: "US", rel: "Federal layer (COPPA, HIPAA, GLBA, DOJ rule)." }],
    review: DRAFT("2027-01-04")
  });

  /* ───────────────────────── Colorado ───────────────────────── */
  ATLAS.J.push({
    id: "US-CO", name: "Colorado", flag: "🇺🇸", iso: "US-CO", region: "Americas", legalSystem: "US state", currency: "USD", status: "in-force", parent: "US",
    headline: "Colorado Privacy Act with detailed AG rules, universal opt-out signals, and added biometric and minors' protections.",
    statusNote: "",
    app: { kind: "us-state", reach: "threshold", threshold: "co",
      estab: T("Controllers conducting business in Colorado or targeting Colorado residents.", "us-co-cpa", "C.R.S. 6-1-1304"),
      reachText: T("Thresholds: data of 100,000+ consumers per year, or 25,000+ consumers and revenue/discounts from selling personal data. Employee and B2B data excluded.", "us-co-cpa", "C.R.S. 6-1-1304(1)") },
    laws: [
      L({ title: "Colorado Privacy Act", short: "CPA", number: "C.R.S. 6-1-1301 et seq. (SB 21-190)", enacted: "2021-07-07", effective: "2023-07-01", src: "us-co-cpa" }),
      L({ title: "Colorado Privacy Act Rules", short: "CPA Rules", number: "4 CCR 904-3", kind: "regulation", enacted: "2023-02-23", effective: "2023-07-01", src: "us-co-cpa", note: "The Colorado Attorney General's rules for applying the Colorado Privacy Act: how to handle consumer rights requests, which universal opt-out signals to honour, what privacy notices must say, how to get valid consent, and how to carry out data protection assessments and profiling opt-outs. Amended versions took effect on 30 January 2025 and 1 December 2025." })
    ],
    regulators: [{ name: "Colorado Attorney General", url: "https://coag.gov/resources/colorado-privacy-act/", complaint: "https://coag.gov/file-complaint/", powers: "Enforcement (with district attorneys); rule-making." }],
    topics: {
      scope: T("Controllers meeting the 100k / 25k-plus-sale thresholds; excludes employee and B2B data.", "us-co-cpa", "6-1-1304"),
      lawfulBasis: T("Notice + opt-out of targeted advertising, sale and certain profiling; opt-in consent for sensitive data.", "us-co-cpa", "6-1-1306, -1308(7)"),
      notice: T("Reasonably accessible, clear privacy notice with content required by statute and rules.", "us-co-cpa", "6-1-1308(1)"),
      rightsNote: T("Respond within 45 days, extendable by 45. Must honour recognised universal opt-out mechanisms (e.g. Global Privacy Control) since July 2024. Appeals required.", "us-co-cpa", "6-1-1306"),
      breach: T("Separate breach law: notify Colorado residents within 30 days of determining a breach; notify the AG if 500+ residents.", "us-co-cpa", "C.R.S. 6-1-716"),
      security: T("Reasonable measures to secure personal data.", "us-co-cpa", "6-1-1308(5)"),
      vendors: T("Processor contracts with statutory terms.", "us-co-cpa", "6-1-1305"),
      dpia: T("Data protection assessments for targeted ads, sale, sensitive data and risky profiling; available to the AG on request.", "us-co-cpa", "6-1-1309"),
      dpo: null, transfers: T("No cross-border restriction.", "us-co-cpa", ""),
      retention: T("Data minimisation and purpose specification duties; retention schedules expected under the rules.", "us-co-cpa", "6-1-1308(2)–(3)"),
      children: T("Known child (under 13) data is sensitive — parental consent. 2025 minors' amendment adds duties for users under 18 (heightened-risk assessments, consent for targeted ads/sale).", "us-co-cpa", "SB 24-041"),
      sensitive: T("Opt-in consent for sensitive data (incl. health, biometric/genetic, sex life, citizenship, child data).", "us-co-cpa", "6-1-1308(7)"),
      tracking: T("Opt-out of targeted advertising; honour universal opt-out mechanisms.", "us-co-cpa", "6-1-1306(1)(a)"),
      registration: null, representative: null,
      penalties: T("Civil penalties up to US$20,000 per violation under the Colorado Consumer Protection Act.", "us-co-cpa", "C.R.S. 6-1-112")
    },
    rights: ["access", "rectify", "erase", "port", "optout_sale", "optout_ads", "optout_profiling", "appeal"],
    q: { breach: "30 days", fine: "US$20,000 / violation", dpo: "No", child: "13 (+ <18 duties)", transfers: "No restriction", dsr: "45 days", basis: "Notice + opt-out" },
    sector: [
      { when: { data: ["biometric"] }, title: "Biometric data", text: "2024 amendment (HB 24-1130) adds biometric policies, retention limits and incident response — applies to employers too, regardless of thresholds.", src: "us-co-cpa", pin: "HB 24-1130" }
    ],
    timeline: [
      E("2023-07-01", "effective", "Colorado Privacy Act takes effect", "us-co-cpa"),
      E("2024-07-01", "effective", "Universal opt-out mechanisms must be honoured", "us-co-cpa"),
      E("2025-07-01", "amendment", "Biometric data amendment takes effect", "us-co-cpa"),
      E("2025-10-01", "amendment", "Minors' online data protections take effect", "us-co-cpa")
    ],
    related: [{ id: "US", rel: "Federal layer" }],
    review: DRAFT()
  });

  /* ───────────────────────── Virginia ───────────────────────── */
  ATLAS.J.push({
    id: "US-VA", name: "Virginia", flag: "🇺🇸", iso: "US-VA", region: "Americas", legalSystem: "US state", currency: "USD", status: "in-force", parent: "US",
    headline: "Consumer Data Protection Act — the template for many later state laws; AG-only enforcement with a cure period.",
    statusNote: "The 2025 minors' social media amendment (SB 854, 1 hour/day for under-16s) has been blocked by a federal preliminary injunction since 27 Feb 2026; the appeal is pending in the 4th Circuit.",
    app: { kind: "us-state", reach: "threshold", threshold: "va",
      estab: T("Persons conducting business in Virginia or targeting Virginia residents.", "us-va-cdpa", "§59.1-576"),
      reachText: T("Thresholds: 100,000+ consumers per year, or 25,000+ consumers and over 50% of gross revenue from selling personal data.", "us-va-cdpa", "§59.1-576(A)") },
    laws: [L({ title: "Consumer Data Protection Act", short: "VCDPA", number: "Va. Code §59.1-575 to -585", enacted: "2021-03-02", effective: "2023-01-01", src: "us-va-cdpa" })],
    regulators: [{ name: "Virginia Attorney General", url: "https://www.oag.state.va.us/", complaint: "https://www.oag.state.va.us/consumer-protection/", powers: "Exclusive enforcement." }],
    topics: {
      scope: T("Thresholds above; excludes employee and B2B data and many regulated entities (GLBA, HIPAA).", "us-va-cdpa", "§59.1-576"),
      lawfulBasis: T("Notice + opt-out for targeted ads, sale, profiling; opt-in consent for sensitive data.", "us-va-cdpa", "§59.1-578"),
      notice: T("Privacy notice with categories, purposes, rights, sharing and opt-out method.", "us-va-cdpa", "§59.1-578(C)"),
      rightsNote: T("Respond within 45 days, extendable by 45; appeals process required.", "us-va-cdpa", "§59.1-577"),
      breach: T("Separate breach law: notify without unreasonable delay; notify the AG.", "us-va-cdpa", "Va. Code §18.2-186.6"),
      security: T("Reasonable administrative, technical and physical data security practices.", "us-va-cdpa", "§59.1-578(A)(3)"),
      vendors: T("Processor contracts with required terms.", "us-va-cdpa", "§59.1-579"),
      dpia: T("Data protection assessments for targeted ads, sale, profiling, sensitive data and high-risk processing.", "us-va-cdpa", "§59.1-580"),
      dpo: null, transfers: T("No cross-border restriction.", "us-va-cdpa", ""),
      retention: null,
      children: T("Known child (under 13) data is sensitive — process in line with COPPA consent.", "us-va-cdpa", "§59.1-578(A)(5)"),
      sensitive: T("Opt-in consent for sensitive data (racial/ethnic origin, religion, health, sexual orientation, citizenship, genetic/biometric, precise geolocation, child data).", "us-va-cdpa", "§59.1-578(A)(5)"),
      tracking: T("Opt-out of targeted advertising (no statutory universal opt-out signal mandate).", "us-va-cdpa", "§59.1-577(A)(5)"),
      registration: null, representative: null,
      penalties: T("Up to US$7,500 per violation after a 30-day cure period.", "us-va-cdpa", "§59.1-584")
    },
    rights: ["access", "rectify", "erase", "port", "optout_sale", "optout_ads", "optout_profiling", "appeal"],
    q: { breach: "Without unreasonable delay", fine: "US$7,500 / violation", dpo: "No", child: "13", transfers: "No restriction", dsr: "45 days", basis: "Notice + opt-out" },
    sector: [],
    timeline: [
      E("2023-01-01", "effective", "VCDPA takes effect", "us-va-cdpa"),
      E("2026-01-01", "amendment", "SB 854: social media limited to 1 hour/day for under-16s without parental consent (§59.1-577.1)", "us-va-sb854"),
      E("2026-02-27", "enforcement", "Federal court preliminarily enjoins SB 854 (NetChoice v. Jones); appeal pending", "us-va-sb854", "Not enforceable against NetChoice members while the injunction stands.")
    ],
    related: [{ id: "US", rel: "Federal layer" }],
    review: DRAFT()
  });
})();
