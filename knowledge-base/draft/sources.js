/*
 * Source registry — the "Source" entity of the data model.
 * Tier 1 = primary law (gazettes, legislation portals, EUR-Lex)
 * Tier 2 = official guidance (regulators, ministries, commissions)
 * Tier 3 = curated trackers (discovery / coverage only, never the final rule)
 * Tier 4 = secondary commentary (leads only)
 *
 * `retrieved` and `sha256` are filled by the ingestion pipeline when the evidence
 * snapshot is captured. In this seed build they are null (= not yet captured).
 */
window.ATLAS = window.ATLAS || {};

ATLAS.TIERS = {
  1: { label: "Tier 1 · Primary law", short: "T1", desc: "Official gazettes, legislation portals, EUR-Lex, India Code. Used for legal text, effective dates and amendments." },
  2: { label: "Tier 2 · Official guidance", short: "T2", desc: "Regulators, ministries, the European Commission, EDPB, ICO, FTC. Used for interpretation and enforcement expectations." },
  3: { label: "Tier 3 · Curated tracker", short: "T3", desc: "UNCTAD, IAPP, OECD. Used for discovery and coverage gaps — never cited as the definitive rule." },
  4: { label: "Tier 4 · Secondary", short: "T4", desc: "Law-firm briefs, news, academic commentary, AI research output (e.g. Perplexity Sonar). Leads only." }
};

(function () {
  const S = (id, tier, publisher, title, url, type) =>
    ({ id, tier, publisher, title, url, type: type || (tier === 1 ? "legal-text" : tier === 2 ? "guidance" : "index"), retrieved: null, sha256: null });

  const list = [
    // ── European Union & Germany
    S("eu-gdpr", 1, "EUR-Lex (Publications Office of the EU)", "Regulation (EU) 2016/679 — General Data Protection Regulation", "https://eur-lex.europa.eu/eli/reg/2016/679/oj"),
    S("eu-eprivacy", 1, "EUR-Lex", "Directive 2002/58/EC — ePrivacy Directive", "https://eur-lex.europa.eu/eli/dir/2002/58/oj"),
    S("eu-edpb", 2, "European Data Protection Board", "EDPB guidelines, recommendations and binding decisions", "https://www.edpb.europa.eu/our-work-tools/general-guidance/guidelines-recommendations-best-practices_en"),
    S("eu-adequacy", 2, "European Commission", "Adequacy decisions", "https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en"),
    S("eu-dsa", 1, "EUR-Lex", "Regulation (EU) 2022/2065 — Digital Services Act", "https://eur-lex.europa.eu/eli/reg/2022/2065/oj"),
    S("eu-aiact", 1, "EUR-Lex", "Regulation (EU) 2024/1689 — Artificial Intelligence Act", "https://eur-lex.europa.eu/eli/reg/2024/1689/oj"),
    S("eu-procreg", 1, "EUR-Lex", "Regulation (EU) 2025/2518 — additional procedural rules for GDPR enforcement", "https://eur-lex.europa.eu/eli/reg/2025/2518/oj/eng"),
    S("eu-dpf-appeal", 1, "Official Journal of the EU", "Appeal C-703/25 P (Latombe v Commission) — notice", "https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng"),
    S("eu-omnibus-oeil", 2, "European Parliament Legislative Observatory", "Digital Omnibus — procedure 2025/0360(COD)", "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360(COD)"),
    S("eu-uk-adequacy-2025", 2, "European Commission", "Press release IP/25/3059 — renewal of UK adequacy decisions", "https://europa.eu/newsroom/ecpc-failover/pdf/ip-25-3059_en.pdf"),
    S("eu-commission-dp", 2, "European Commission", "Data protection — policy and legislative proposals", "https://commission.europa.eu/law/law-topic/data-protection_en"),
    S("de-bdsg", 1, "Federal Ministry of Justice (gesetze-im-internet.de)", "Bundesdatenschutzgesetz (BDSG) — Federal Data Protection Act", "https://www.gesetze-im-internet.de/bdsg_2018/"),
    S("de-tdddg", 1, "Federal Ministry of Justice (gesetze-im-internet.de)", "TDDDG (formerly TTDSG) — Telecommunications Digital Services Data Protection Act", "https://www.gesetze-im-internet.de/ttdsg/"),
    S("de-bfdi", 2, "BfDI", "Federal Commissioner for Data Protection and Freedom of Information", "https://www.bfdi.bund.de/"),

    // ── United Kingdom
    S("uk-gdpr", 1, "legislation.gov.uk", "UK GDPR (retained Regulation (EU) 2016/679, as amended)", "https://www.legislation.gov.uk/eur/2016/679/contents"),
    S("uk-dpa", 1, "legislation.gov.uk", "Data Protection Act 2018 (c. 12)", "https://www.legislation.gov.uk/ukpga/2018/12/contents"),
    S("uk-duaa", 1, "legislation.gov.uk", "Data (Use and Access) Act 2025 (c. 18)", "https://www.legislation.gov.uk/ukpga/2025/18/contents"),
    S("uk-pecr", 1, "legislation.gov.uk", "Privacy and Electronic Communications (EC Directive) Regulations 2003", "https://www.legislation.gov.uk/uksi/2003/2426/contents"),
    S("uk-duaa-plan", 2, "GOV.UK (DSIT)", "Data (Use and Access) Act 2025: plans for commencement", "https://www.gov.uk/guidance/data-use-and-access-act-2025-plans-for-commencement"),
    S("uk-ico", 2, "Information Commissioner's Office", "ICO guidance for organisations", "https://ico.org.uk/for-organisations/"),

    // ── India
    S("in-dpdp", 1, "Ministry of Electronics & IT (MeitY)", "Digital Personal Data Protection Act, 2023 (No. 22 of 2023) and DPDP Rules, 2025", "https://www.meity.gov.in/data-protection-framework"),
    S("in-indiacode", 1, "India Code (Legislative Department)", "India Code — central Acts repository", "https://www.indiacode.nic.in/"),
    S("in-gazette", 1, "Gazette of India", "e-Gazette of India — notifications of DPDP Rules, 2025", "https://egazette.gov.in/"),
    S("in-dpdp-rdo-2026", 1, "Gazette of India (copy on dpbi.gov.in)", "Digital Personal Data Protection (Removal of Difficulties) Order, 2026 — S.O. 5458(E)", "https://dpbi.gov.in/wp-content/uploads/2026/11/1791395303509.pdf"),
    S("in-rbi", 2, "Reserve Bank of India", "RBI directions incl. storage of payment system data", "https://www.rbi.org.in/"),

    // ── United States (federal)
    S("us-ftc", 2, "Federal Trade Commission", "FTC privacy and security business guidance", "https://www.ftc.gov/business-guidance/privacy-security"),
    S("us-coppa", 1, "eCFR", "16 CFR Part 312 — Children's Online Privacy Protection Rule", "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312"),
    S("us-hipaa", 2, "U.S. Department of Health & Human Services", "HIPAA for professionals", "https://www.hhs.gov/hipaa/for-professionals/index.html"),
    S("us-hipaa-2026", 1, "Federal Register", "HIPAA Privacy Rule: Changes To Support Coordinated Care and Individual Engagement (91 FR 74848, 19 Nov 2026)", "https://www.federalregister.gov/documents/2026/11/19/2026-23429/hipaa-privacy-rule-changes-to-support-coordinated-care-and-individual-engagement-and-reduce"),
    S("us-glba", 2, "Federal Trade Commission", "Gramm-Leach-Bliley Act guidance", "https://www.ftc.gov/business-guidance/privacy-security/gramm-leach-bliley-act"),
    S("us-doj-dsp", 1, "eCFR", "28 CFR Part 202 — Access to U.S. sensitive personal data by countries of concern (DOJ Data Security Program)", "https://www.ecfr.gov/current/title-28/chapter-I/part-202"),

    // ── US states
    S("us-ca-ccpa", 1, "California Legislative Information", "California Consumer Privacy Act (Cal. Civ. Code § 1798.100 et seq.)", "https://leginfo.legislature.ca.gov/faces/codes_displayText.xhtml?division=3.&part=4.&lawCode=CIV&title=1.81.5"),
    S("us-ca-cppa", 2, "California Privacy Protection Agency", "CPPA regulations and enforcement", "https://cppa.ca.gov/regulations/"),
    S("us-ca-ag", 2, "California Attorney General", "CCPA overview", "https://oag.ca.gov/privacy/ccpa"),
    S("us-co-cpa", 2, "Colorado Attorney General", "Colorado Privacy Act — rules and guidance", "https://coag.gov/resources/colorado-privacy-act/"),
    S("us-va-cdpa", 1, "Virginia Law (Code of Virginia)", "Consumer Data Protection Act — Va. Code § 59.1-575 et seq.", "https://law.lis.virginia.gov/vacodefull/title59.1/chapter53/"),
    S("us-ct-ctdpa", 1, "Connecticut General Assembly", "Connecticut Data Privacy Act — Chapter 743jj", "https://www.cga.ct.gov/current/pub/chap_743jj.htm"),
    S("us-ct-ag", 2, "Connecticut Attorney General", "The Connecticut Data Privacy Act — guidance", "https://portal.ct.gov/ag/sections/privacy/the-connecticut-data-privacy-act"),
    S("us-ct-pa26-64", 1, "Connecticut General Assembly", "Public Act 26-64 (SB 4, 2026) — amends the Connecticut Data Privacy Act", "https://www.cga.ct.gov/2026/ACT/PA/PDF/2026PA-00064-R00SB-00004-PA.PDF"),
    S("us-tx-tdpsa", 1, "Texas Constitution and Statutes", "Texas Data Privacy and Security Act — Bus. & Com. Code ch. 541", "https://statutes.capitol.texas.gov/Docs/BC/htm/BC.541.htm"),
    S("us-tx-ag", 2, "Texas Attorney General", "Consumer privacy rights — TDPSA", "https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint/consumer-privacy-rights/texas-data-privacy-and-security-act"),

    // ── Canada
    S("ca-pipeda", 1, "Justice Laws Website", "Personal Information Protection and Electronic Documents Act (S.C. 2000, c. 5)", "https://laws-lois.justice.gc.ca/eng/acts/P-8.6/"),
    S("ca-opc", 2, "Office of the Privacy Commissioner of Canada", "OPC guidance for businesses", "https://www.priv.gc.ca/en/privacy-topics/"),
    S("ca-qc-law", 1, "LégisQuébec", "Act respecting the protection of personal information in the private sector (P-39.1), as amended by Law 25", "https://www.legisquebec.gouv.qc.ca/en/document/cs/P-39.1"),
    S("ca-qc-cai", 2, "Commission d'accès à l'information du Québec", "CAI guidance", "https://www.cai.gouv.qc.ca/"),

    // ── Brazil
    S("br-lgpd", 1, "Planalto (Presidency of Brazil)", "Lei Geral de Proteção de Dados — Law No. 13.709/2018", "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"),
    S("br-anpd", 2, "ANPD", "National Data Protection Authority — resolutions and guidance", "https://www.gov.br/anpd/pt-br"),

    // ── Japan, Korea, Singapore, Australia
    S("jp-appi", 1, "Personal Information Protection Commission (Japan)", "Act on the Protection of Personal Information (Act No. 57 of 2003) — laws and guidelines", "https://www.ppc.go.jp/en/legal/"),
    S("jp-ppc", 2, "Personal Information Protection Commission (Japan)", "PPC — English portal", "https://www.ppc.go.jp/en/"),
    S("kr-pipa", 1, "Korea Law Information Center", "Personal Information Protection Act", "https://www.law.go.kr/"),
    S("kr-pipc", 2, "Personal Information Protection Commission (Korea)", "PIPC — English portal", "https://www.pipc.go.kr/eng/"),
    S("sg-pdpa", 1, "Singapore Statutes Online", "Personal Data Protection Act 2012", "https://sso.agc.gov.sg/Act/PDPA2012"),
    S("sg-pdpc", 2, "Personal Data Protection Commission", "PDPC advisory guidelines", "https://www.pdpc.gov.sg/"),
    S("au-privacy", 1, "Federal Register of Legislation", "Privacy Act 1988 (Cth) — latest compilation", "https://www.legislation.gov.au/C2004A03712/latest/text"),
    S("au-oaic", 2, "Office of the Australian Information Commissioner", "OAIC guidance — APPs and Notifiable Data Breaches", "https://www.oaic.gov.au/privacy"),
    S("au-cop-code", 2, "Office of the Australian Information Commissioner", "Children's Online Privacy Code — registered Code, explanatory statement and timeline", "https://www.oaic.gov.au/privacy/privacy-registers/privacy-codes/childrens-online-privacy-code"),

    // ── Middle East
    S("ae-legislation", 1, "UAE Legislation portal", "Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data", "https://uaelegislation.gov.ae/"),
    S("ae-gov", 2, "UAE Government portal (u.ae)", "Data protection laws in the UAE", "https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws"),
    S("ae-adgm", 2, "ADGM Office of Data Protection", "ADGM Data Protection Regulations 2021", "https://www.adgm.com/operating-in-adgm/office-of-data-protection"),
    S("ae-difc", 2, "DIFC Commissioner of Data Protection", "DIFC Data Protection Law No. 5 of 2020", "https://www.difc.ae/"),
    S("sa-boe", 1, "Bureau of Experts at the Council of Ministers", "Personal Data Protection Law (Royal Decree M/19, amended by M/148)", "https://laws.boe.gov.sa/"),
    S("sa-sdaia", 2, "SDAIA / National Data Governance Platform", "PDPL implementing and transfer regulations, guidance", "https://dgp.sdaia.gov.sa/"),

    // ── Africa
    S("ng-ndpa", 1, "Nigeria Data Protection Commission", "Nigeria Data Protection Act 2023 and GAID 2025", "https://ndpc.gov.ng/"),
    S("ke-dpa", 1, "Kenya Law", "Data Protection Act, 2019 (No. 24 of 2019) and regulations", "https://new.kenyalaw.org/"),
    S("ke-odpc", 2, "Office of the Data Protection Commissioner", "ODPC guidance and registration", "https://www.odpc.go.ke/"),
    S("za-popia", 1, "South African Government", "Protection of Personal Information Act 4 of 2013", "https://www.gov.za/documents/protection-personal-information-act"),
    S("za-ir", 2, "Information Regulator (South Africa)", "Information Regulator — guidance and eServices portal", "https://inforegulator.org.za/"),

    // ── China
    S("cn-npc", 1, "National People's Congress", "Personal Information Protection Law; Data Security Law; Cybersecurity Law", "http://www.npc.gov.cn/"),
    S("cn-cac", 2, "Cyberspace Administration of China", "CAC regulations, measures and cross-border data guidance", "https://www.cac.gov.cn/"),

    // ── Added in the Dec 2026 source-check pass
    S("jp-ppc-2026", 2, "Personal Information Protection Commission (Japan)", "PPC press release — APPI amendment Act promulgated (17 July 2026)", "https://www.ppc.go.jp/news/press/2026/260717/"),
    S("kr-pipa-2026", 2, "Korea Policy Briefing (korea.kr)", "PIPA amendment — fines up to 10% for aggravated cases (in force 11 Sept 2026)", "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156781112"),
    S("cn-cac-incident", 2, "Cyberspace Administration of China", "National Cybersecurity Incident Reporting Measures (effective 1 Nov 2025)", "https://www.cac.gov.cn/2025-09/15/c_1759583017717009.htm"),
    S("cn-cac-cert", 2, "Cyberspace Administration of China", "Measures for Certification of Personal Information Outbound Transfer (Order No. 20)", "https://www.cac.gov.cn/2025-10/17/c_1762449728518762.htm"),
    S("us-ca-sb446", 1, "California Legislative Information", "SB 446 (Ch. 319, Stats. 2025) — data breach notification within 30 days", "https://leginfo.legislature.ca.gov/faces/billStatusClient.xhtml?bill_id=202520260SB446"),
    S("us-ca-cpi", 2, "California Privacy Protection Agency", "CCPA monetary threshold and fine CPI adjustments", "https://www.cppa.ca.gov/regulations/cpi_adjustment.html"),
    S("us-va-sb854", 1, "Virginia Law", "Va. Code §59.1-577.1 — social media use by minors (SB 854, 2025)", "https://law.lis.virginia.gov/vacode/title59.1/chapter53/section59.1-577.1/"),
    S("us-secure-data", 1, "GovInfo", "H.R. 8413 — SECURE Data Act (introduced 2026)", "https://www.govinfo.gov/app/details/BILLS-119hr8413ih"),
    S("ca-c36", 1, "Parliament of Canada (LEGISinfo)", "Bill C-36 — Protecting Privacy and Consumer Data Act", "https://www.parl.ca/legisinfo/en/bill/45-1/c-36"),
    S("br-eca", 1, "Planalto (Presidency of Brazil)", "Law No. 15.211/2025 — Digital Statute of Children and Adolescents (ECA Digital)", "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm"),
    S("br-15352", 1, "Planalto (Presidency of Brazil)", "Law No. 15.352/2026 — ANPD as a special regulatory agency", "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15352.htm"),
    S("ng-gaid", 1, "Nigeria Data Protection Commission", "General Application and Implementation Directive 2025 (NDPC/NDP ACT-GAID/01/2025)", "https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf"),
    S("ke-genregs", 1, "Office of the Data Protection Commissioner", "Data Protection (General) Regulations, 2021 (LN 263 of 2021)", "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf"),
    S("za-regs-2025", 1, "Government Gazette (South Africa)", "GN 6126, Gazette 52523 — amended POPIA Regulations (17 Apr 2025)", "https://www.gov.za/sites/default/files/gcis_document/202504/52523gon6126.pdf"),

    // ── Tier 3 trackers / reference frameworks
    S("t3-unctad", 3, "UNCTAD", "Data Protection and Privacy Legislation Worldwide", "https://unctad.org/page/data-protection-and-privacy-legislation-worldwide"),
    S("t3-iapp", 3, "IAPP", "Global Privacy Law and DPA Directory", "https://iapp.org/resources/global-privacy-directory/"),
    S("t3-oecd", 3, "OECD", "OECD Privacy Guidelines", "https://www.oecd.org/en/topics/sub-issues/privacy-and-data-protection.html"),
    S("t3-nist", 3, "NIST", "NIST Privacy Framework (internal risk-management reference)", "https://www.nist.gov/privacy-framework"),

    // ── Tier 4 secondary
    S("t4-dlapiper", 4, "DLA Piper", "Data Protection Laws of the World", "https://www.dlapiperdataprotection.com/"),
    S("t4-ai-research", 4, "AI research pipeline (Perplexity Sonar / deep-research agents)", "Change-detection leads — require human verification against Tier 1", "#/method", "lead")
  ];

  ATLAS.SOURCES = Object.fromEntries(list.map(s => [s.id, s]));
})();
