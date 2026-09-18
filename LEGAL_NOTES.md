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

## Open items for Seth (sign-off at the P1 checkpoint)

1. Confirm the expected outcomes in `tests/golden/cases.test.ts`. Case 4 came out as DPIA required (large scale + innovative tech = 2 WP248 criteria).
2. Decide whether Art 5(1)(ba)/(bb) should stay in the red-lines checklist for a bank audience.
3. Confirm the WRC / CCPC / CRU sector mapping once the S.I. schedule can be read.
4. Confirm the source URL for TypeSafe Jev pricing.
