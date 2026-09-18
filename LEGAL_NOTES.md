# Legal verification notes

Verification pass run on 18 September 2026 against official sources, as required by PLAN.md section 5.5.
Everything below is recorded in `src/domain/legal/sources.ts` and `src/domain/legal/dates.ts` with an `as_of` and a `status`.

## What changed versus the plan

| Plan said | Verified position | Effect in the app |
|---|---|---|
| "Digital Omnibus deferral, Dec 2027, confirm exact date" | The Digital Omnibus on AI is law: Regulation (EU) 2026/1744 of 8 July 2026, published OJ L 24 July 2026, in force 27 July 2026. Annex III high-risk obligations apply from **2 December 2027**; Annex I from **2 August 2028**. | `annex3-high-risk` and `annex1-high-risk` dates are `confirmed`. No verify badge on the tier. |
| "Whether the Omnibus amended Art 4 (AI literacy)" | Yes. Art 4 now requires providers and deployers to *take measures to support* AI literacy, with the Commission and Member States facilitating. The duty to ensure a sufficient level is gone. | Rule AIA-04-LITERACY text updated; cites `aiact-art4` and `omnibus`. Still a governance story, not a blocking condition. |
| "Whether the Omnibus changed Art 6(4) registration for derogated systems" | Registration under Art 49(2) was **kept**, with a simplified Annex VIII information set. Proposal-stage commentary said it would be deleted; two post-adoption sources and the EUR-Lex summary say simplified. | AIA-06-3-DEROGATION says "register", `confirmed`. |
| "Art 50 application date and grace period for marking" | Art 50 applies from 2 August 2026, unchanged. Generative systems already on the market before 2 August 2026 have until **2 December 2026** to meet the Art 50(2) machine-readable marking duty (four-month transition). | `art50-transparency` and `art50-marking-grace` dates, both `confirmed`. |
| New Art 5 prohibitions | The Omnibus added Art 5(1)(ba) (non-consensual intimate imagery of identifiable people) and (bb) (CSAM generation). One secondary source gives 2 December 2026 as the application date. | Added as an Art 5 checklist item. Date `art5-new-prohibitions` is `verify`. |
| "Irish authority designation list and count (13 vs 15)" | **15** competent authorities, listed on the DETE EU AI Act page: Central Bank of Ireland, Coimisiún na Meán, ComReg, Commission for Railway Regulation, CRU, CCPC, DPC, HSA, HPRA, HSE, Marine Survey Office, Minister for Enterprise Tourism and Employment, Minister for Transport, NTA, Workplace Relations Commission. Designation instrument cited by law firms as S.I. No. 366 of 2025. | All 15 in `ireland.rules.ts`. The S.I. number is `verify` because irishstatutebook.ie returned 403 at build time. |
| "AI Office of Ireland ... established under the Regulation of Artificial Intelligence Act 2026" | Correct. The Act was signed on **21 July 2026** (DETE press release, 30 July 2026). The AI Office (Oifig IS na hÉireann) was operational by 2 August 2026, CEO Paul Byrne. It coordinates and is the single point of contact; it is **not** a market surveillance authority (that role was removed between the General Scheme and the Bill). | Rule IE-AIOFFICE, `confirmed`. |
| "The DPC Art 35(4) list items (verify)" | Read verbatim from the DPC PDF (15 November 2018 rev). Ten items. | Rule GDPR-DPC-LIST matches items 3, 4, 5, 6 and 9 from the intake. Items 1, 2, 7, 8, 10 cannot be judged from the questions and are never matched. `confirmed`. |
| Claude Haiku 4.5 price "verify" | Confirmed at $1 / $5 per 1M tokens from the Claude API reference bundled with Claude Code (cached 24 June 2026). Fable 5.1 $10 / $50 with $0.25 cache reads, Opus 5 $5 / $25, Sonnet 5 $2 / $10 also confirmed. | `models.json` statuses. GPT-6 Astra, Gemini 3.8 Flash and TypeSafe Jev remain `verify` (plan-supplied). |

## Sources fetched

- EUR-Lex: Regulation (EU) 2026/1744 (ELI page and HTML text, partially truncated by the fetch tool).
- European Commission: "AI Omnibus enters into force" news item.
- Law-firm summaries used only to cross-check: Lewis Silkin (27 July 2026), K&L Gates / Cyber Law Watch (31 July 2026), Matheson (June 2026), William Fry.
- DETE: EU AI Act page (competent authorities); press releases of 17 June 2026 (Bill published) and 30 July 2026 (AI Office established).
- aioffice.gov.ie (site structure and dates).
- DPC: DPIA guidance page and the Art 35(4) list PDF.

## Could not fetch

- oireachtas.ie Bill page (connection reset twice). Signing date is taken from the DETE press release.
- irishstatutebook.ie S.I. 366/2025 (403).
- White & Case and Bird & Bird summaries (403 / 402). Not needed; other sources covered the same ground.

## Assumptions the rules make (documented on the About page)

- "Large scale" means 1,000 people or more per year.
- Two or more WP248 criteria means DPIA required; one means document why not.
- Legal or similarly significant effect is assumed for credit, insurance, recruitment, employment, public services and education, or when the answer says the output can block access to a service.
- Art 35(3)(a) is treated as met even when a human reviews the recommendation, because the decision is still based on the automated evaluation.
- Which Irish authority is "in play" is this tool's reading of sectors; the list itself is official.

## Open items raised at the P1 checkpoint (all closed in session 2, see below)

1. Confirm the expected outcomes in `tests/golden/cases.test.ts`. Seth reviewed them and asked for new cases.
2. Decide whether Art 5(1)(ba)/(bb) should stay in the red-lines checklist for a bank audience.
3. Confirm the WRC / CCPC / CRU sector mapping once the S.I. schedule can be read.
4. Confirm the source URL for TypeSafe Jev pricing.

## Decisions taken on 18 September 2026 (second session)

Seth reviewed the cases and asked for the credit pre-scoring case to be replaced with another industry, for new cases grounded in real money or resource leakage, and for items 2 and 3 above to be decided rather than left to him. Item 4 was answered with the three pricing links he supplied.

### Item 2: keep the new Art 5(1)(ba) and (bb) prohibitions in the red-lines checklist?

**Decision: keep them, last in the list, with the 2 December 2026 application date marked verify.**

Why: the checklist is the Art 5 screen and must be complete regardless of audience. A bank is unlikely to build a nudifier, but a marketing team with a generative image tool can trip (ba) by accident (staff photos, customer likenesses), and the bans are absolute. Leaving a prohibition out of a prohibition screen because it feels remote is how these things get missed. The verify badge is honest: only one secondary source gave the application date and the amended Art 113 text was truncated by the fetch tool.

### Item 3: WRC, CCPC and CRU mapping

**Decision: WRC confirmed; CCPC removed as a general consumer regulator and replaced with a "no sectoral regulator" note; CRU kept as verify.**

Why: the AI Office of Ireland's national competent authorities page was readable this session (the S.I. on irishstatutebook.ie still returns 403). It states that the WRC "supervises the deployment and usage of AI systems in the Irish labour market", so IE-WRC is now confirmed and cites that page. It states that the CCPC is market surveillance authority "in respect of certain high-risk AI systems referred to in Annex I", which is product law, not consumer-facing software services. The earlier IE-CCPC rule therefore overstated its role. It was replaced by IE-UNREGULATED-SECTOR, which fires for a private company outside the regulated sectors and says plainly that no sectoral authority clearly covers a software-only AI service, that the CCPC covers Annex I products only, and that the DPC and the AI Office remain the contacts. That is more useful to an analyst than a wrong name. The page gives the CRU no specific AI Act remit, so IE-CRU stays verify. The Central Bank and DPC remits on the page (market surveillance authority for certain prohibited practices and for high-risk AI systems) were added to their rule text, and the source `ie-aioffice-ncas` is now confirmed.

### Item 4: TypeSafe Jev pricing

**Decision: Jev is now confirmed at USD 0.042 per 1M input tokens, output free, source the TypeSafe SDE cascade cookbook.**

Why: two independent sources agree. The TypeSafe cookbook (docs.typesafe.ai/cookbooks/sde_cascade) quotes jev-1.12 at 0.042 / 0.00 per 1M tokens with output free, alongside gpt-5.4-mini at 0.75 / 4.50 and gpt-5.5 at 5.00 / 30.00. The MindStudio article of 18 September 2026 quotes 42 dollars per billion input tokens with free output. The X post supplied could not be read (paywalled). The cookbook's cascade design (per-field calibrated probabilities, escalate when any flag exceeds a 0.7 threshold) is now described in the cost card, with the note that the cookbook does not publish an escalation rate, so the 20% assumption is ours. GPT-5.5 was added to the price list as a mid-high option with status verify because the price comes from the cookbook, not the vendor page. Neither source states retention terms, so the Jev note asks the buyer to check before sending customer data.

### Rule change: WP248 evaluation and monitoring need people

The demurrage case exposed a flaw: "detects fraud or anomalies" was counting as systematic monitoring of individuals even when only businesses are affected. The WP248 criteria and the DPC list are about data subjects, so the evaluation and monitoring criteria now require that individuals (customers or employees) are affected at all. The card-fraud case is unchanged because customers are affected.

## Case research (18 September 2026)

The credit pre-scoring case was replaced and three cases were added. Each was chosen because there is a documented cost or deadline behind it, not because it demos well.

| Case | Industry | Evidence | Expected result |
|---|---|---|---|
| Life cover automated underwriting triage (replaces credit pre-scoring) | Life insurance | Annex III 5(c) is one of two private-sector uses that force a FRIA; health questionnaires are Art 9 data; Irish life offices process tens of thousands of applications a year. | High-risk 5(c), FRIA, DPIA on Art 35(3)(a) and (b), Art 9 condition, Go with conditions, Central Bank and DPC. |
| Home-care visit rostering and performance flags | Home care (private provider of an HSE-funded public service) | Private providers deliver 68% of HSE home support; 25.5 million hours in 2025; 5,414 assessed people waiting in April 2026; carer turnover 20 to 30% a year; rostering platforms with GPS verification are now standard. The Platform Work Directive (2024/2831) must be transposed by 2 December 2026 and brings algorithmic-management rules; Ireland has no draft yet. | High-risk 4(b), FRIA on the public-service ground, Art 26(7) worker information, DPIA on Art 35(3)(a), WRC and DPC, Go with conditions. |
| Vulnerable-customer signals in call transcripts | Retail banking | The revised Consumer Protection Code applies from 24 March 2026 with an updated definition of vulnerability, and the Central Bank has named thematic reviews of vulnerable-customer identification as a 2026 priority. Identification is still manual in most firms. | Minimal risk under the AI Act (no Annex III area), but Art 9 data at scale means DPIA on Art 35(3)(b) and an Art 9 condition; matches DPC list item 5; Go with conditions, inherent risk M. |
| Container demurrage and detention invoice audit | Import logistics | Demurrage and detention charges cost shippers about 22 billion dollars a year; nine major carriers collected 15.4 billion between April 2020 and March 2025 (FMC data); a share is disputable under the 2024 FMC billing rules; mid-size importers rarely audit. | Minimal risk, one WP248 criterion so document why no DPIA, no-sectoral-regulator note, Go with conditions with two light conditions, inherent risk L. |

Not chosen, and why: insurance claims leakage (7 to 14% of claims spend per EY) is real money but large insurers are already all over it; pharmacovigilance intake is being automated by the big pharma vendors; accounts-payable duplicate detection is well served by existing tools. The four above are either regulator-driven with a date attached or sit in a mid-market gap.

Sources read for this section: DETE EU AI Act page; AI Office of Ireland national competent authorities page; RTE (17 September 2026) and Lexology (March 2026) on the home-care sector; Arthur Cox, Mason Hayes Curran and KPMG Law on the Platform Work Directive; Grant Thornton and the Central Bank on the Consumer Protection Code 2025; EY on claims leakage; BTX Global, Dockflow and Vizion on demurrage and detention.
