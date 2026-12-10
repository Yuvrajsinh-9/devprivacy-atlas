/*
 * Jurisdiction records (part B): Connecticut, Texas, Canada, Brazil, Japan,
 * South Korea, Singapore, Australia.
 */
(function () {
  const { T, L, E } = ATLAS;
  const DRAFT = (next) => ({ status: "draft", drafted: "2026-12-04", lastReviewed: null, nextDue: next || "2027-03-04", reviewer: null });

  /* ───────────────────────── Connecticut ───────────────────────── */
  ATLAS.J.push({
    id: "US-CT", name: "Connecticut", flag: "🇺🇸", iso: "US-CT", region: "Americas", legalSystem: "US state", currency: "USD", status: "in-force", parent: "US",
    headline: "Connecticut Data Privacy Act, significantly broadened by 2025 amendments (lower thresholds, sensitive-data trigger, profiling rights) in force from July 2026.",
    statusNote: "SB 1295 (Public Act 25-113) amendments apply from 1 July 2026; impact-assessment duties from 1 Aug 2026. SB 4 (2026), Public Act 26-64, amends the Act again from 1 Oct 2026, incl. a ban on selling precise geolocation data.",
    app: { kind: "us-state", reach: "threshold", threshold: "ct",
      estab: T("Persons conducting business in Connecticut or targeting Connecticut residents.", "us-ct-ctdpa", "§42-516"),
      reachText: T("From July 2026: data of 35,000+ consumers, OR controls/processes any sensitive data, OR offers personal data for sale.", "us-ct-ag", "SB 1295 (2025)") },
    laws: [
      L({ title: "Connecticut Data Privacy Act", short: "CTDPA", number: "Conn. Gen. Stat. §42-515 et seq. (Public Act 22-15)", enacted: "2022-05-10", effective: "2023-07-01", src: "us-ct-ctdpa" }),
      L({ title: "CTDPA amendments (thresholds, sensitive data, profiling, minors)", short: "SB 1295", number: "Public Act 25-113", kind: "amendment", enacted: "2025-06-24", effective: "2026-07-01", src: "us-ct-ag", note: "Amends the CTDPA from 1 July 2026: lower applicability thresholds (35,000 consumers, any sensitive-data processing, or any sale of personal data), profiling rights, and a ban on targeted advertising to and sale of the personal data of minors. Signed 24 June 2025." }),
      L({ title: "CTDPA amendments (precise geolocation sale ban and other changes)", short: "SB 4 (2026)", number: "Public Act 26-64", kind: "amendment", enacted: "2026-05-27", effective: "2026-10-01", src: "us-ct-pa26-64", note: "Amends the CTDPA again from 1 October 2026. Among other changes, controllers and third parties may no longer sell a consumer's precise geolocation data (with limited exceptions). Signed 27 May 2026." })
    ],
    regulators: [{ name: "Connecticut Attorney General", url: "https://portal.ct.gov/ag/sections/privacy/the-connecticut-data-privacy-act", complaint: "https://portal.ct.gov/ag/sections/privacy/the-connecticut-data-privacy-act", powers: "Exclusive enforcement under CUTPA." }],
    topics: {
      scope: T("Lower thresholds from July 2026 (35,000 consumers, any sensitive-data processing, or any sale of personal data). Excludes employee and B2B data.", "us-ct-ag", "SB 1295"),
      lawfulBasis: T("Notice + opt-out; opt-in consent for sensitive data and certain minors' processing.", "us-ct-ctdpa", "§42-520"),
      notice: T("Privacy notice with required content and opt-out methods.", "us-ct-ctdpa", "§42-520(c)"),
      rightsNote: T("Respond within 45 days, extendable by 45. Universal opt-out signals honoured since January 2025. From 2026, a right to contest certain profiling decisions.", "us-ct-ctdpa", "§42-518"),
      breach: T("Separate breach law: notify residents without unreasonable delay and no later than 60 days; notify the AG.", "us-ct-ctdpa", "Conn. Gen. Stat. §36a-701b"),
      security: T("Reasonable data security practices.", "us-ct-ctdpa", "§42-520(a)"),
      vendors: T("Processor contracts with statutory terms.", "us-ct-ctdpa", "§42-521"),
      dpia: T("Data protection assessments for high-risk processing; 2025 amendments add impact assessments for profiling decisions.", "us-ct-ctdpa", "§42-522"),
      dpo: null, transfers: T("No cross-border restriction.", "us-ct-ctdpa", ""), retention: null,
      children: T("For minors under 18 (from July 2026): targeted advertising and sale of personal data are banned outright; precise geolocation only where strictly necessary; data minimisation and retention limits.", "us-ct-ag", "SB 1295"),
      sensitive: T("Opt-in consent for sensitive data; definition expanded (e.g. consumer health data, and further categories from 2026).", "us-ct-ctdpa", "§42-515"),
      tracking: T("Opt-out of targeted advertising; honour universal opt-out mechanisms.", "us-ct-ctdpa", "§42-518(a)(5)"),
      registration: null, representative: null,
      penalties: T("Up to US$5,000 per wilful violation under CUTPA; the mandatory cure period ended 31 Dec 2024.", "us-ct-ag", "CUTPA")
    },
    rights: ["access", "rectify", "erase", "port", "optout_sale", "optout_ads", "optout_profiling", "adm", "appeal"],
    q: { breach: "≤60 days", fine: "US$5,000 / wilful violation", dpo: "No", child: "<18 heightened duties", transfers: "No restriction", dsr: "45 days", basis: "Notice + opt-out" },
    sector: [
      { when: { data: ["health"] }, title: "Consumer health data", text: "Consumer health data requires consent and is restricted near health facilities (geofencing).", src: "us-ct-ag", pin: "SB 3 (2023)" }
    ],
    timeline: [
      E("2023-07-01", "effective", "CTDPA takes effect", "us-ct-ctdpa"),
      E("2024-10-01", "amendment", "Consumer health data and minors' amendments (SB 3) take effect", "us-ct-ag"),
      E("2025-01-01", "effective", "Universal opt-out mechanisms must be honoured; cure period ends", "us-ct-ag"),
      E("2026-07-01", "amendment", "SB 1295 amendments take effect: 35k threshold, sensitive-data trigger, profiling rights, minors' ban", "us-ct-ag"),
      E("2026-10-01", "amendment", "SB 4 (2026) amendments take effect, incl. ban on selling precise geolocation data", "us-ct-pa26-64")
    ],
    related: [{ id: "US", rel: "Federal layer" }],
    review: DRAFT("2027-01-04")
  });

  /* ───────────────────────── Texas ───────────────────────── */
  ATLAS.J.push({
    id: "US-TX", name: "Texas", flag: "🇺🇸", iso: "US-TX", region: "Americas", legalSystem: "US state", currency: "USD", status: "in-force", parent: "US",
    headline: "Texas Data Privacy and Security Act — no revenue or volume threshold; applies to most non-small businesses. Active AG enforcement.",
    statusNote: "",
    app: { kind: "us-state", reach: "threshold", threshold: "tx",
      estab: T("Persons conducting business in Texas or producing products/services consumed by Texas residents.", "us-tx-tdpsa", "§541.002"),
      reachText: T("Applies to anyone who processes or sells personal data and is not a 'small business' under SBA definitions — no volume threshold. Small businesses still need consent before selling sensitive data.", "us-tx-tdpsa", "§541.002, .107") },
    laws: [L({ title: "Texas Data Privacy and Security Act", short: "TDPSA", number: "Tex. Bus. & Com. Code ch. 541 (HB 4)", enacted: "2023-06-18", effective: "2024-07-01", src: "us-tx-tdpsa" })],
    regulators: [{ name: "Texas Attorney General", url: "https://www.texasattorneygeneral.gov/", complaint: "https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint", powers: "Exclusive enforcement; civil investigative demands." }],
    topics: {
      scope: T("No numeric threshold — applies unless the business is an SBA small business. Excludes employee and B2B data.", "us-tx-tdpsa", "§541.002"),
      lawfulBasis: T("Notice + opt-out; opt-in consent for sensitive data.", "us-tx-tdpsa", "§541.101"),
      notice: T("Privacy notice; if selling sensitive data, display 'NOTICE: We may sell your sensitive personal data.' (and similar for biometric data).", "us-tx-tdpsa", "§541.102"),
      rightsNote: T("Respond within 45 days, extendable by 45; appeals required. Universal opt-out signals honoured from January 2025.", "us-tx-tdpsa", "§541.052, .055"),
      breach: T("Separate breach law: notify individuals within 60 days; notify the AG within 30 days if 250+ Texans affected.", "us-tx-tdpsa", "Bus. & Com. Code §521.053"),
      security: T("Reasonable administrative, technical and physical data security practices.", "us-tx-tdpsa", "§541.101(b)(2)"),
      vendors: T("Processor contracts with required terms.", "us-tx-tdpsa", "§541.104"),
      dpia: T("Data protection assessments for targeted ads, sale, profiling, sensitive data and high-risk processing.", "us-tx-tdpsa", "§541.105"),
      dpo: null, transfers: T("No cross-border restriction.", "us-tx-tdpsa", ""), retention: null,
      children: T("Known child (under 13) data is sensitive — process in line with COPPA.", "us-tx-tdpsa", "§541.101(b)(4)"),
      sensitive: T("Opt-in consent for sensitive data (incl. precise geolocation, biometric/genetic, health, immigration status).", "us-tx-tdpsa", "§541.101(b)(4)"),
      tracking: T("Opt-out of targeted advertising and sale; honour universal opt-out mechanisms.", "us-tx-tdpsa", "§541.051, .055(e)"),
      registration: T("Data brokers must register with the Texas Secretary of State (separate law).", "us-tx-ag", "Bus. & Com. Code ch. 509"),
      representative: null,
      penalties: T("Up to US$7,500 per violation after a 30-day cure period; injunctions.", "us-tx-tdpsa", "§541.155")
    },
    rights: ["access", "rectify", "erase", "port", "optout_sale", "optout_ads", "optout_profiling", "appeal"],
    q: { breach: "60 days (AG 30 days)", fine: "US$7,500 / violation", dpo: "No", child: "13", transfers: "No restriction", dsr: "45 days", basis: "Notice + opt-out" },
    sector: [],
    timeline: [
      E("2024-07-01", "effective", "TDPSA takes effect", "us-tx-tdpsa"),
      E("2025-01-01", "effective", "Universal opt-out mechanisms must be honoured", "us-tx-tdpsa")
    ],
    related: [{ id: "US", rel: "Federal layer" }],
    review: DRAFT()
  });

  /* ───────────────────────── Canada ───────────────────────── */
  ATLAS.J.push({
    id: "CA", name: "Canada", flag: "🇨🇦", iso: "CA", region: "Americas", legalSystem: "Common law (Quebec: civil law)", currency: "CAD", status: "in-force",
    headline: "PIPEDA federally, plus Quebec's Law 25 (the strictest provincial regime) and Alberta/BC private-sector acts.",
    statusNote: "PIPEDA remains in force. Bill C-27 died in January 2025; its successor, Bill C-36 (Protecting Privacy and Consumer Data Act), was introduced on 15 June 2026 and is at second reading in the House of Commons.",
    app: { kind: "general", reach: "likely",
      estab: T("Applies to private-sector organisations handling personal information in the course of commercial activities.", "ca-pipeda", "s. 4"),
      reachText: T("Foreign organisations are covered where there is a 'real and substantial connection' to Canada (e.g. Canadian users targeted).", "ca-opc", "OPC jurisdiction guidance") },
    laws: [
      L({ title: "Personal Information Protection and Electronic Documents Act", short: "PIPEDA", number: "S.C. 2000, c. 5", enacted: "2000-04-13", effective: "2001-01-01", src: "ca-pipeda" }),
      L({ title: "Quebec private-sector privacy act, as modernised by Law 25", short: "Quebec Law 25", number: "CQLR c. P-39.1", enacted: "2021-09-22", effective: "2023-09-22", src: "ca-qc-law", lang: "fr", note: "Phased: 2022, 2023, 2024." }),
      L({ title: "Digital Charter Implementation Act (Bill C-27)", short: "Bill C-27", number: "44th Parliament", kind: "proposal", status: "lapsed", enacted: null, effective: null, src: "ca-opc", note: "Died on the order paper, January 2025." }),
      L({ title: "Bill C-36 — Protecting Privacy and Consumer Data Act", short: "Bill C-36", number: "45th Parliament, 1st session", kind: "proposal", status: "proposed", enacted: null, effective: null, src: "ca-c36", note: "Introduced 15 June 2026; at second reading in the House of Commons (last debated 30 Nov 2026). Drops AIDA and the separate privacy tribunal." })
    ],
    regulators: [
      { name: "Office of the Privacy Commissioner of Canada (OPC)", url: "https://www.priv.gc.ca/", complaint: "https://www.priv.gc.ca/en/report-a-concern/", powers: "Investigations, compliance agreements, Federal Court applications (no direct fining power under PIPEDA)." },
      { name: "Commission d'accès à l'information (Quebec)", url: "https://www.cai.gouv.qc.ca/", complaint: "https://www.cai.gouv.qc.ca/", powers: "Administrative monetary penalties and orders under Law 25." }
    ],
    topics: {
      scope: T("Private-sector commercial activities across Canada (provinces with substantially similar laws govern intra-provincial activity); federally regulated employers' staff data.", "ca-pipeda", "s. 4, 26(2)(b)"),
      lawfulBasis: T("Meaningful consent — express or implied depending on sensitivity and reasonable expectations — with limited exceptions. Quebec requires express consent for sensitive information.", "ca-pipeda", "Sch. 1, 4.3; s. 6.1"),
      notice: T("Openness principle: make policies available. Quebec: publish a privacy policy, notify at collection and disclose any profiling/location technology (off by default).", "ca-qc-law", "s. 8, 8.1"),
      rightsNote: T("Respond to access requests within 30 days (PIPEDA). Quebec adds portability, de-indexation and information about automated decisions.", "ca-pipeda", "s. 8(3)"),
      breach: T("Report to the OPC and notify individuals 'as soon as feasible' for breaches creating a real risk of significant harm; keep a record of every breach for 24 months. Quebec: notify the CAI promptly for risk of serious injury.", "ca-pipeda", "s. 10.1–10.3"),
      security: T("Safeguards appropriate to sensitivity.", "ca-pipeda", "Sch. 1, 4.7"),
      vendors: T("Remain accountable for information transferred to third parties for processing — use contracts.", "ca-pipeda", "Sch. 1, 4.1.3"),
      dpia: T("Quebec: privacy impact assessments for information-system projects and before communicating personal information outside Quebec.", "ca-qc-law", "s. 3.3, 17"),
      dpo: T("Designate an individual accountable for compliance (PIPEDA). Quebec: the person with the highest authority is responsible by default; publish their title and contact.", "ca-qc-law", "s. 3.1"),
      transfers: T("No adequacy regime under PIPEDA — organisation stays accountable; use contracts and tell individuals about foreign processing. Quebec: PIA and written agreement; transfer only if protection is adequate.", "ca-qc-law", "s. 17"),
      retention: T("Keep only as long as necessary; Quebec requires destruction or anonymisation once the purpose is achieved.", "ca-pipeda", "Sch. 1, 4.5"),
      children: T("OPC guidance: parental consent generally needed under 13. Quebec: parental consent under 14.", "ca-qc-law", "s. 4.1"),
      sensitive: T("Sensitivity drives the form of consent; Quebec defines 'sensitive information' requiring express consent.", "ca-qc-law", "s. 12"),
      tracking: T("CASL requires consent for commercial electronic messages; OPC: opt-out at minimum for online behavioural advertising. Quebec: tracking technologies off by default.", "ca-opc", "CASL; OBA guidelines"),
      registration: null, representative: null,
      penalties: T("PIPEDA offences up to CA$100,000. Quebec: administrative penalties up to CA$10m or 2% of worldwide turnover; penal fines up to CA$25m or 4%.", "ca-qc-law", "s. 90.12, 91")
    },
    rights: ["access", "rectify", "withdraw", "complain", "port", "erase", "adm"],
    q: { breach: "As soon as feasible (RROSH)", fine: "Quebec: C$25m or 4%", dpo: "Accountable person", child: "13 (Quebec 14)", transfers: "Accountability · Quebec PIA", dsr: "30 days", basis: "Meaningful consent" },
    sector: [],
    timeline: [
      E("2022-09-22", "effective", "Quebec Law 25 phase 1 (breach reporting, privacy officer)", "ca-qc-cai"),
      E("2023-09-22", "effective", "Quebec Law 25 main obligations (PIAs, consent, transparency, penalties)", "ca-qc-cai"),
      E("2024-09-22", "effective", "Quebec data portability right in force", "ca-qc-cai"),
      E("2025-01-06", "proposal", "Bill C-27 dies when Parliament is prorogued", "ca-opc"),
      E("2026-06-15", "proposal", "Bill C-36 (Protecting Privacy and Consumer Data Act) introduced", "ca-c36", "At second reading (last debated 30 Nov 2026).")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Brazil ───────────────────────── */
  ATLAS.J.push({
    id: "BR", name: "Brazil", flag: "🇧🇷", iso: "BR", region: "Americas", legalSystem: "Civil law", currency: "BRL", status: "in-force",
    headline: "LGPD — GDPR-inspired with ten legal bases, a mandatory DPO (encarregado), 3-working-day breach reporting and Brazilian SCCs.",
    statusNote: "",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to processing carried out in Brazil.", "br-lgpd", "Art. 3(I)"),
      reachText: T("Also applies where processing aims to offer goods/services to individuals in Brazil, or where the data was collected in Brazil — regardless of where the controller is based.", "br-lgpd", "Art. 3(II)–(III)") },
    laws: [
      L({ title: "Lei Geral de Proteção de Dados Pessoais", short: "LGPD", number: "Law No. 13.709/2018", enacted: "2018-08-14", effective: "2020-09-18", src: "br-lgpd", lang: "pt", note: "Sanctions applicable from 1 Aug 2021." }),
      L({ title: "ANPD Regulation on security incident communication", short: "Res. 15/2024", number: "Resolution CD/ANPD No. 15/2024", kind: "regulation", enacted: "2024-04-24", effective: "2024-04-26", src: "br-anpd", lang: "pt" }),
      L({ title: "ANPD Regulation on international data transfers (SCCs)", short: "Res. 19/2024", number: "Resolution CD/ANPD No. 19/2024", kind: "regulation", enacted: "2024-08-23", effective: "2024-08-23", src: "br-anpd", lang: "pt", note: "Contracts had to adopt Brazilian SCCs by 23 Aug 2025." })
    ],
    regulators: [{ name: "Autoridade Nacional de Proteção de Dados (ANPD)", url: "https://www.gov.br/anpd/pt-br", complaint: "https://www.gov.br/anpd/pt-br/canais_atendimento", powers: "Regulation, inspection, sanctions incl. fines and processing suspension. A special regulatory agency since Law 15.352/2026; also enforces the Digital ECA." }],
    topics: {
      scope: T("Processing in Brazil, aimed at the Brazilian market, or of data collected in Brazil.", "br-lgpd", "Art. 3"),
      lawfulBasis: T("Ten legal bases incl. consent, legal obligation, contract, legitimate interest, credit protection and health protection; a narrower list for sensitive data.", "br-lgpd", "Art. 7, 11"),
      notice: T("Clear, accessible information on purpose, form and duration, controller identity and contact, sharing and rights.", "br-lgpd", "Art. 9"),
      rightsNote: T("Confirmation and simplified access immediately; full access statement within 15 days.", "br-lgpd", "Art. 18–19"),
      breach: T("Communicate to the ANPD and affected data subjects within 3 working days of becoming aware of an incident that may create relevant risk or damage.", "br-anpd", "Res. 15/2024, Art. 6"),
      security: T("Security, technical and administrative measures; good-practice and governance programmes encouraged.", "br-lgpd", "Art. 46–50"),
      vendors: T("Processors follow controller instructions; joint liability may apply.", "br-lgpd", "Art. 39, 42"),
      dpia: T("Data protection impact report (RIPD) may be requested by the ANPD, especially for legitimate-interest and high-risk processing.", "br-lgpd", "Art. 10 §3, 38"),
      dpo: T("Controllers must appoint an 'encarregado' (DPO) and publish their contact; small processing agents may be exempt.", "br-anpd", "Art. 41; Res. 18/2024"),
      transfers: T("Allowed to adequate countries, via ANPD standard contractual clauses (Brazilian SCCs), specific clauses, BCRs, specific consent, or other Article 33 cases.", "br-lgpd", "Art. 33; Res. 19/2024"),
      retention: T("End processing when the purpose is achieved; retain only on listed grounds (legal obligation, research, anonymised use).", "br-lgpd", "Art. 15–16"),
      children: T("Process children's data in their best interest, with specific consent from a parent for children (under 12).", "br-lgpd", "Art. 14"),
      sensitive: T("Sensitive data (racial/ethnic origin, religion, political opinion, union membership, health, sex life, genetic, biometric) only on Article 11 bases.", "br-lgpd", "Art. 5(II), 11"),
      tracking: T("No separate cookie statute; ANPD cookie guidance applies consent or legitimate interest depending on purpose.", "br-anpd", "Cookie guidance (2022)"),
      registration: null, representative: null,
      penalties: T("Warnings; fines up to 2% of revenue in Brazil, capped at R$50 million per infraction; daily fines; publicisation; suspension or prohibition of processing.", "br-lgpd", "Art. 52")
    },
    rights: ["info", "access", "rectify", "erase", "port", "object", "adm", "withdraw", "complain"],
    q: { breach: "3 working days", fine: "2% (cap R$50m / infraction)", dpo: "Yes (encarregado)", child: "Under 12 (parental)", transfers: "Adequacy · Brazilian SCCs", dsr: "15 days", basis: "10 legal bases" },
    sector: [
      { when: { data: ["children"], sector: ["edtech"] }, title: "Digital ECA (children online)", text: "Law 15.211/2025 ('Digital ECA'), in force since 17 March 2026, adds duties for online services likely to be accessed by children and adolescents; ANPD is the enforcing authority.", src: "br-eca", pin: "Law 15.211/2025" }
    ],
    timeline: [
      E("2020-09-18", "effective", "LGPD in force", "br-lgpd"),
      E("2021-08-01", "enforcement", "LGPD administrative sanctions apply", "br-lgpd"),
      E("2024-04-26", "rules", "Security incident regulation (3 working days)", "br-anpd"),
      E("2024-08-23", "rules", "International transfer regulation and Brazilian SCCs", "br-anpd"),
      E("2025-08-23", "effective", "Deadline to incorporate Brazilian SCCs into contracts", "br-anpd"),
      E("2025-09-17", "enacted", "Digital ECA (Law 15.211/2025) enacted — children's online protection", "br-eca"),
      E("2026-02-25", "amendment", "Law 15.352/2026 makes ANPD a special regulatory agency", "br-15352"),
      E("2026-03-17", "effective", "Digital ECA takes effect", "br-eca")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Japan ───────────────────────── */
  ATLAS.J.push({
    id: "JP", name: "Japan", flag: "🇯🇵", iso: "JP", region: "Asia-Pacific", legalSystem: "Civil law", currency: "JPY", status: "in-force",
    headline: "APPI — purpose-based (no lawful-basis list); consent for third-party and foreign transfers; mutual adequacy with the EU and UK.",
    statusNote: "An amending Act (Act No. 56 of 2026) was promulgated on 17 July 2026. It adds administrative surcharges for serious violations and rules for under-16s, but is not yet in force — most provisions start by Cabinet Order within two years (by ~July 2028). The rules shown below are the current law.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to business operators handling personal information databases in Japan.", "jp-appi", "Art. 16"),
      reachText: T("Applies to foreign operators handling personal information of persons in Japan in connection with supplying goods or services to them.", "jp-appi", "Art. 171") },
    laws: [L({ title: "Act on the Protection of Personal Information", short: "APPI", number: "Act No. 57 of 2003, as amended", enacted: "2003-05-30", effective: "2005-04-01", src: "jp-appi", lang: "ja", note: "Major 2020 amendments effective 1 April 2022." }),
      L({ title: "APPI amendment Act 2026 (surcharges, children)", short: "APPI 2026 amendment", number: "Act No. 56 of 2026", kind: "amendment", status: "adopted", enacted: "2026-07-17", effective: null, src: "jp-ppc-2026", note: "Commencement by Cabinet Order within 2 years; some penalty provisions reportedly from 17 Jan 2027." })],
    regulators: [{ name: "Personal Information Protection Commission (PPC)", url: "https://www.ppc.go.jp/en/", complaint: "https://www.ppc.go.jp/en/contactus/", powers: "Guidance, reports, recommendations and orders; breach of orders is a criminal offence." }],
    topics: {
      scope: T("Business operators handling personal information, including foreign operators serving people in Japan.", "jp-appi", "Art. 16, 171"),
      lawfulBasis: T("No lawful-basis list: specify the purpose of use and stay within it. Consent needed for use beyond purpose, for acquiring special care-required information, and for third-party provision (an opt-out route exists, except for sensitive data).", "jp-appi", "Art. 17–18, 20, 27"),
      notice: T("Publicise or notify the purpose of use promptly; publish specified matters (business name, contact, security measures).", "jp-appi", "Art. 21, 32"),
      rightsNote: T("Respond to disclosure, correction, cessation of use and third-party-record requests without delay; electronic disclosure available on request.", "jp-appi", "Art. 33–35"),
      breach: T("Report to the PPC and notify individuals for breaches involving special care-required data, financial-damage risk, wrongful purpose (e.g. cyberattack) or over 1,000 people: preliminary report promptly (about 3–5 days), final report within 30 days (60 days for wrongful-purpose cases).", "jp-appi", "Art. 26"),
      security: T("Necessary and appropriate security control measures; supervise employees and entrustees.", "jp-appi", "Art. 23–25"),
      vendors: T("Supervise entrusted persons (processors) appropriately.", "jp-appi", "Art. 25"),
      dpia: T("Not mandatory; PIAs encouraged by the PPC.", "jp-ppc", "PIA guidance"),
      dpo: T("No mandatory DPO.", "jp-appi", ""),
      transfers: T("Provision to a recipient in a foreign country requires prior consent after informing the person about that country's system — unless the country is recognised (EU, UK) or the recipient maintains an equivalent system.", "jp-appi", "Art. 28"),
      retention: T("Endeavour to erase data without delay when no longer needed.", "jp-appi", "Art. 22"),
      children: T("No statutory age; PPC guidance generally expects a legal representative's consent for children around 12–15 and younger.", "jp-ppc", "APPI Guidelines Q&A"),
      sensitive: T("'Special care-required personal information' (race, creed, social status, medical history, criminal record, etc.) requires prior consent to acquire; no opt-out provision.", "jp-appi", "Art. 2(3), 20(2)"),
      tracking: T("'Personally referable information' (e.g. cookie IDs): confirm the recipient obtained consent if it will become personal data on their side. Telecommunications Business Act also requires notice of external transmission.", "jp-appi", "Art. 31"),
      registration: null, representative: null,
      penalties: T("Criminal fines up to ¥100 million for corporations for violating PPC orders or improperly providing databases.", "jp-appi", "Art. 178–184")
    },
    rights: ["access", "rectify", "erase", "info"],
    q: { breach: "Prelim ~3–5 days · final 30 days", fine: "¥100m (corporations)", dpo: "No", child: "~12–15 (guidance)", transfers: "Consent or equivalent system", dsr: "Without delay", basis: "Purpose specification" },
    sector: [],
    timeline: [
      E("2019-01-23", "guidance", "EU–Japan mutual adequacy arrangement", "eu-adequacy"),
      E("2022-04-01", "amendment", "2020 APPI amendments in force (mandatory breach reporting, foreign-transfer rules)", "jp-appi"),
      E("2023-06-16", "amendment", "Telecommunications Business Act external-transmission rules apply", "jp-ppc"),
      E("2026-07-17", "enacted", "APPI amendment Act (No. 56 of 2026) promulgated — surcharges and children's rules, not yet in force", "jp-ppc-2026")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── South Korea ───────────────────────── */
  ATLAS.J.push({
    id: "KR", name: "South Korea", flag: "🇰🇷", iso: "KR", region: "Asia-Pacific", legalSystem: "Civil law", currency: "KRW", status: "in-force",
    headline: "PIPA — one of the strictest regimes in Asia: 72-hour breach rules, mandatory CPO, fines up to 3% of total revenue.",
    statusNote: "",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to personal information controllers processing personal information in Korea.", "kr-pipa", "Art. 2–3"),
      reachText: T("Applies to foreign businesses processing Korean data subjects' information; those above thresholds must designate a domestic representative.", "kr-pipc", "Art. 31-2") },
    laws: [L({ title: "Personal Information Protection Act", short: "PIPA", number: "Act No. 10465 (2011), as amended", enacted: "2011-03-29", effective: "2011-09-30", src: "kr-pipa", lang: "ko", note: "Major amendments effective 15 Sept 2023; ADM rights from 15 Mar 2024." })],
    regulators: [{ name: "Personal Information Protection Commission (PIPC)", url: "https://www.pipc.go.kr/eng/", complaint: "https://privacy.kisa.or.kr/", powers: "Investigations, corrective orders, administrative fines; KISA handles reports and complaints." }],
    topics: {
      scope: T("All personal information controllers, including foreign businesses affecting Korean data subjects.", "kr-pipa", "Art. 2"),
      lawfulBasis: T("Consent or other statutory grounds; the 2023 amendment allows processing necessary for a contract without consent, plus legal obligation, urgent interests and overriding legitimate interests.", "kr-pipa", "Art. 15"),
      notice: T("Publish a privacy policy; give itemised information when obtaining consent.", "kr-pipa", "Art. 15(2), 30"),
      rightsNote: T("Respond to access requests within 10 days; rights to correction/deletion, suspension, consent withdrawal and to refuse or seek explanation of automated decisions.", "kr-pipa", "Art. 35–37-2"),
      breach: T("Notify affected individuals within 72 hours; report to the PIPC or KISA within 72 hours where 1,000+ people, sensitive/unique identifiers, or external hacking are involved. Since 11 Sept 2026 a notice is also required when a leak is likely but not yet confirmed.", "kr-pipa", "Art. 34"),
      security: T("Safety measures per PIPC standards (access control, encryption, logs).", "kr-pipa", "Art. 29"),
      vendors: T("Disclose outsourcing and supervise outsourcees.", "kr-pipa", "Art. 26"),
      dpia: T("Mandatory for public institutions above thresholds; recommended for others.", "kr-pipa", "Art. 33"),
      dpo: T("A Chief Privacy Officer (CPO) must be designated.", "kr-pipa", "Art. 31"),
      transfers: T("Overseas transfer allowed with separate consent, when necessary for a contract and disclosed, with PIPC-recognised certification, or to countries recognised as equivalent.", "kr-pipa", "Art. 28-8"),
      retention: T("Destroy without delay once no longer needed.", "kr-pipa", "Art. 21"),
      children: T("Legal guardian consent is required for children under 14.", "kr-pipa", "Art. 22-2"),
      sensitive: T("Separate consent for sensitive information and unique identifiers; resident registration numbers strictly restricted.", "kr-pipa", "Art. 23–24-2"),
      tracking: T("Behavioural advertising guidelines; separate consent expected for behavioural data used for ads.", "kr-pipc", "Behavioural ads guideline"),
      registration: null,
      representative: T("Foreign businesses above revenue or user thresholds must designate a domestic representative.", "kr-pipa", "Art. 31-2"),
      penalties: T("Administrative fines up to 3% of total revenue (excluding unrelated revenue). Since 11 Sept 2026, up to 10% of total revenue for aggravated cases (repeat intentional/grossly negligent violations within 3 years, 10 million+ people affected, or ignoring a PIPC order).", "kr-pipa-2026", "Art. 64-2")
    },
    rights: ["access", "rectify", "erase", "restrict", "withdraw", "adm", "port", "complain"],
    q: { breach: "72 hours", fine: "3% (10% aggravated)", dpo: "Yes (CPO)", child: "14", transfers: "Consent · certification · equivalence", dsr: "10 days", basis: "Consent + statutory grounds" },
    sector: [],
    timeline: [
      E("2021-12-17", "guidance", "EU adequacy decision for South Korea", "eu-adequacy"),
      E("2023-09-15", "amendment", "Major PIPA amendments take effect (revenue-based fines, transfer routes)", "kr-pipc"),
      E("2024-03-15", "amendment", "Automated-decision rights take effect", "kr-pipc"),
      E("2026-09-11", "amendment", "PIPA amendment in force: fines up to 10% of revenue for aggravated cases; notice for likely leaks", "kr-pipa-2026")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Singapore ───────────────────────── */
  ATLAS.J.push({
    id: "SG", name: "Singapore", flag: "🇸🇬", iso: "SG", region: "Asia-Pacific", legalSystem: "Common law", currency: "SGD", status: "in-force",
    headline: "PDPA — consent with broad exceptions (incl. legitimate interests), mandatory DPO for every organisation, 3-day breach reporting.",
    statusNote: "",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to private-sector organisations collecting, using or disclosing personal data in Singapore.", "sg-pdpa", "s. 4"),
      reachText: T("Applies whether or not the organisation is formed or recognised in Singapore, if it collects data in Singapore.", "sg-pdpc", "Key Concepts guidelines") },
    laws: [L({ title: "Personal Data Protection Act 2012", short: "PDPA", number: "Act 26 of 2012, as amended 2020", enacted: "2012-11-20", effective: "2014-07-02", src: "sg-pdpa" })],
    regulators: [{ name: "Personal Data Protection Commission (PDPC)", url: "https://www.pdpc.gov.sg/", complaint: "https://www.pdpc.gov.sg/complaints-and-reviews", powers: "Investigations, directions, financial penalties; Do Not Call registry." }],
    topics: {
      scope: T("All private-sector organisations collecting data in Singapore; public agencies excluded.", "sg-pdpa", "s. 4"),
      lawfulBasis: T("Consent (incl. deemed consent by conduct, contractual necessity or notification) or exceptions in Schedules 1–2, incl. legitimate interests and business improvement.", "sg-pdpa", "s. 13–17; Sch. 1–2"),
      notice: T("Notify purposes on or before collection; make data protection policies available.", "sg-pdpa", "s. 12, 20"),
      rightsNote: T("Respond to access requests within 30 days (or inform of the expected time). Portability provisions not yet in force.", "sg-pdpa", "s. 21–22"),
      breach: T("Assess a suspected breach within 30 days; notify the PDPC within 3 calendar days of determining it is notifiable (significant harm or 500+ individuals); notify individuals if significant harm.", "sg-pdpa", "s. 26A–26E"),
      security: T("Reasonable security arrangements to protect personal data.", "sg-pdpa", "s. 24"),
      vendors: T("Data intermediaries are bound by protection and retention obligations; use contracts.", "sg-pdpa", "s. 4(2)"),
      dpia: T("Assessment required when relying on the legitimate-interests exception; DPIAs recommended by PDPC guides.", "sg-pdpa", "Sch. 1 Pt 3"),
      dpo: T("Every organisation must designate at least one DPO and publish business contact information.", "sg-pdpa", "s. 11(3)–(5)"),
      transfers: T("Transfer limitation obligation: ensure comparable protection via legally enforceable obligations (contracts, BCRs) or certifications (APEC CBPR/PRP).", "sg-pdpa", "s. 26; PDP Regulations"),
      retention: T("Cease retention when the purpose is no longer served.", "sg-pdpa", "s. 25"),
      children: T("PDPC guidance: children under 13 generally cannot give valid consent — obtain a parent's consent. 2024 guidelines on children's data in digital services.", "sg-pdpc", "Advisory Guidelines (children)"),
      sensitive: T("No statutory category; PDPC expects higher protection for NRIC numbers, financial, health and children's data.", "sg-pdpc", "NRIC Advisory Guidelines"),
      tracking: T("Consent/notification applies to cookies and tracking; Do Not Call provisions govern telemarketing.", "sg-pdpa", "Part 9"),
      registration: null, representative: null,
      penalties: T("Up to 10% of annual Singapore turnover for organisations with turnover over S$10m; otherwise up to S$1 million.", "sg-pdpa", "s. 48J")
    },
    rights: ["access", "rectify", "withdraw", "complain"],
    q: { breach: "3 days after assessment", fine: "10% SG turnover or S$1m", dpo: "Yes (all organisations)", child: "13 (guidance)", transfers: "Comparable protection", dsr: "30 days", basis: "Consent + exceptions" },
    sector: [],
    timeline: [
      E("2014-07-02", "effective", "PDPA data protection obligations in force", "sg-pdpa"),
      E("2021-02-01", "amendment", "Mandatory breach notification and new consent exceptions", "sg-pdpc"),
      E("2022-10-01", "amendment", "Enhanced financial penalties (10% of turnover)", "sg-pdpc")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Australia ───────────────────────── */
  ATLAS.J.push({
    id: "AU", name: "Australia", flag: "🇦🇺", iso: "AU", region: "Asia-Pacific", legalSystem: "Common law", currency: "AUD", status: "in-force",
    headline: "Privacy Act 1988 and the 13 Australian Privacy Principles, reformed in 2024: statutory privacy tort, tiered penalties, ADM transparency and a Children's Online Privacy Code.",
    statusNote: "Automated-decision transparency obligations apply from 10 December 2026. The OAIC registered the Children's Online Privacy Code on 10 December 2026; it applies from 10 December 2027. Further 'tranche 2' reforms remain under consideration.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to Australian Government agencies and organisations with annual turnover over A$3 million (plus some small businesses, e.g. health providers and data traders).", "au-privacy", "s. 6C–6D"),
      reachText: T("Applies to foreign organisations carrying on business in Australia ('Australian link').", "au-privacy", "s. 5B") },
    laws: [
      L({ title: "Privacy Act 1988 (Cth) and Australian Privacy Principles", short: "Privacy Act", number: "Act No. 119 of 1988", enacted: "1988-12-14", effective: "1989-01-01", src: "au-privacy" }),
      L({ title: "Privacy and Other Legislation Amendment Act 2024", short: "POLA Act 2024", number: "Act No. 128 of 2024", kind: "amendment", status: "phasing-in", enacted: "2024-12-10", effective: "2024-12-11", src: "au-privacy", note: "Statutory tort from 10 June 2025; ADM transparency from 10 Dec 2026." })
    ],
    regulators: [{ name: "Office of the Australian Information Commissioner (OAIC)", url: "https://www.oaic.gov.au/", complaint: "https://www.oaic.gov.au/privacy/privacy-complaints", powers: "Investigations, determinations, infringement notices, civil penalty proceedings." }],
    topics: {
      scope: T("Agencies and organisations over A$3m turnover (small-business exemption remains, with exceptions), including foreign organisations carrying on business in Australia.", "au-privacy", "s. 5B, 6C–6D"),
      lawfulBasis: T("APP-based: collect only what is reasonably necessary by lawful and fair means; use for the primary purpose or an expected related purpose; consent for sensitive information.", "au-privacy", "APP 3, 6"),
      notice: T("APP 1 privacy policy and APP 5 collection notices. From 10 Dec 2026, privacy policies must disclose substantially automated decisions that significantly affect individuals.", "au-privacy", "APP 1, 5"),
      rightsNote: T("Respond to access and correction requests within a reasonable period (agencies: 30 days). Individuals may sue for serious invasions of privacy (statutory tort, from June 2025).", "au-privacy", "APP 12–13; Sch. 2"),
      breach: T("Notifiable Data Breaches scheme: assess a suspected eligible breach within 30 days; notify the OAIC and affected individuals as soon as practicable.", "au-oaic", "Part IIIC"),
      security: T("Take reasonable steps — including technical and organisational measures — to protect personal information.", "au-privacy", "APP 11"),
      vendors: T("Accountability for overseas recipients and contracted service providers.", "au-privacy", "APP 8; s. 95B"),
      dpia: T("Mandatory for Australian Government agencies for high privacy-risk projects; recommended for organisations.", "au-oaic", "Privacy (APP Code) 2017"),
      dpo: T("Agencies must have a privacy officer; not mandatory for organisations.", "au-oaic", "APP Code"),
      transfers: T("Before disclosing overseas, take reasonable steps so the recipient complies with the APPs; the discloser stays accountable unless an exception applies. 2024 reforms allow prescribed 'whitelist' countries.", "au-privacy", "APP 8; s. 16C"),
      retention: T("Destroy or de-identify information no longer needed.", "au-privacy", "APP 11.2"),
      children: T("The OAIC registered the Children's Online Privacy Code on 10 Dec 2026. From 10 Dec 2027 it adds protections for the personal information of children (under 18) using online services such as games, educational apps, AI chatbots and social media. Separately, under-16 social media account restrictions apply from 10 Dec 2025 (penalties up to A$49.5m).", "au-cop-code", "Privacy (Children's Online Privacy) Code 2026"),
      sensitive: T("Consent required to collect sensitive information (health, biometric, racial origin, etc.) unless an exception applies.", "au-privacy", "APP 3.3"),
      tracking: T("Direct marketing opt-outs (APP 7); Spam Act 2003 requires consent for commercial electronic messages.", "au-privacy", "APP 7"),
      registration: null, representative: null,
      penalties: T("Serious interference: the greater of A$50m, 3× the benefit obtained, or 30% of adjusted turnover. Mid-tier penalties and infringement notices since Dec 2024.", "au-privacy", "s. 13G–13K")
    },
    rights: ["access", "rectify", "complain"],
    q: { breach: "Assess 30 days · notify ASAP", fine: "A$50m / 3× benefit / 30% turnover", dpo: "No (agencies yes)", child: "Code due Dec 2026", transfers: "APP 8 accountability", dsr: "Reasonable (agencies 30 days)", basis: "APP purpose rules" },
    sector: [
      { when: { sector: ["healthcare"], data: ["health"] }, title: "Health service providers", text: "All private health service providers are covered regardless of turnover; My Health Records Act adds storage and use limits.", src: "au-oaic", pin: "s. 6D(4)" }
    ],
    timeline: [
      E("2018-02-22", "effective", "Notifiable Data Breaches scheme starts", "au-oaic"),
      E("2022-12-13", "amendment", "Maximum penalties raised (A$50m / 30% turnover)", "au-privacy"),
      E("2024-12-10", "enacted", "Privacy and Other Legislation Amendment Act 2024 receives assent", "au-privacy"),
      E("2025-06-10", "effective", "Statutory tort for serious invasions of privacy commences", "au-privacy"),
      E("2025-12-10", "effective", "Social media minimum age (16) obligations apply", "au-oaic"),
      E("2026-12-10", "effective", "ADM transparency in privacy policies (APP 1.7–1.9) applies", "au-privacy"),
      E("2026-12-10", "rules", "OAIC registers the Children's Online Privacy Code", "au-cop-code"),
      E("2027-12-10", "effective", "Children's Online Privacy Code applies", "au-cop-code")
    ],
    related: [],
    review: DRAFT("2027-01-04")
  });
})();
