/*
 * Jurisdiction records (part C): UAE, Saudi Arabia, Nigeria, Kenya, South Africa, China.
 */
(function () {
  const { T, L, E } = ATLAS;
  const DRAFT = (next) => ({ status: "draft", drafted: "2026-12-04", lastReviewed: null, nextDue: next || "2027-03-04", reviewer: null });

  /* ───────────────────────── United Arab Emirates ───────────────────────── */
  ATLAS.J.push({
    id: "AE", name: "United Arab Emirates", flag: "🇦🇪", iso: "AE", region: "Middle East & Africa", legalSystem: "Civil law (free zones: common law)", currency: "AED", status: "in-force",
    headline: "Federal PDPL (Decree-Law 45/2021) onshore; DIFC and ADGM free zones run their own GDPR-style regimes with separate regulators.",
    statusNote: "The PDPL's Executive Regulations and the Cabinet resolution on penalties are not on the official UAE Legislation portal as of 10 Dec 2026, and no onshore enforcement has been reported. On 14 June 2026 the government announced an Artificial Intelligence and Data Authority that takes over the UAE Data Office's functions; no decree-law establishing it is on the portal yet, and Decree-Law No. 44 of 2021 is still listed as active.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to controllers and processors established in the UAE (outside DIFC/ADGM).", "ae-legislation", "Art. 2"),
      reachText: T("Applies to controllers/processors outside the UAE processing personal data of data subjects inside the UAE.", "ae-legislation", "Art. 2") },
    laws: [
      L({ title: "Federal Decree-Law on the Protection of Personal Data", short: "UAE PDPL", number: "Federal Decree-Law No. 45 of 2021", enacted: "2021-09-20", effective: "2022-01-02", src: "ae-legislation", lang: "ar", note: "Executive Regulations (Art. 28) not issued as of late 2026." }),
      L({ title: "DIFC Data Protection Law", short: "DIFC DPL", number: "DIFC Law No. 5 of 2020", enacted: "2020-05-21", effective: "2020-07-01", src: "ae-difc", note: "The data protection law for organisations in the Dubai International Financial Centre (DIFC) free zone. Modelled on the GDPR, it replaced the 2007 law, applies to DIFC-incorporated controllers and processors and to processing in the DIFC, and is enforced by the DIFC Commissioner of Data Protection. Amended in 2022 and 2025." }),
      L({ title: "ADGM Data Protection Regulations", short: "ADGM DPR", number: "ADGM DPR 2021", kind: "regulation", enacted: "2021-02-11", effective: "2021-02-14", src: "ae-adgm", note: "The data protection regulations for organisations in the Abu Dhabi Global Market (ADGM) free zone. They replaced the 2015 regulations, are modelled on the EU GDPR and the UK Data Protection Act 2018, and are enforced by the ADGM Office of Data Protection." })
    ],
    regulators: [
      { name: "UAE Data Office", url: "https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws", complaint: null, noOwnSite: "2026-12-10", powers: "Federal data protection regulator (established by Decree-Law No. 44 of 2021). Its functions are moving to the Artificial Intelligence and Data Authority announced on 14 June 2026." },
      { name: "DIFC Commissioner of Data Protection", url: "https://www.difc.ae/", complaint: "https://www.difc.ae/", powers: "Free-zone regulator for DIFC entities." },
      { name: "ADGM Office of Data Protection", url: "https://www.adgm.com/operating-in-adgm/office-of-data-protection", complaint: "https://www.adgm.com/operating-in-adgm/office-of-data-protection", powers: "Free-zone regulator for ADGM entities." }
    ],
    topics: {
      scope: T("Onshore processing and processing of UAE residents' data from abroad. Excludes government data, free zones with their own law (DIFC, ADGM), and health/banking data covered by sector law.", "ae-legislation", "Art. 2"),
      lawfulBasis: T("Consent is the default, with exceptions (contract, legal obligation, public interest, vital interests, establishing legal claims, etc.).", "ae-legislation", "Art. 4–6"),
      notice: T("Inform data subjects of purposes, recipients, retention and rights before processing.", "ae-legislation", "Art. 13"),
      rightsNote: T("Response timelines to be set by executive regulations.", "ae-legislation", "Art. 13–18"),
      breach: T("Notify the Data Office as soon as the controller becomes aware of a breach that prejudices privacy, confidentiality or security, and notify the data subject.", "ae-legislation", "Art. 9"),
      security: T("Appropriate technical and organisational measures.", "ae-legislation", "Art. 20"),
      vendors: T("Processors act on documented instructions under contract.", "ae-legislation", "Art. 8"),
      dpia: T("Impact assessment required for high-risk processing (new technology, large-scale sensitive data).", "ae-legislation", "Art. 21"),
      dpo: T("DPO required for high-risk processing, systematic evaluation of sensitive data, or large-scale sensitive processing.", "ae-legislation", "Art. 10"),
      transfers: T("Permitted to countries with adequate protection; otherwise via contracts with equivalent safeguards, consent, contract necessity or other listed conditions.", "ae-legislation", "Art. 22–23"),
      retention: null,
      children: T("No specific age of consent in the PDPL; free-zone laws contain their own rules.", "ae-gov", ""),
      sensitive: T("Sensitive data (health, biometric, genetic, religion, criminal records, etc.) subject to stricter conditions.", "ae-legislation", "Art. 1, 4"),
      tracking: null, registration: null, representative: null,
      penalties: T("Administrative penalties to be set by Cabinet resolution — not yet issued at last check. DIFC and ADGM have their own fining powers.", "ae-gov", "Art. 26")
    },
    rights: ["info", "access", "port", "rectify", "erase", "restrict", "object", "adm", "withdraw", "complain"],
    q: { breach: "On awareness (immediate)", fine: "Pending Cabinet resolution", dpo: "High-risk processing", child: "Not specified", transfers: "Adequacy or safeguards", dsr: "Per regulations", basis: "Consent + exceptions" },
    sector: [
      { when: { sector: ["healthcare"], data: ["health"] }, title: "Health data localisation", text: "Federal Law No. 2 of 2019 (ICT in health fields) requires health data to be stored and processed inside the UAE except where permitted.", src: "ae-gov", pin: "Federal Law No. 2 of 2019" }
    ],
    timeline: [
      E("2020-07-01", "effective", "DIFC Data Protection Law 2020 in force", "ae-difc"),
      E("2021-02-11", "enacted", "ADGM Data Protection Regulations 2021 enacted (in force on publication, 14 Feb 2021)", "ae-adgm"),
      E("2022-01-02", "effective", "Federal PDPL in force (executive regulations still pending)", "ae-legislation")
    ],
    related: [],
    review: DRAFT("2027-01-04")
  });

  /* ───────────────────────── Saudi Arabia ───────────────────────── */
  ATLAS.J.push({
    id: "SA", name: "Saudi Arabia", flag: "🇸🇦", iso: "SA", region: "Middle East & Africa", legalSystem: "Islamic law (codified)", currency: "SAR", status: "in-force",
    headline: "PDPL enforced by SDAIA since September 2024 — 72-hour breach reporting, transfer regulations and criminal penalties for sensitive-data disclosure.",
    statusNote: "SDAIA has issued enforcement decisions since 2024. It consulted on draft amendments to the Implementing Regulations from 6 Oct to 5 Nov 2026; they had not been adopted as of 10 Dec 2026.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to any processing of personal data in the Kingdom.", "sa-boe", "Art. 2"),
      reachText: T("Applies to processing of personal data relating to individuals residing in the Kingdom by entities outside it.", "sa-boe", "Art. 2") },
    laws: [
      L({ title: "Personal Data Protection Law", short: "PDPL", number: "Royal Decree M/19 (1443H), amended by M/148 (1444H)", enacted: "2021-09-16", effective: "2023-09-14", src: "sa-boe", lang: "ar", note: "One-year grace period to 14 Sept 2024." }),
      L({ title: "PDPL Implementing Regulations and Personal Data Transfer Regulations", short: "PDPL Regulations", number: "SDAIA", kind: "regulation", enacted: "2023-09-07", effective: "2023-09-14", src: "sa-sdaia" })
    ],
    regulators: [{ name: "Saudi Data & AI Authority (SDAIA)", url: "https://sdaia.gov.sa/", complaint: "https://dgp.sdaia.gov.sa/", powers: "Competent authority; registration, breach reporting, investigations, fines (criminal cases referred to the Public Prosecution)." }],
    topics: {
      scope: T("Processing in the Kingdom and processing of residents' data from abroad; excludes purely personal/family use.", "sa-boe", "Art. 2"),
      lawfulBasis: T("Consent, or: actual interest of the data subject, legal/contractual requirement, public-entity purposes, or legitimate interest (not for sensitive data).", "sa-boe", "Art. 5–6"),
      notice: T("Make a privacy policy available before collection; inform data subjects of purposes, legal basis and recipients.", "sa-boe", "Art. 12–13"),
      rightsNote: T("Respond within 30 days (extendable in specified cases).", "sa-sdaia", "Implementing Regulations"),
      breach: T("Notify SDAIA within 72 hours of becoming aware where the breach may harm data or data subjects; notify affected data subjects without undue delay if harm is likely.", "sa-sdaia", "Implementing Regs Art. 24"),
      security: T("Necessary organisational, administrative and technical measures.", "sa-boe", "Art. 19"),
      vendors: T("Choose processors offering sufficient guarantees; controller remains responsible.", "sa-boe", "Art. 8"),
      dpia: T("Impact assessments required for processing of sensitive data, combining datasets, continuous monitoring, new technologies and other high-risk processing.", "sa-sdaia", "Implementing Regs"),
      dpo: T("DPO required for public entities, controllers whose core activity is regular and systematic monitoring, or large-scale sensitive-data processing.", "sa-sdaia", "Implementing Regs Art. 32"),
      transfers: T("Allowed to countries with adequate protection (SDAIA assessment) or with appropriate safeguards (standard contractual clauses, BCRs, certification); must not prejudice national security.", "sa-sdaia", "Transfer Regulations"),
      retention: T("Destroy data once the purpose ends, unless an exception applies.", "sa-boe", "Art. 18"),
      children: T("Consent from a legal guardian for persons lacking full legal capacity.", "sa-sdaia", "Implementing Regs"),
      sensitive: T("Sensitive data (racial/ethnic origin, religious belief, criminal record, biometric/genetic, health, credit data, etc.) subject to stricter conditions.", "sa-boe", "Art. 1"),
      tracking: null,
      registration: T("Certain controllers must register on the National Data Governance Platform (e.g. public entities, entities processing sensitive data as a main activity, and foreign controllers processing residents' data).", "sa-sdaia", "Registration rules"),
      representative: T("Foreign controllers processing residents' data must appoint a representative in the Kingdom.", "sa-sdaia", "Implementing Regs Art. 3"),
      penalties: T("Warning or fine up to SAR 5 million, doubled for repeat violations; disclosing or publishing sensitive data to harm the data subject or for personal benefit: up to 2 years' imprisonment and/or SAR 3 million.", "sa-boe", "Art. 35–36")
    },
    rights: ["info", "access", "port", "rectify", "erase", "withdraw", "complain"],
    q: { breach: "72 hours", fine: "SAR 5m (×2 repeat)", dpo: "Conditional", child: "Guardian consent", transfers: "Adequacy or safeguards", dsr: "30 days", basis: "Consent + 4 bases" },
    sector: [],
    timeline: [
      E("2023-09-14", "effective", "PDPL in force (with one-year grace period)", "sa-sdaia"),
      E("2024-09-14", "enforcement", "Grace period ends — full enforcement", "sa-sdaia")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Nigeria ───────────────────────── */
  ATLAS.J.push({
    id: "NG", name: "Nigeria", flag: "🇳🇬", iso: "NG", region: "Middle East & Africa", legalSystem: "Common law", currency: "NGN", status: "in-force",
    headline: "Nigeria Data Protection Act 2023 with the 2025 General Application and Implementation Directive (GAID); registration and DPO duties for 'major importance' controllers.",
    statusNote: "",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to controllers/processors domiciled, resident or operating in Nigeria, or processing in Nigeria.", "ng-ndpa", "s. 2(2)(a)–(b)"),
      reachText: T("Applies to processing of personal data of data subjects in Nigeria by controllers outside Nigeria.", "ng-ndpa", "s. 2(2)(c)") },
    laws: [
      L({ title: "Nigeria Data Protection Act", short: "NDPA", number: "Act No. 37 of 2023", enacted: "2023-06-12", effective: "2023-06-12", src: "ng-ndpa" }),
      L({ title: "General Application and Implementation Directive", short: "GAID 2025", number: "NDPC Directive", kind: "regulation", enacted: "2025-03-20", effective: "2025-03-20", src: "ng-ndpa", note: "The NDPC's directive on how to apply the Nigeria Data Protection Act 2023. It covers scope, registration and compliance audit returns for data controllers and processors of major importance, DPOs, lawful bases, impact assessments, breach notification, data subject rights and cross-border transfers, and it replaced the NDPR 2019. The official text gives no separate commencement date: the NDPR 2019 stops applying when the GAID is issued, and some duties have six months from issuance. Some secondary sources give 19 September 2025 as its effective date." }),
      L({ title: "Nigeria Data Protection Regulation 2019", short: "NDPR", number: "NITDA 2019", kind: "regulation", status: "in-force", enacted: "2019-01-25", effective: "2019-01-25", src: "ng-ndpa", note: "Continues where not inconsistent with the NDPA." })
    ],
    regulators: [{ name: "Nigeria Data Protection Commission (NDPC)", url: "https://ndpc.gov.ng/", complaint: "https://ndpc.gov.ng/", powers: "Registration, investigations, compliance orders, fines." }],
    topics: {
      scope: T("Domestic processing and processing of data subjects in Nigeria from abroad.", "ng-ndpa", "s. 2"),
      lawfulBasis: T("Consent, contract, legal obligation, vital interests, public interest or legitimate interests.", "ng-ndpa", "s. 25"),
      notice: T("Provide information on identity, purposes, recipients, retention and rights at collection.", "ng-ndpa", "s. 27"),
      rightsNote: T("No general statutory deadline for rights requests. Under the GAID grievance (SNAG) process, a complaint must be decided within 30 days or any shorter period the data subject sets.", "ng-gaid", "NDPA s. 34–38; GAID Art. 40"),
      breach: T("Notify the NDPC within 72 hours of becoming aware where the breach is likely to risk rights; notify data subjects immediately where high risk.", "ng-ndpa", "s. 40"),
      security: T("Appropriate technical and organisational measures.", "ng-ndpa", "s. 39"),
      vendors: T("Processors bound by contract and the same obligations.", "ng-ndpa", "s. 29"),
      dpia: T("DPIA required where processing is likely to result in high risk.", "ng-ndpa", "s. 28"),
      dpo: T("Controllers of major importance must designate a DPO.", "ng-ndpa", "s. 32"),
      transfers: T("Permitted where the recipient is subject to adequate law, BCRs, contractual clauses, codes or certification — or on listed derogations (consent, contract, etc.).", "ng-ndpa", "s. 41–43"),
      retention: T("Keep no longer than necessary.", "ng-ndpa", "s. 24(1)(d)"),
      children: T("A child is anyone under 18 — parental or guardian consent with age verification.", "ng-ndpa", "s. 31"),
      sensitive: T("Sensitive data processed only under specified conditions (explicit consent, employment law, etc.).", "ng-ndpa", "s. 30"),
      tracking: null,
      registration: T("Controllers/processors of major importance must register with the NDPC and pay fees (GAID tiers: ultra-high, extra-high, ordinary-high).", "ng-ndpa", "s. 44; GAID"),
      representative: null,
      penalties: T("Higher of ₦10 million or 2% of annual gross revenue for controllers of major importance; ₦2 million or 2% for others.", "ng-ndpa", "s. 48")
    },
    rights: ["info", "access", "rectify", "erase", "restrict", "port", "object", "adm", "withdraw", "complain"],
    q: { breach: "72 hours", fine: "₦10m or 2% revenue", dpo: "Major-importance only", child: "18", transfers: "Adequacy or safeguards", dsr: "Without undue delay", basis: "6 lawful bases" },
    sector: [],
    timeline: [
      E("2019-01-25", "rules", "Nigeria Data Protection Regulation (NDPR) issued", "ng-ndpa"),
      E("2023-06-12", "enacted", "Nigeria Data Protection Act signed into law", "ng-ndpa"),
      E("2025-03-20", "rules", "GAID 2025 issued by the NDPC; it replaces the NDPR 2019", "ng-ndpa", "Some duties have six months from issuance.")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── Kenya ───────────────────────── */
  ATLAS.J.push({
    id: "KE", name: "Kenya", flag: "🇰🇪", iso: "KE", region: "Middle East & Africa", legalSystem: "Common law", currency: "KES", status: "in-force",
    headline: "Data Protection Act 2019 with mandatory registration, DPIAs filed with the regulator, and localisation for 'strategic interest' processing.",
    statusNote: "",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to controllers/processors established or resident in Kenya.", "ke-dpa", "s. 4(b)(i)"),
      reachText: T("Applies to controllers/processors outside Kenya processing personal data of data subjects located in Kenya.", "ke-dpa", "s. 4(b)(ii)") },
    laws: [
      L({ title: "Data Protection Act, 2019", short: "Kenya DPA", number: "No. 24 of 2019", enacted: "2019-11-08", effective: "2019-11-25", src: "ke-dpa" }),
      L({ title: "Data Protection (General), (Registration) and (Complaints Handling) Regulations", short: "DP Regulations 2021", number: "Legal Notices 263–265 of 2021", kind: "regulation", enacted: "2021-12-07", effective: "2022-01-14", src: "ke-genregs", note: "General (LN 263) and Complaints (LN 264) Regulations from 14 Jan 2022; Registration Regulations (LN 265) from 14 July 2022." })
    ],
    regulators: [{ name: "Office of the Data Protection Commissioner (ODPC)", url: "https://www.odpc.go.ke/", complaint: "https://www.odpc.go.ke/", powers: "Registration, complaints, enforcement and penalty notices." }],
    topics: {
      scope: T("Domestic controllers/processors and foreign ones processing data of people in Kenya.", "ke-dpa", "s. 4"),
      lawfulBasis: T("Consent, or necessity for contract, legal obligation, vital interests, public interest, legitimate interests or research.", "ke-dpa", "s. 30"),
      notice: T("Inform data subjects of rights, purpose, recipients, safeguards and transfers before collection.", "ke-dpa", "s. 29"),
      rightsNote: T("Access requests must be answered within 7 days.", "ke-genregs", "General Regulations reg. 9(4)"),
      breach: T("Notify the Data Commissioner within 72 hours where there is a real risk of harm; notify data subjects within a reasonably practical period.", "ke-dpa", "s. 43"),
      security: T("Appropriate technical and organisational measures.", "ke-dpa", "s. 41"),
      vendors: T("Processors bound by written contract.", "ke-dpa", "s. 42"),
      dpia: T("DPIA required for likely high-risk processing; submit to the Data Commissioner 60 days before processing.", "ke-dpa", "s. 31"),
      dpo: T("DPO required where core activities involve regular and systematic monitoring, large-scale sensitive data, or for public bodies; optional otherwise.", "ke-dpa", "s. 24"),
      transfers: T("Transfer only with proof of appropriate safeguards or adequacy, consent (for sensitive data), or necessity. Processing for 'strategic interests of the state' must happen in Kenya.", "ke-dpa", "s. 48–50; General Regs reg. 26"),
      retention: T("Retain only as long as reasonably necessary.", "ke-dpa", "s. 39"),
      children: T("Processing children's data requires parent or guardian consent and age verification.", "ke-dpa", "s. 33"),
      sensitive: T("Sensitive data (race, health, ethnic origin, belief, genetic, biometric, property, marital status, sex life) only under specified conditions.", "ke-dpa", "s. 44–46"),
      tracking: T("Commercial use of personal data for direct marketing requires consent or an opt-out mechanism.", "ke-dpa", "s. 37"),
      registration: T("Controllers and processors above turnover/staff thresholds, and those in listed sectors, must register with the ODPC.", "ke-odpc", "Registration Regulations 2021"),
      representative: null,
      penalties: T("Up to KES 5 million or 1% of the previous year's annual turnover, whichever is lower.", "ke-dpa", "s. 63")
    },
    rights: ["info", "access", "object", "rectify", "erase", "port", "adm", "complain"],
    q: { breach: "72 hours", fine: "KES 5m or 1% (lower)", dpo: "Conditional", child: "Parental consent", transfers: "Safeguards + localisation", dsr: "Short (per regulations)", basis: "Consent + 6 bases" },
    sector: [],
    timeline: [
      E("2019-11-25", "effective", "Data Protection Act commences", "ke-dpa"),
      E("2022-01-14", "rules", "General and Complaints Handling Regulations in force", "ke-genregs"),
      E("2022-07-14", "rules", "Registration Regulations in force — controllers/processors must register", "ke-odpc")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── South Africa ───────────────────────── */
  ATLAS.J.push({
    id: "ZA", name: "South Africa", flag: "🇿🇦", iso: "ZA", region: "Middle East & Africa", legalSystem: "Mixed (civil/common)", currency: "ZAR", status: "in-force",
    headline: "POPIA — eight conditions for lawful processing, registered Information Officers, opt-in electronic direct marketing.",
    statusNote: "",
    app: { kind: "general", reach: "check",
      estab: T("Applies to responsible parties domiciled in South Africa.", "za-popia", "s. 3(1)(b)(i)"),
      reachText: T("Foreign parties are covered only if they use automated or non-automated means in South Africa (beyond mere forwarding) — targeting alone may not trigger POPIA; assess case by case.", "za-popia", "s. 3(1)(b)(ii)") },
    laws: [
      L({ title: "Protection of Personal Information Act", short: "POPIA", number: "Act 4 of 2013", enacted: "2013-11-26", effective: "2020-07-01", src: "za-popia", note: "Enforcement from 1 July 2021." }),
      L({ title: "Regulations relating to the Protection of Personal Information (amended 2025)", short: "POPIA Regulations", number: "GN R1383 (2018), as amended", kind: "regulation", enacted: "2018-12-14", effective: "2018-12-14", src: "za-ir" })
    ],
    regulators: [{ name: "Information Regulator", url: "https://inforegulator.org.za/", complaint: "https://inforegulator.org.za/", powers: "Investigations, enforcement notices, administrative fines; also oversees PAIA." }],
    topics: {
      scope: T("Responsible parties domiciled in South Africa, or using means in South Africa.", "za-popia", "s. 3"),
      lawfulBasis: T("Eight conditions for lawful processing; justification grounds include consent, contract, legal obligation, legitimate interest of the data subject, responsible party or third party.", "za-popia", "s. 4, 11"),
      notice: T("Section 18 notification at collection (source, purpose, mandatory/voluntary, consequences, transfers, rights).", "za-popia", "s. 18"),
      rightsNote: T("Access requests follow PAIA procedures (generally 30 days); organisations must keep a PAIA manual.", "za-popia", "s. 23–25"),
      breach: T("Notify the Information Regulator and data subjects as soon as reasonably possible; reporting via the Regulator's eServices portal is mandatory from April 2025.", "za-popia", "s. 22"),
      security: T("Secure the integrity and confidentiality of personal information.", "za-popia", "s. 19"),
      vendors: T("Operators process only with knowledge/authorisation under a written contract.", "za-popia", "s. 20–21"),
      dpia: T("The Information Officer must ensure a personal information impact assessment is done.", "za-ir", "Regulations reg. 4"),
      dpo: T("Every body has an Information Officer (the head of the organisation by default) who must be registered with the Regulator; deputies may be designated.", "za-popia", "s. 55–56"),
      transfers: T("Transfers allowed only if the recipient is bound by adequate law, BCRs or agreement, or with consent, contract necessity or for the data subject's benefit.", "za-popia", "s. 72"),
      retention: T("Retain no longer than necessary, then destroy, delete or de-identify.", "za-popia", "s. 14"),
      children: T("Processing children's (under 18) information is prohibited unless a competent person consents or another section 35 exception applies.", "za-popia", "s. 34–35"),
      sensitive: T("Special personal information (religion, race, health, sex life, biometrics, criminal behaviour, etc.) is prohibited unless a section 27 exception applies.", "za-popia", "s. 26–27"),
      tracking: T("Electronic direct marketing to non-customers needs opt-in consent; existing customers may be marketed similar products with an opt-out.", "za-popia", "s. 69"),
      registration: T("Information Officers must be registered with the Information Regulator.", "za-ir", "s. 55"),
      representative: null,
      penalties: T("Administrative fines up to R10 million; certain offences carry up to 10 years' imprisonment.", "za-popia", "s. 107, 109")
    },
    rights: ["info", "access", "rectify", "erase", "object", "adm", "complain"],
    q: { breach: "As soon as reasonably possible", fine: "R10m + imprisonment", dpo: "Yes (Information Officer)", child: "18", transfers: "Adequacy · BCRs · agreements", dsr: "30 days (PAIA)", basis: "8 conditions" },
    sector: [],
    timeline: [
      E("2020-07-01", "effective", "POPIA substantive provisions commence", "za-popia"),
      E("2021-07-01", "enforcement", "Grace period ends — enforcement begins", "za-ir"),
      E("2025-04-01", "guidance", "Breach reporting via eServices portal becomes mandatory", "za-ir"),
      E("2025-04-17", "rules", "Amended POPIA Regulations published (GN 6126): complaints, Information Officer duties, opt-out is not consent for electronic direct marketing", "za-regs-2025")
    ],
    related: [],
    review: DRAFT()
  });

  /* ───────────────────────── China ───────────────────────── */
  ATLAS.J.push({
    id: "CN", name: "China (mainland)", flag: "🇨🇳", iso: "CN", region: "Asia-Pacific", legalSystem: "Civil law (socialist)", currency: "CNY", status: "in-force",
    headline: "PIPL + Data Security Law + Cybersecurity Law: separate consent, three cross-border routes (assessment, standard contract, certification) and localisation for CIIOs.",
    statusNote: "Treated separately: data-security and cross-border rules are layered across several laws and CAC measures, several of them new in 2025–2026.",
    app: { kind: "general", reach: "yes",
      estab: T("Applies to processing of personal information of natural persons within China.", "cn-npc", "PIPL Art. 3(1)"),
      reachText: T("Applies outside China where the purpose is to provide products/services to individuals in China or to analyse/assess their behaviour.", "cn-npc", "PIPL Art. 3(2)") },
    laws: [
      L({ title: "Personal Information Protection Law", short: "PIPL", number: "Order No. 91 (2021)", enacted: "2021-08-20", effective: "2021-11-01", src: "cn-npc", lang: "zh" }),
      L({ title: "Data Security Law", short: "DSL", number: "Order No. 84 (2021)", enacted: "2021-06-10", effective: "2021-09-01", src: "cn-npc", lang: "zh", note: "China's framework law on data security. It sets up data classification and grading, gives stricter protection to 'important data' and 'core data', makes organisations that handle data run a data-security management system, and bars giving data stored in China to foreign courts or law-enforcement bodies without Chinese government approval." }),
      L({ title: "Cybersecurity Law (amended)", short: "CSL", number: "Order No. 53 (2016), amended 28 Oct 2025", enacted: "2016-11-07", effective: "2017-06-01", src: "cn-npc", lang: "zh", note: "Amendments effective 1 Jan 2026: fines up to RMB 10m for entities and RMB 1m for responsible individuals in particularly serious cases." }),
      L({ title: "Network Data Security Management Regulations", short: "NDSMR", number: "State Council Decree No. 790", kind: "regulation", enacted: "2024-09-24", effective: "2025-01-01", src: "cn-cac", lang: "zh" }),
      L({ title: "Provisions on Promoting and Regulating Cross-Border Data Flows", short: "CBDF Provisions", number: "CAC Order No. 16", kind: "regulation", enacted: "2024-03-22", effective: "2024-03-22", src: "cn-cac", lang: "zh", note: "CAC rules that ease the PIPL's cross-border transfer requirements. Several common transfers need no security assessment, standard contract or certification: for example, transfers needed to perform a contract with the individual, for cross-border HR management or in an emergency, and, for operators that aren't critical information infrastructure operators, non-sensitive personal information of fewer than 100,000 people a year. A security assessment is needed above 1 million people's personal information, or 10,000 people's sensitive personal information, a year." })
    ],
    regulators: [
      { name: "Cyberspace Administration of China (CAC)", url: "https://www.cac.gov.cn/", complaint: "https://www.12377.cn/", powers: "Lead regulator: security assessments, standard-contract filings, investigations, penalties." },
      { name: "Sector regulators (MIIT, MPS, SAMR, etc.)", url: "https://www.miit.gov.cn/", complaint: null, powers: "Enforcement within their sectors (e.g. apps, telecoms)." }
    ],
    topics: {
      scope: T("Processing in China and extraterritorial processing to serve or analyse individuals in China.", "cn-npc", "PIPL Art. 3"),
      lawfulBasis: T("Consent — separate consent for sensitive PI, third-party provision, public disclosure and cross-border transfer — or six other grounds (contract/HR management, legal duties, emergencies, news reporting, publicly disclosed data). No legitimate-interests basis.", "cn-npc", "PIPL Art. 13–14, 23, 29, 39"),
      notice: T("Notify identity, purposes, methods, categories, retention and how to exercise rights before processing.", "cn-npc", "PIPL Art. 17"),
      rightsNote: T("Establish convenient mechanisms to handle requests and respond in a timely manner; explain reasons for refusal.", "cn-npc", "PIPL Art. 44–50"),
      breach: T("Take remedial measures immediately and notify the authorities and affected individuals (PIPL Art. 57). Under the Cybersecurity Incident Reporting Measures (from 1 Nov 2025), 'relatively major' or worse incidents must be reported within 1 hour (critical infrastructure operators), 2 hours (government bodies) or 4 hours (other network operators, to the provincial CAC).", "cn-cac-incident", "Incident Reporting Measures"),
      security: T("Internal management systems, classification, encryption/de-identification, access controls, training, incident plans; multi-level protection scheme (MLPS).", "cn-npc", "PIPL Art. 51"),
      vendors: T("Entrusted processing agreements specifying purpose, period, method, categories and protection measures; supervise the trustee.", "cn-npc", "PIPL Art. 21"),
      dpia: T("PI protection impact assessment before processing sensitive PI, automated decision-making, entrusting/providing/publicly disclosing PI, and cross-border transfer. Regular compliance audits under 2025 measures.", "cn-npc", "PIPL Art. 54–56"),
      dpo: T("A personal information protection officer is required once processing reaches the CAC threshold (1 million individuals).", "cn-npc", "PIPL Art. 52"),
      transfers: T("Cross-border transfer needs one route — CAC security assessment (CIIOs; large volumes), CAC standard contract (filed), or certification — plus separate consent and a PIPIA. 2024 provisions exempt many transfers (contract necessity, HR, small volumes under 100,000 people per year).", "cn-cac", "PIPL Art. 38–40; CBDF Provisions"),
      retention: T("Retain for the shortest period necessary to achieve the purpose.", "cn-npc", "PIPL Art. 19"),
      children: T("Personal information of children under 14 is sensitive PI: parental consent and dedicated processing rules.", "cn-npc", "PIPL Art. 28, 31"),
      sensitive: T("Sensitive PI (biometrics, religious beliefs, specific identity, medical health, financial accounts, whereabouts, minors' data) needs a specific purpose, necessity, strict protection and separate consent.", "cn-npc", "PIPL Art. 28–29"),
      tracking: T("Personalised recommendations must offer a non-personalised option or easy refusal; algorithm-recommendation provisions add filing duties.", "cn-npc", "PIPL Art. 24"),
      registration: T("Standard-contract filings and security-assessment applications with the provincial CAC; algorithm filings for recommendation services.", "cn-cac", "CBDF Provisions"),
      representative: T("Overseas processors caught by Art. 3(2) must set up a dedicated entity or designate a representative in China and report details to authorities.", "cn-npc", "PIPL Art. 53"),
      penalties: T("Serious violations: up to RMB 50 million or 5% of prior-year turnover, business suspension or licence revocation; personal fines for responsible managers.", "cn-npc", "PIPL Art. 66")
    },
    rights: ["info", "access", "port", "rectify", "erase", "object", "adm", "withdraw"],
    q: { breach: "Immediately (hours for major)", fine: "RMB 50m or 5%", dpo: "Above 1M individuals", child: "14", transfers: "Assessment · SCC · certification", dsr: "Timely", basis: "Consent + 6 grounds" },
    sector: [
      { when: { data: ["financial", "health", "biometric", "location"] }, title: "Data localisation & important data", text: "CIIOs and processors above CAC volume thresholds must store personal information in China; 'important data' requires risk assessments and cross-border security assessment.", src: "cn-npc", pin: "PIPL Art. 40; DSL Art. 31" }
    ],
    timeline: [
      E("2017-06-01", "effective", "Cybersecurity Law in force", "cn-npc"),
      E("2021-09-01", "effective", "Data Security Law in force", "cn-npc"),
      E("2021-11-01", "effective", "PIPL in force", "cn-npc"),
      E("2024-03-22", "rules", "Cross-border data flow provisions relax transfer requirements", "cn-cac"),
      E("2025-01-01", "effective", "Network Data Security Management Regulations take effect", "cn-cac"),
      E("2025-05-01", "effective", "PI protection compliance audit measures take effect", "cn-cac"),
      E("2025-11-01", "effective", "National Cybersecurity Incident Reporting Measures take effect (1/2/4-hour reporting)", "cn-cac-incident"),
      E("2026-01-01", "amendment", "Cybersecurity Law amendments and PI cross-border certification measures (Order No. 20) take effect", "cn-cac-cert")
    ],
    related: [],
    review: DRAFT("2027-01-04")
  });
})();
