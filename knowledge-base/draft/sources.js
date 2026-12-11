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

    // ── Switzerland
    S("ch-fadp", 1, "Swiss Federal Chancellery (Fedlex)", "Federal Act on Data Protection (FADP), SR 235.1 (English translation, status 7 July 2025)", "https://www.fedlex.admin.ch/eli/cc/2022/491/en"),
    S("ch-dpo", 1, "Swiss Federal Chancellery (Fedlex)", "Ordinance on Data Protection (DPO), SR 235.11 (English translation, status 1 December 2025)", "https://www.fedlex.admin.ch/eli/cc/2022/568/en"),
    S("ch-tca", 1, "Swiss Federal Chancellery (Fedlex)", "Telecommunications Act (TCA), SR 784.10 (English translation, status 1 June 2026)", "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/1997/2187_2187_2187/20260601/en/html/fedlex-data-admin-ch-eli-cc-1997-2187_2187_2187-20260601-en-html.html"),
    S("ch-uca", 1, "Swiss Federal Chancellery (Fedlex)", "Federal Act on Unfair Competition (UCA), SR 241 (English translation, status 1 January 2025)", "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/1988/223_223_223/20250101/en/html/fedlex-data-admin-ch-eli-cc-1988-223_223_223-20250101-en-html.html"),
    S("ch-isa", 1, "Swiss Federal Chancellery (Fedlex)", "Bundesgesetz über die Informationssicherheit (Information Security Act, ISA), German text, status 1 October 2025", "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2022/232/20251001/de/html/fedlex-data-admin-ch-eli-cc-2022-232-20251001-de-html-2.html"),
    S("ch-fdpic-employer", 2, "Federal Data Protection and Information Commissioner (FDPIC)", "Data processing by the employer", "https://www.edoeb.admin.ch/en/data-processing-by-the-employer"),
    S("ch-dpf", 2, "Swiss Federal Council", "Swiss-US Data Privacy Framework: Certified US companies offer adequate protection for personal data (press release, 14 August 2024)", "https://www.admin.ch/en/nsb?id=102054"),
    S("ch-logging-2025", 2, "Swiss Federal Council", "Protokollierung bei der Bearbeitung von Personendaten durch den Bund: angepasste Regeln ab Dezember 2025 (press release, 29 October 2025)", "https://www.admin.ch/de/newnsb/B5LlOwhl-vy8"),
    S("ch-ai-2026", 2, "Swiss Federal Council", "Federal Council takes note of interim progress on AI regulation (press release, 28 October 2026)", "https://www.admin.ch/en/newnsb/s2TQiUUjrA5D"),
    S("ch-bj", 2, "Federal Office of Justice (FOJ)", "Datenschutz: dossier on data protection legislation", "https://www.bj.admin.ch/de/datenschutz"),
    // ── Türkiye (Turkey)
    S("tr-kvkk", 1, "Presidency of Legislation (mevzuat.gov.tr)", "Law No. 6698 on the Protection of Personal Data (Kişisel Verilerin Korunması Kanunu), consolidated Turkish text", "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6698&MevzuatTur=1&MevzuatTertip=5"),
    S("tr-tbmm-6698", 1, "Grand National Assembly of Türkiye (TBMM)", "Law No. 6698: legislative record (adopted 24 Mar 2016; Official Gazette 7 Apr 2016, No. 29677)", "https://www.tbmm.gov.tr/Yasama/Kanun/f72877c0-1377-037b-e050-007f01005610"),
    S("tr-7499", 1, "Official Gazette (Resmî Gazete)", "Law No. 7499 amending the Code of Criminal Procedure and certain laws (Arts. 33–36 amend Law 6698), RG 12 Mar 2024, No. 32487", "https://www.resmigazete.gov.tr/eskiler/2024/03/20240312-1.htm"),
    S("tr-transfer-reg", 1, "Official Gazette (Resmî Gazete)", "Regulation on the Procedures and Principles for the Transfer of Personal Data Abroad, RG 10 Jul 2024, No. 32598", "https://www.resmigazete.gov.tr/eskiler/2024/07/20240710-2.htm"),
    S("tr-registry-reg", 1, "Official Gazette (Resmî Gazete)", "Regulation on the Data Controllers' Registry (VERBİS), RG 30 Dec 2017, No. 30286", "https://www.resmigazete.gov.tr/eskiler/2017/12/20171230-7.htm"),
    S("tr-registry-reg-2019", 1, "Official Gazette (Resmî Gazete)", "Regulation amending the Regulation on the Data Controllers' Registry, RG 28 Apr 2019, No. 30758", "https://www.resmigazete.gov.tr/eskiler/2019/04/20190428-2.htm"),
    S("tr-deletion-reg", 1, "Official Gazette (Resmî Gazete)", "Regulation on the Deletion, Destruction or Anonymisation of Personal Data, RG 28 Oct 2017, No. 30224", "https://www.resmigazete.gov.tr/eskiler/2017/10/20171028-10.htm"),
    S("tr-rg-2023-1154", 1, "Official Gazette (Resmî Gazete)", "Issue of 25 Jul 2023, No. 32259: Personal Data Protection Board Decision 2023/1154 (VERBİS exemption criterion)", "https://www.resmigazete.gov.tr/eskiler/2023/07/20230725.htm"),
    S("tr-rg-2025-1572", 1, "Official Gazette (Resmî Gazete)", "Issue of 1 Oct 2025, No. 33034: Personal Data Protection Board Decision 2025/1572 of 4 Sep 2025 (VERBİS exemption)", "https://www.resmigazete.gov.tr/eskiler/2025/10/20251001.htm"),
    S("tr-ecommerce", 1, "Presidency of Legislation (mevzuat.gov.tr)", "Law No. 6563 on the Regulation of Electronic Commerce, consolidated Turkish text", "https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=6563&MevzuatTertip=5"),
    S("tr-banking", 1, "Presidency of Legislation (mevzuat.gov.tr)", "Banking Law No. 5411, consolidated Turkish text", "https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=5411&MevzuatTertip=5"),
    S("tr-tbmm-bill-3465", 1, "Grand National Assembly of Türkiye (TBMM)", "Bill 2/3465 amending Law No. 6698 (received 8 Jan 2026): bill record", "https://www.tbmm.gov.tr/Yasama/KanunTeklifi/90b549a1-3c01-4789-a768-019b9e131772"),
    S("tr-kvkk-breach", 2, "Personal Data Protection Authority (KVKK)", "Board Decision No. 2019/10 of 24 Jan 2019 on the procedures and principles of personal data breach notification", "https://www.kvkk.gov.tr/Icerik/6647/The-Board-Decision-No-2019-10-of-24-01-2019-about-Procedures-and-Principles-of-Personal-Data-Breach-Notification-"),
    S("tr-kvkk-fines", 2, "Personal Data Protection Authority (KVKK)", "Administrative fine amounts under Law No. 6698 (2026 revalued amounts)", "https://www.kvkk.gov.tr/Icerik/8145/6698-sayili-kisisel-verilerin-korunmasi-kanunu-kapsaminda-idari-para-cezasi-tutarlari"),
    S("tr-kvkk-verbis", 2, "Personal Data Protection Authority (KVKK)", "Public announcement on the VERBİS exemption criterion for controllers whose main activity is processing special-category data (Decision 2025/1572)", "https://www.kvkk.gov.tr/Icerik/8388/KAMUOYU-DUYURUSU"),
    S("tr-kvkk-verbis-2023", 2, "Personal Data Protection Authority (KVKK)", "Public announcement on the change to the VERBİS exemption criterion (Decision 2023/1154)", "https://www.kvkk.gov.tr/Icerik/7646/Kamuoyu-Duyurusu-Veri-Sorumlulari-Siciline-Kayit-Yukumlulugune-Iliskin-Istisna-Kriterinde-Degisiklik-Yapilmasi-Hakkinda-"),
    S("tr-kvkk-cookies", 2, "Personal Data Protection Authority (KVKK)", "Guide on Cookie Practices (Çerez Uygulamaları Hakkında Rehber)", "https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/fb193dbb-b159-4221-8a7b-3addc083d33f.pdf"),
    S("tr-kvkk-2026-347", 2, "Personal Data Protection Authority (KVKK)", "Public announcement on Board Principle Decision 2026/347 of 18 Feb 2026 (separate explicit-consent and notice texts)", "https://www.kvkk.gov.tr/Icerik/8710/veri-sorumlulari-tarafindan-acik-riza-ve-aydinlatma-metinlerinin-ayri-ayri-duzenlenmesi-gerektigi-hakkinda-kisisel-verileri-koruma-kurulunun-18-02-2026-tarihli-ve-2026-347-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu"),
    // ── Israel
    S("il-ppl", 1, "Knesset — National Legislation Database (open data service)", "Protection of Privacy Law, 5741-1981 — legislation record (published 11 Mar 1981; latest amendment published 14 Aug 2024)", "https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLaw(2000234)?$format=json"),
    S("il-ppl-consol", 2, "Knesset Constitution, Law and Justice Committee (legal advisers)", "Protection of Privacy Law, 5741-1981 — consolidated working text updated to 2 Apr 2024 (Hebrew)", "https://fs.knesset.gov.il/25/law/25_ls_bk_4300009.pdf"),
    S("il-amend13", 1, "Knesset", "Protection of Privacy Law (Amendment No. 13), 5784-2024 — text submitted for second and third reading, 24 Jul 2024 (Hebrew)", "https://fs.knesset.gov.il/25/law/25_ls2_4715568.pdf"),
    S("il-amend13-rec", 1, "Knesset — National Legislation Database (open data service)", "Protection of Privacy Law (Amendment No. 13), 5784-2024 — bill record (passed in third reading; Sefer HaChukim 3287, p. 1430, 14 Aug 2024)", "https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_Bill(2167975)?$format=json"),
    S("il-dsr", 1, "Knesset — National Legislation Database (open data service)", "Protection of Privacy (Data Security) Regulations, 5777-2017 — legislation record (Kovetz Takanot 7809, p. 1022, 8 May 2017)", "https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_Law(2067455)?$format=json"),
    S("il-transfer-regs", 1, "Knesset — National Legislation Database (open data service)", "Protection of Privacy (Transfer of Data to Databases Abroad) Regulations, 5761-2001 — legislation record (Kovetz Takanot 6113, p. 900, 2 Jul 2001)", "https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_Law(2129597)?$format=json"),
    S("il-eu-swd", 2, "European Commission (Council register copy)", "SWD(2024) 3 final — Country reports on the functioning of the adequacy decisions, chapter VII: State of Israel", "https://data.consilium.europa.eu/doc/document/ST-5454-2024-ADD-1/en/pdf"),
    S("il-eu-review", 2, "European Commission (Council register copy)", "COM(2024) 7 final — Report on the first review of the functioning of the adequacy decisions (15 Jan 2024)", "https://data.consilium.europa.eu/doc/document/ST-5454-2024-INIT/en/pdf"),
    S("il-eu-adequacy", 1, "EUR-Lex", "Commission Decision 2011/61/EU on the adequate protection of personal data by the State of Israel", "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011D0061"),
    // ── Mexico
    S("mx-lfpdppp", 1, "Diario Oficial de la Federación (DOF)", "Decree of 20 Mar 2025 issuing, among others, the Ley Federal de Protección de Datos Personales en Posesión de los Particulares (Art. Tercero) and reforming Art. 37(XV) of the Ley Orgánica de la Administración Pública Federal (Art. Cuarto)", "https://www.dof.gob.mx/nota_detalle.php?codigo=5752569&fecha=20/03/2025"),
    S("mx-dof-2025-11", 1, "Diario Oficial de la Federación (DOF)", "Decree of 14 Nov 2025 on aligning laws with the Código Nacional de Procedimientos Civiles y Familiares (Art. Trigésimo Octavo amends LFPDPPP Art. 4)", "https://www.dof.gob.mx/nota_detalle.php?codigo=5773097&fecha=14/11/2025"),
    S("mx-reg2011", 1, "Government of Mexico (gob.mx), Cámara de Diputados text", "Reglamento de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 21 Dec 2011)", "https://www.gob.mx/cms/uploads/attachment/file/724929/Reg._Ley_Fed._Protecc._Datos_Personales_21-12-2011.pdf"),
    S("mx-sabg", 2, "Secretaría Anticorrupción y Buen Gobierno", "Secretaría Anticorrupción y Buen Gobierno: official site", "https://www.gob.mx/buengobierno"),
    S("mx-sabg-fmf", 2, "Secretaría Anticorrupción y Buen Gobierno", "Communiqué No. 078 (12 Jul 2026): Federación Mexicana de Fútbol fined MXN 42.8 million over personal data in the FAN ID system", "https://www.gob.mx/buengobierno/prensa/buen-gobierno-sanciona-a-la-federacion-mexicana-de-futbol-con-42-8-millones-de-pesos-por-violaciones-a-la-proteccion-de-datos-personales"),
    S("mx-sabg-callcenters", 2, "Secretaría Anticorrupción y Buen Gobierno", "Communiqué No. 113 (24 Sep 2026): investigation into the alleged sale of 12.9 million records held by call centres", "https://www.gob.mx/buengobierno/prensa/buen-gobierno-investiga-presunta-venta-de-mas-de-12-9-millones-de-registros-con-datos-personales"),
    // ── Chile
    S("cl-21719", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 21.719 regulating the protection and processing of personal data and creating the Personal Data Protection Agency (consolidated, incl. Law 21.855)", "https://www.bcn.cl/leychile/navegar?idNorma=1209272"),
    S("cl-19628", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 19.628 on the Protection of Private Life (text in force until 14 Oct 2027)", "https://www.bcn.cl/leychile/navegar?idNorma=141599"),
    S("cl-21855", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 21.855 amending Law No. 21.719 (start date 15 Oct 2027; five-member Agency board)", "https://www.bcn.cl/leychile/navegar?idNorma=1230520"),
    S("cl-d662", 1, "Diario Oficial de la República de Chile", "Decree No. 662 of 2025 (Ministry of Finance): regulation on infringement-prevention (compliance) models under Art. 49 of Law 19.628", "https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/09/44546/01/2865940.pdf"),
    S("cl-21663", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 21.663, Cybersecurity Framework Law", "https://www.bcn.cl/leychile/navegar?idNorma=1202434"),
    S("cl-dfl21663", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "DFL No. 1-21.663 of 2024 (Ministry of the Interior): start dates of Law 21.663", "https://www.bcn.cl/leychile/navegar?idNorma=1209652"),
    S("cl-19496", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 19.496 on Consumer Rights Protection", "https://www.bcn.cl/leychile/navegar?idNorma=61438"),
    S("cl-20285", 1, "Biblioteca del Congreso Nacional (Ley Chile)", "Law No. 20.285 on Access to Public Information", "https://www.bcn.cl/leychile/navegar?idNorma=276363"),
    S("cl-cplt", 2, "Consejo para la Transparencia", "Personal data protection centre (current law and new law start date)", "https://www.consejotransparencia.cl/datos-personales/"),
    // ── Argentina
    S("ar-ley25326", 1, "InfoLEG (Ministerio de Justicia)", "Ley 25.326 de Protección de los Datos Personales (texto actualizado)", "https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm"),
    S("ar-dec1558", 1, "InfoLEG (Ministerio de Justicia)", "Decreto 1558/2001: reglamentación de la Ley 25.326", "https://servicios.infoleg.gob.ar/infolegInternet/anexos/70000-74999/70368/norma.htm"),
    S("ar-res4-2019", 1, "InfoLEG (Ministerio de Justicia)", "Resolución AAIP 4/2019: criterios orientadores e indicadores de mejores prácticas en la aplicación de la Ley 25.326", "https://servicios.infoleg.gob.ar/infolegInternet/anexos/315000-319999/318874/norma.htm"),
    S("ar-res14-2018", 1, "InfoLEG (Ministerio de Justicia)", "Resolución AAIP 14/2018: información a exhibir antes de recolectar datos y leyenda del órgano de control", "https://servicios.infoleg.gob.ar/infolegInternet/anexos/305000-309999/307621/norma.htm"),
    S("ar-res47-2018", 1, "Argentina.gob.ar (Normativa)", "Resolución AAIP 47/2018: medidas de seguridad recomendadas para el tratamiento y conservación de los datos personales", "https://www.argentina.gob.ar/normativa/nacional/resolución-47-2018-312662/texto"),
    S("ar-res255-2022", 1, "InfoLEG (Ministerio de Justicia)", "Resolución AAIP 255/2022: criterio orientador sobre datos genéticos", "https://servicios.infoleg.gob.ar/infolegInternet/anexos/375000-379999/376740/norma.htm"),
    S("ar-res126-2024", 1, "Argentina.gob.ar (Normativa)", "Resolución AAIP 126/2024: clasificación de infracciones y régimen de graduación de sanciones (Leyes 25.326 y 26.951), texto actualizado", "https://www.argentina.gob.ar/normativa/nacional/norma-399750/actualizacion"),
    S("ar-res188-2026", 1, "Argentina.gob.ar (Normativa)", "Resolución AAIP 188/2026: Cláusulas Contractuales Modelo del Comité del Convenio 108", "https://www.argentina.gob.ar/normativa/nacional/norma-432523/texto"),
    S("ar-disp60-2016", 1, "Argentina.gob.ar (Normativa)", "Disposición DNPDP 60-E/2016: cláusulas contractuales tipo y países con legislación adecuada", "https://www.argentina.gob.ar/normativa/nacional/267922/texto"),
    S("ar-res34-2019", 1, "Argentina.gob.ar (Normativa)", "Resolución AAIP 34/2019: lista de países con legislación adecuada (modifica Disp. 60/2016)", "https://www.argentina.gob.ar/normativa/nacional/norma-320275/texto"),
    S("ar-ley26951", 1, "Argentina.gob.ar (Normativa)", "Ley 26.951: Registro Nacional 'No Llame'", "https://www.argentina.gob.ar/normativa/nacional/233066/texto"),
    S("ar-ley27699", 1, "Argentina.gob.ar (Normativa)", "Ley 27.699: aprobación del Protocolo modificatorio del Convenio 108 (Convenio 108+)", "https://www.argentina.gob.ar/normativa/nacional/ley-27699-375738/texto"),
    S("ar-senado-644-25", 1, "Senado de la Nación Argentina", "Expediente S-644/25: Doñate, proyecto de ley de protección de datos personales", "https://www.senado.gob.ar/parlamentario/comisiones/verExp/644.25/S/PL"),
    S("ar-aaip-transfers", 2, "Agencia de Acceso a la Información Pública (AAIP)", "Transferencias internacionales de datos personales", "https://www.argentina.gob.ar/aaip/datospersonales/transferencias-internacionales"),
    S("ar-aaip-registro", 2, "Agencia de Acceso a la Información Pública (AAIP)", "Trámites ante el Registro Nacional de Bases de Datos Personales", "https://www.argentina.gob.ar/aaip/datospersonales/tramites"),
    S("ar-aaip-denuncia", 2, "Agencia de Acceso a la Información Pública (AAIP)", "Denunciar incumplimientos de la Ley de Protección de Datos Personales", "https://www.argentina.gob.ar/servicio/denunciar-incumplimientos-de-la-ley-de-proteccion-de-datos-personales"),
    S("ar-eu-adequacy", 2, "EFTA (EEA-Lex)", "Commission Decision 2003/490/EC of 30 June 2003 on the adequate protection of personal data in Argentina", "https://www.efta.int/eea-lex/32003d0490"),
    // ── Indonesia
    S("id-pdp", 1, "JDIH Kementerian Komunikasi dan Digital", "Law No. 27 of 2022 on Personal Data Protection (UU PDP), official copy with elucidation (LN 2022 No. 196, TLN 6820)", "https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undangundang%2Bnomor%2B27%2Btahun%2B2022"),
    S("id-pste", 1, "JDIH Kementerian Komunikasi dan Digital", "Government Regulation No. 71 of 2019 on the Implementation of Electronic Systems and Transactions (PP PSTE, LN 2019 No. 185)", "https://jdih.komdigi.go.id/produk_hukum/view/id/695/t/peraturan"),
    S("id-mk-151", 1, "Mahkamah Konstitusi Republik Indonesia (Constitutional Court)", "Decision No. 151/PUU-XXII/2024: review of Law 27/2022, Art. 53(1)(b)", "https://s.mkri.id/public/content/persidangan/putusan/putusan_mkri_12970_1753859809.pdf"),
    S("id-komdigi", 2, "Kementerian Komunikasi dan Digital (Komdigi)", "JDIH Komdigi: 2026 inventory of the ministry's legal products", "https://jdih.komdigi.go.id/produk_hukum/inventarisasi/2026"),
    // ── Vietnam
    S("vn-pdpl", 1, "Official Gazette of Viet Nam (Công báo)", "Law on Personal Data Protection No. 91/2025/QH15 (Công báo No. 971+972, 24 Jul 2025)", "https://congbao.chinhphu.vn/van-ban/luat-so-91-2025-qh15-45578.htm"),
    S("vn-decree356", 1, "Official Gazette of Viet Nam (Công báo)", "Decree No. 356/2025/ND-CP detailing certain articles and measures to implement the Law on Personal Data Protection (Công báo No. 18, 18 Jan 2026)", "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-356-2025-nd-cp-468371.htm"),
    S("vn-decree330", 1, "Government of Viet Nam legal documents portal (vanban.chinhphu.vn)", "Decree No. 330/2026/ND-CP on administrative penalties in cybersecurity and personal data protection", "https://vanban.chinhphu.vn/?pageid=27160&docid=219266"),
    S("vn-cyberlaw", 1, "Official Gazette of Viet Nam (Công báo)", "Law on Cybersecurity No. 116/2025/QH15 (Công báo No. 35, 21 Jan 2026)", "https://congbao.chinhphu.vn/van-ban/luat-so-116-2025-qh15-468678.htm"),
    S("vn-datalaw", 1, "Government of Viet Nam legal documents portal (vanban.chinhphu.vn)", "Law on Data No. 60/2024/QH15", "https://vanban.chinhphu.vn/?pageid=27160&docid=212488&classid=1&orggroupid=1"),
    S("vn-mps-778", 2, "Ministry of Public Security (copy published by Lâm Đồng Provincial Police)", "Decision No. 778/QĐ-BCA-A05 of 9 Feb 2026: administrative procedures for personal data protection", "https://congan.lamdong.gov.vn/UpLoaded/Files/pv01.phapche/2026/13.%20QD778%20-%20A05.pdf"),
    S("vn-mps", 2, "Ministry of Public Security", "Ministry of Public Security portal", "https://bocongan.gov.vn/"),
    // ── Philippines
    S("ph-dpa", 1, "Supreme Court of the Philippines E-Library", "Republic Act No. 10173 — Data Privacy Act of 2012", "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/50253"),
    S("ph-irr", 1, "Supreme Court of the Philippines E-Library", "Implementing Rules and Regulations of Republic Act No. 10173 (promulgated 24 Aug 2016)", "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/70735"),
    S("ph-npc-adv1801", 2, "National Privacy Commission (via Supreme Court E-Library, National Administrative Register)", "NPC Advisory No. 18-01 — Guidelines on Security Incident and Personal Data Breach Reportorial Requirements", "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/10/90575"),
    S("ph-npc-2204", 1, "Office of the National Administrative Register, UP Law Center", "NPC Circular No. 2022-04 — Registration of Personal Data Processing System, Notification Regarding Automated Decision-Making or Profiling, Designation of Data Protection Officer, and the NPC Seal of Registration", "https://naro.law.upd.edu.ph/issuances/58"),
    S("ph-npc-2304", 1, "Office of the National Administrative Register, UP Law Center", "NPC Circular No. 2023-04 — Guidelines on Consent", "https://naro.law.upd.edu.ph/issuances/1893"),
    S("ph-npc-2306", 1, "Office of the National Administrative Register, UP Law Center", "NPC Circular No. 2023-06 — Security of Personal Data in the Government and the Private Sector", "https://naro.law.upd.edu.ph/issuances/1911"),
    S("ph-npc-2201", 2, "National Privacy Commission", "NPC Circular No. 2022-01 — Guidelines on Administrative Fines (8 Aug 2022)", "https://privacy.gov.ph/wp-content/uploads/2022/08/NPC-CIRCULAR-NO.-2022-01-GUIDELINES-ON-ADMINISTRATIVE-FINES-dated-08-AUGUST-2022-w-SGD.pdf"),
    S("ph-npc-2601", 2, "National Privacy Commission", "NPC Circular No. 2026-01 — Updated Guidelines on the Conduct of Privacy Impact Assessment (24 Nov 2026)", "https://privacy.gov.ph/wp-content/uploads/2026/11/24-Nov-2026-Circular-Updated-Guidelines-on-the-Conduct-of-PIA-newspaper-pub.pdf"),
    S("ph-npc-2307", 1, "Office of the National Administrative Register, UP Law Center", "NPC Circular No. 2023-07 — Guidelines on Legitimate Interest", "https://naro.law.upd.edu.ph/issuances/2988"),
    // ── New Zealand
    S("nz-privacy-act", 1, "Parliamentary Counsel Office (legislation.govt.nz)", "Privacy Act 2020 (Public Act 2020 No 31) — latest version", "https://www.legislation.govt.nz/act/public/2020/0031/latest/LMS23223.html"),
    S("nz-bppc", 1, "Office of the Privacy Commissioner (issuing authority)", "Biometric Processing Privacy Code 2025 — consolidated, in force 1 May 2026", "https://www.privacy.org.nz/privacy-principles/codes-of-practice/biometric-processing-privacy-code-2025/biometric-processing-privacy-code-2025-in-force-1-may-2026/"),
    S("nz-gazette-bppc", 1, "New Zealand Gazette", "Biometric Processing Privacy Code 2025 — notice of issue (2025-sl4213)", "https://gazette.govt.nz/notice/id/2025-sl4213"),
    S("nz-opc", 2, "Office of the Privacy Commissioner", "Privacy principles (IPPs 1–13 and 3A)", "https://www.privacy.org.nz/privacy-principles/"),
    S("nz-opc-about", 2, "Office of the Privacy Commissioner", "What we do", "https://www.privacy.org.nz/about-us/what-we-do/"),
    S("nz-opc-overseas", 2, "Office of the Privacy Commissioner", "AskUs: Does the Privacy Act apply to organisations based overseas?", "https://www.privacy.org.nz/resources-and-learning/knowledge-base/view/154/"),
    S("nz-opc-ipp12", 2, "Office of the Privacy Commissioner", "Principle 12 — Disclosure outside New Zealand", "https://www.privacy.org.nz/privacy-principles/12/"),
    S("nz-opc-thirdparty", 2, "Office of the Privacy Commissioner", "Working with third-party providers (section 11)", "https://www.privacy.org.nz/resources-and-learning/a-z-topics/working-with-third-party-providers/"),
    S("nz-opc-officers", 2, "Office of the Privacy Commissioner", "Information for privacy officers", "https://www.privacy.org.nz/responsibilities/privacy-officers/"),
    S("nz-opc-sensitive", 2, "Office of the Privacy Commissioner", "Sensitive personal information and the Privacy Act 2020", "https://www.privacy.org.nz/assets/New-order/Your-responsibilities/Privacy-resources-for-organisations/Sensitive-Personal-Information-and-the-Privacy-Act-2020.pdf"),
    S("nz-opc-hipc", 2, "Office of the Privacy Commissioner", "Health Information Privacy Code 2020", "https://www.privacy.org.nz/privacy-principles/codes-of-practice/health-information-privacy-code-2020/"),
    S("nz-opc-mmh", 2, "Office of the Privacy Commissioner", "Privacy Commissioner issues compliance notices to Manage My Health and Health NZ (23 Sept 2026)", "https://www.privacy.org.nz/tuhono-connect/statements-media-releases/privacy-commissioner-issues-compliance-notices-to-manage-my-health-and-health-nz/"),
    S("nz-moj-privacy", 2, "Ministry of Justice", "Enhancing the Privacy Act (Privacy Amendment Act 2025)", "https://www.justice.govt.nz/justice-sector-policy/key-initiatives/enhancing-the-privacy-act/"),
    S("nz-dia-spam", 2, "Department of Internal Affairs", "New Zealand spam law (Unsolicited Electronic Messages Act 2007)", "https://www.dia.govt.nz/Spam-NZ-Spam-Law"),
    S("nz-dia-online-safety", 2, "Department of Internal Affairs", "Online Safety Policy — online safety minimum-age bill", "https://www.dia.govt.nz/Resource-material-Our-Policy-Advice-Areas-Online-Safety-Policy"),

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
