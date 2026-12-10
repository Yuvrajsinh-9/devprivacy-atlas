/*
 * Verification log — results of the source-check pass on flagged claims.
 * Automated research against official sources (Tier 1/2 where reachable).
 * This is an audit trail, NOT a legal review: records stay "Draft" until a
 * qualified reviewer signs them off.
 *
 * verdict: confirmed | corrected | unresolved
 * official: true if the supporting URL is an official (Tier 1/2) source
 */
window.ATLAS = window.ATLAS || {};
ATLAS.VERIFY_DATE = "2026-12-04";
ATLAS.VERIFY = {
  EU: [
    { verdict: "corrected", claim: "DPF General Court ruling — 'appeal possible'", fact: "Appeal lodged 31 Oct 2025 as C-703/25 P; pending before the Court of Justice. DPF adequacy remains in force.", url: "https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng", official: true },
    { verdict: "confirmed", claim: "Digital Omnibus proposed 19 Nov 2025, still a proposal", fact: "COM(2025) 837, 2025/0360(COD). Council mandate 21 Oct 2026; the Legislative Observatory still shows 'Awaiting committee decision'.", url: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360(COD)", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "GDPR procedural regulation (missing from the record)", fact: "Regulation (EU) 2025/2518 of 26 Nov 2025; in force 1 Jan 2026; applies from 2 Apr 2027. Added.", url: "https://www.efta.int/eea-lex/32025r2518", official: true }
  ],
  UK: [
    { verdict: "confirmed", claim: "DUAA Royal Assent 19 June 2025", fact: "Confirmed.", url: "https://www.gov.uk/guidance/data-use-and-access-act-2025-plans-for-commencement", official: true },
    { verdict: "corrected", claim: "Main DUAA changes 'expected' around June 2026", fact: "Most data-protection changes commenced 5 Feb 2026 (SI 2026/82); complaints regime 19 June 2026; all outstanding provisions in force by 19 June 2026.", url: "https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/02/statement-on-the-commencement-of-the-data-use-and-access-act-duaa", official: true },
    { verdict: "corrected", claim: "ICO 'restructuring into' the Information Commission", fact: "The Information Commission replaced the Information Commissioner on 30 Sept 2026.", url: "https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/09/ico-governance-changes-confirmed-for-30-september-2026/", official: true },
    { verdict: "corrected", claim: "EU renewal of UK adequacy — outcome unknown", fact: "Renewed 19 Dec 2025, valid until 27 Dec 2031 with a review after four years.", url: "https://europa.eu/newsroom/ecpc-failover/pdf/ip-25-3059_en.pdf", official: true },
    { verdict: "confirmed", claim: "£17.5m / 4% maximum fine; age of digital consent 13", fact: "Confirmed; the same maximum now applies to PECR (from 5 Feb 2026).", url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/", official: true }
  ],
  DE: [
    { verdict: "confirmed", claim: "TTDSG renamed TDDDG on 14 May 2024", fact: "Confirmed (Act of 6 May 2024, BGBl. 2024 I Nr. 149).", url: "https://www.gesetze-im-internet.de/ttdsg/BJNR198210021.html", official: true },
    { verdict: "confirmed", claim: "§38 BDSG 20-person DPO threshold", fact: "Still in force. A repeal was promised in Dec 2025 but no bill had passed as of Nov 2026.", url: "https://www.gesetze-im-internet.de/bdsg_2018/__38.html", official: true }
  ],
  IN: [
    { verdict: "confirmed", claim: "DPDP Rules notified 13 Nov 2025", fact: "G.S.R. 846(E), 13 Nov 2025. Board provisions (Rules 1, 2, 17–21) in force on publication.", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf", official: true },
    { verdict: "corrected", claim: "Phase dates (12 / 18 months)", fact: "Rule 4 from 13 Nov 2026; Rules 3, 5–16, 22–23 from 13 May 2027. A Jan 2026 proposal to shorten to 12 months was not adopted.", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf", official: true },
    { verdict: "confirmed", claim: "72-hour Board report; 1-year logs; 90-day grievances; penalty caps", fact: "Confirmed. Penalty caps apply only once obligations commence (13 May 2027).", url: "https://www.indiacode.nic.in/bitstream/123456789/22037/2/a2023-22.pdf", official: true },
    { verdict: "corrected", claim: "DPDP Act text unchanged since 2023 (missing from the record)", fact: "The Removal of Difficulties Order, 2026 (S.O. 5458(E), 5 Oct 2026; in force on Gazette publication, 6 Oct 2026) makes wording fixes to s. 9(1) and s. 10(2)(c)(ii). Added.", url: "https://dpbi.gov.in/wp-content/uploads/2026/11/1791395303509.pdf", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "Data Protection Board website", fact: "The Board's portal, dpbi.gov.in, was launched on 14 Nov 2026 (first for Consent Manager registration). Its inquiry and penalty processes start on 13 May 2027.", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2336151", official: true, checked: "2026-12-10" },
    { verdict: "unresolved", claim: "Data Protection Board members appointed", regulator: "Data Protection Board of India", fact: "No appointment found in official sources: the 14 Nov 2026 PIB release names no Chairperson and the Board's site lists no members. Secondary trackers also report none.", url: "https://dpbi.gov.in/data-protection-board/", official: true, checked: "2026-12-10" }
  ],
  AU: [
    { verdict: "confirmed", claim: "POLA Act 2024 dates (tort 10 Jun 2025; ADM 10 Dec 2026)", fact: "Confirmed (Act No. 128 of 2024).", url: "https://www.oaic.gov.au/privacy/your-privacy-rights/more-privacy-rights/statutory-tort-for-serious-invasions-of-privacy", official: true },
    { verdict: "confirmed", claim: "Social media minimum age from 10 Dec 2025", fact: "Confirmed; civil penalties up to A$49.5m.", url: "https://www.esafety.gov.au/about-us/industry-regulation/social-media-age-restrictions", official: true },
    { verdict: "corrected", claim: "Children's Online Privacy Code registered", fact: "Registered by the OAIC on 10 Dec 2026 as the Privacy (Children's Online Privacy) Code 2026; it applies from 10 Dec 2027.", url: "https://www.oaic.gov.au/news/media-centre/landmark-code-sets-new-standard-for-childrens-online-privacy", official: true, checked: "2026-12-10" }
  ],
  CN: [
    { verdict: "confirmed", claim: "Cybersecurity Law amendments effective 1 Jan 2026", fact: "Adopted 28 Oct 2025; fines up to RMB 10m (entity) / RMB 1m (individuals) in particularly serious cases.", url: "https://www.news.cn/politics/20251029/2ec381412f8a4b2381f350ba5d664f30/c.html", official: true },
    { verdict: "corrected", claim: "1-hour incident reporting for serious incidents", fact: "1 hour applies to critical-infrastructure operators only; 2 hours for government bodies; 4 hours for other network operators.", url: "https://www.cac.gov.cn/2025-09/15/c_1759583017717009.htm", official: true },
    { verdict: "confirmed", claim: "Cross-border certification measures effective 1 Jan 2026", fact: "CAC/SAMR Order No. 20, published 17 Oct 2025.", url: "https://www.cac.gov.cn/2025-10/17/c_1762449728518762.htm", official: true }
  ],
  JP: [
    { verdict: "corrected", claim: "APPI triennial review 'under way'", fact: "Amendment Act No. 56 of 2026 promulgated 17 July 2026 (surcharges, under-16 rules); not yet in force.", url: "https://www.ppc.go.jp/news/press/2026/260717/", official: true }
  ],
  KR: [
    { verdict: "corrected", claim: "Fines up to 3% of total revenue", fact: "Since 11 Sept 2026, up to 10% for aggravated cases; 3% remains the general cap. New notice for likely (unconfirmed) leaks.", url: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156781112", official: true }
  ],
  US: [
    { verdict: "confirmed", claim: "DOJ Data Security Program dates", fact: "Effective 8 Apr 2025; due diligence and reporting from 6 Oct 2025.", url: "https://www.justice.gov/nsd/data-security", official: true },
    { verdict: "confirmed", claim: "Amended COPPA Rule dates", fact: "Effective 23 June 2025; compliance 22 Apr 2026.", url: "https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule", official: true },
    { verdict: "confirmed", claim: "No comprehensive federal privacy law", fact: "None enacted; SECURE Data Act (H.R. 8413) in committee.", url: "https://www.govinfo.gov/app/details/BILLS-119hr8413ih", official: true },
    { verdict: "corrected", claim: "HIPAA right of access: 30 days", fact: "Still 30 days today. A final rule published 19 Nov 2026 (91 FR 74848) cuts it to 15 calendar days, with one extension of up to 30 days; effective 19 Jan 2027, compliance by 19 Jul 2027.", url: "https://www.federalregister.gov/documents/2026/11/19/2026-23429/hipaa-privacy-rule-changes-to-support-coordinated-care-and-individual-engagement-and-reduce", official: true, checked: "2026-12-10" }
  ],
  "US-CA": [
    { verdict: "corrected", claim: "CPPA regulations approved 23 Sept 2025", fact: "OAL approved 22 Sept 2025 (23 Sept was the announcement). Effective 1 Jan 2026; ADMT 1 Jan 2027; attestations/audits from 1 Apr 2028.", url: "https://cppa.ca.gov/regulations/ccpa_updates.html", official: true },
    { verdict: "confirmed", claim: "SB 446 30-day breach notice", fact: "Ch. 319, Stats. 2025, effective 1 Jan 2026; AG sample notice within 15 days if 500+ residents.", url: "https://leginfo.legislature.ca.gov/faces/billStatusClient.xhtml?bill_id=202520260SB446", official: true },
    { verdict: "corrected", claim: "Fines US$2,500 / US$7,500", fact: "CPI-adjusted to US$2,663 / US$7,988 from 1 Jan 2025; threshold US$26,625,000.", url: "https://www.cppa.ca.gov/regulations/cpi_adjustment.html", official: true },
    { verdict: "confirmed", claim: "DROP dates", fact: "Consumers from 1 Jan 2026; brokers processing from 1 Aug 2026 (every 45 days; 30 days from 2027).", url: "https://privacy.ca.gov/drop/", official: true }
  ],
  "US-CT": [
    { verdict: "confirmed", claim: "SB 1295 / PA 25-113 effective 1 July 2026", fact: "Thresholds (35k / sensitive data / sale), profiling rights and minors' ban confirmed. Signed by the Governor on 24 June 2025 (the bill-status page; the Governor's notice is dated 25 June).", url: "https://portal.ct.gov/ag/sections/privacy/the-connecticut-data-privacy-act", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "No later amendments", fact: "SB 4 (2026) became Public Act 26-64, approved 27 May 2026; its CTDPA changes take effect 1 Oct 2026, including a ban on controllers and third parties selling precise geolocation data.", url: "https://www.cga.ct.gov/2026/ACT/PA/PDF/2026PA-00064-R00SB-00004-PA.PDF", official: true, checked: "2026-12-10" }
  ],
  "US-VA": [
    { verdict: "corrected", claim: "SB 854 minors' amendment in effect", fact: "Enacted (§59.1-577.1, from 1 Jan 2026) but preliminarily enjoined since 27 Feb 2026; 4th Circuit appeal pending.", url: "https://law.lis.virginia.gov/vacode/title59.1/chapter53/section59.1-577.1/", official: true }
  ],
  "US-CO": [
    { verdict: "confirmed", claim: "Minors (1 Oct 2025), biometric (1 July 2025), opt-out signals (1 July 2024)", fact: "Confirmed.", url: "https://leg.colorado.gov/bills/sb24-041", official: true },
    { verdict: "corrected", claim: "CPA Rules adopted 15 Mar 2023", fact: "Adopted 23 Feb 2023 (15 Mar 2023 is the Attorney General's opinion date) and effective 1 Jul 2023. Amended versions effective 30 Jan 2025 and 1 Dec 2025.", url: "https://www.coloradosos.gov/CCR/DisplayRule.do?action=ruleinfo&ruleId=3396", official: true, checked: "2026-12-10" }
  ],
  "US-TX": [
    { verdict: "confirmed", claim: "TDPSA dates and breach deadlines", fact: "Effective 1 July 2024; opt-out signals from 1 Jan 2025; individuals within 60 days, AG within 30 days (250+ Texans).", url: "https://capitol.texas.gov/tlodocs/88R/billtext/html/HB00004F.htm", official: true }
  ],
  CA: [
    { verdict: "corrected", claim: "'Watch for a reintroduced bill'", fact: "Bill C-36 (Protecting Privacy and Consumer Data Act) introduced 15 June 2026; at second reading in the House of Commons (last debated 30 Nov 2026).", url: "https://www.parl.ca/legisinfo/en/bill/45-1/c-36", official: true, checked: "2026-12-10" },
    { verdict: "confirmed", claim: "Quebec Law 25 phases", fact: "22 Sept 2022, 2023 and 2024 confirmed.", url: "https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25", official: true }
  ],
  BR: [
    { verdict: "corrected", claim: "Digital ECA effective date unknown", fact: "Law 15.211 of 17 Sept 2025; in force 17 March 2026; ANPD enforces.", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm", official: true },
    { verdict: "confirmed", claim: "3-working-day incident notice; SCC deadline 23 Aug 2025", fact: "Confirmed (Res. 15/2024 art. 6; Res. 19/2024 art. 2).", url: "https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs", official: true },
    { verdict: "corrected", claim: "ANPD status", fact: "Law 15.352 of 25 Feb 2026 made ANPD a special regulatory agency.", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15352.htm", official: true }
  ],
  AE: [
    { verdict: "confirmed", claim: "PDPL Executive Regulations / penalties not yet issued", fact: "Neither is on the official UAE Legislation portal as of 10 Dec 2026; the PDPL's page there lists no implementing instrument.", url: "https://uaelegislation.gov.ae/en/legislations/1972", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "Data Office merged into a new authority (unconfirmed)", fact: "Announced 14 June 2026: the Artificial Intelligence and Data Authority takes over the UAE Data Office's functions. No decree-law establishing it is on the legislation portal yet.", url: "https://mediaoffice.ae/en/news/2026/june/14-06/mohammed-bin-rashid-approves-establishing-artificial-intelligence-and-data-authority", official: true, checked: "2026-12-10" },
    { verdict: "confirmed", claim: "No UAE Data Office website of its own", fact: "None found. The UAE Government portal's data-protection page describes the Office but links no site of its own.", url: "https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "ADGM Data Protection Regulations 2021 enacted 14 Feb 2021", fact: "Enacted 11 Feb 2021 and in force on publication, 14 Feb 2021.", url: "https://assets.adgm.com/download/assets/ADGM+Data+Protection+Regulations+2021+Updated.pdf/146aa34858b011efb99a36e29b0f3a63", official: true, checked: "2026-12-10" }
  ],
  SA: [
    { verdict: "confirmed", claim: "PDPL dates, 72-hour breach notice, penalties", fact: "Confirmed on SDAIA's official pages: penalties in PDPL Art. 35–36; 72-hour notice in Implementing Regulation Art. 24 where the incident may cause harm; SDAIA's guide gives 14 Sep 2023 as the start and 14 Sep 2024 as the end of the grace period.", url: "https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL/", official: true, checked: "2026-12-10" },
    { verdict: "confirmed", claim: "Draft amendments to the Implementing Regulation still a draft", fact: "Public consultation ran 6 Oct – 5 Nov 2026; the outcome has not been published and no amendment has been adopted.", url: "https://istitlaa.scbc.gov.sa/en/Transportation/NDMO/IRofPDPLAmendments2/Pages/default.aspx", official: true, checked: "2026-12-10" }
  ],
  NG: [
    { verdict: "confirmed", claim: "GAID issued 20 Mar 2025; 72-hour breach; penalty cap", fact: "Confirmed in the official GAID text.", url: "https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf", official: true },
    { verdict: "corrected", claim: "GAID effective 19 Sept 2025", fact: "Not in the official text, which gives no separate commencement date: the NDPR 2019 stops applying on the GAID's issuance (Art. 3(3)) and some duties have six months from issuance. The 19 Sept 2025 date appears only in secondary sources.", url: "https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf", official: true, checked: "2026-12-10" },
    { verdict: "corrected", claim: "GAID sets rights-request timelines", fact: "No general deadline; the grievance (SNAG) process requires a decision within 30 days or a shorter period set by the data subject.", url: "https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf", official: true }
  ],
  KE: [
    { verdict: "corrected", claim: "All 2021 regulations commenced 14 July 2022", fact: "General and Complaints Regulations commenced 14 Jan 2022; only the Registration Regulations commenced 14 July 2022.", url: "https://new.kenyalaw.org/akn/ke/act/ln/2021/263", official: true },
    { verdict: "confirmed", claim: "7-day access deadline; KES 5m / 1% cap", fact: "Confirmed (General Regs reg. 9(4); DPA s. 63).", url: "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf", official: true }
  ],
  ZA: [
    { verdict: "confirmed", claim: "Amended POPIA Regulations 17 Apr 2025; eServices portal from 1 Apr 2025", fact: "GN 6126, Gazette 52523 confirmed. Portal date from secondary sources.", url: "https://www.gov.za/sites/default/files/gcis_document/202504/52523gon6126.pdf", official: true }
  ]
};
