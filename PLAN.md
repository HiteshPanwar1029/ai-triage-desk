# AI Use-Case Triage Desk — Build Plan for Claude Code

> Owner: Hitesh (Seth) Panwar · Plan date: 18 Sep 2026 · Target: v1 live in ~7 days
> Drop this file in the repo root as `PLAN.md`. Claude Code: read it fully before doing anything.

---

## 0. How we work (read first)

- **Phase by phase.** Do one phase, update `HANDOVER.md`, then STOP at the checkpoint and wait for Seth's approval.
- **Before each phase:** post a short plan (files you'll touch, risks, open questions). No code until approved.
- **Handover discipline.** Every session starts by reading `CLAUDE.md` + `HANDOVER.md` and ends by updating `HANDOVER.md` (what's done, what's next, gotchas). This keeps sessions short and credit-cheap.
- **Model allocation (credits matter):**

| Phase | Model | Why | Est. Fable credit |
|---|---|---|---|
| P0 Scaffold | Sonnet 5 / Opus 5 | Boilerplate | €0 |
| P1 Rules engine + legal verification | **Fable 5.1** | Correctness-critical, research-heavy | ~€15 |
| P2 Intake + Result UI | **Fable 5.1** | Long build | ~€12 |
| P3 Outputs & exports | Fable 5.1 or Opus 5 | Medium | ~€8 |
| P4 Polish & ship | Sonnet 5 / Opus 5 | Copy, a11y, deploy | €0 |

  Default effort, never max. One continuous session per phase. Switch with `/model`.

---

## 1. Product brief

**What:** A static web app that turns "we want to use AI for X" into a defensible, cited go/no-go in about 10 minutes.

**User:** An AI Business Analyst or junior consultant at an Irish regulated firm (bank-first).

**Demo audience:** Hiring managers. It must be understandable in a 2-minute screen recording.

**Input:** A short intake form describing a proposed AI use case.

**Outputs:**
1. EU AI Act classification: tier, applicable dates, obligations for our role.
2. GDPR screen: DPIA required / likely / not indicated, Art 22 flag, special-category flag.
3. Irish supervisory map: which authorities are in play.
4. Requirements: epic + user stories + Given/When/Then acceptance criteria.
5. Model-fit & cost card: which *class* of model suits the task, with monthly cost estimates.
6. One-page SCQA decision memo with verdict: **Go / Go with conditions / Redesign / Stop**.
7. Risk-register row (three lines of defence ownership).
8. Exports: memo (print → PDF), register CSV, Jira-style stories CSV, Power BI pack.

**Non-goals (v1):** legal advice; any LLM or network call at runtime; login or backend; multi-user; full GRC platform; non-EU regimes.

---

## 2. Non-negotiables

1. **Deterministic rules engine.** Same input → same output. Every conclusion carries (a) the rule ID that fired, (b) the inputs that triggered it, and (c) a citation (article + official URL).
2. **Honest framing.** "Indicative screening — not legal advice" on every result screen and in the memo footer. Uncertain items show a visible `verify` badge rather than pretending to certainty.
3. **Legal content lives in data files, never in components.** Every legal data file has an `as_of` date and per-item `status`.
4. **Original wording.** Paraphrase the law. Only short quotes where exact wording matters, and always link to EUR-Lex or the official Irish source.
5. **Local-first.** No runtime network calls, no API keys. Saved assessments go in IndexedDB (Dexie).
6. **Design:** follow The Governance Layer's design language exactly (tokens.css variables, mono kickers, accent/signal blues, Space Grotesk / JetBrains Mono / Inter). It must read as part of the portfolio.
7. **Copy style:** plain, human, short. Light humour is allowed where it fits. No punchy or dramatic lines.
8. **Render-verify before "done".** Take headless screenshots at 390px and 1440px, look at them yourself, and list them in HANDOVER. Static lint is not proof.
9. **Accessibility:** keyboard-first, visible focus, reduced motion respected, WCAG AA contrast.
10. **Attribution** (README + About page): "Specified and directed by Hitesh Panwar. Built with Claude (Anthropic) — Claude Code, Claude Fable 5.1."

---

## 3. Stack & repo

- React 19, **Vite 7 (pin it — do NOT use Vite 8**; its Rolldown binary crashed on this machine in the CIPP/E build), TypeScript strict, Tailwind v4 (CSS-first `@theme` using the portfolio tokens), Zustand, Dexie, Zod, Vitest.
- react-router with basename for GitHub Pages, 404 fallback, and a GitHub Actions deploy workflow (same pattern as the CIPP/E app).
- Print stylesheet for the memo (A4). No PDF library.

```
src/
  domain/
    intake/schema.ts          # question defs + Zod schema + types
    legal/
      sources.ts              # citation registry: id, label, article, url, as_of
      dates.ts                # applicability dates with status + source
      aiact.rules.ts          # rules as data
      gdpr.rules.ts
      ireland.rules.ts
    engine/evaluate.ts        # pure: (Intake) => Assessment (with trace[])
    engine/verdict.ts
    requirements/templates.ts
    modelfit/models.json      # dated prices + source URLs
    modelfit/estimate.ts
    memo/scqa.ts
    register/row.ts
    export/{csv,json,jira,powerbi}.ts
  data/cases/*.json           # seeded cases + expected outcomes
  ui/                         # screens + components
  store/                      # zustand + dexie
tests/
  golden/*.test.ts
  integrity/*.test.ts         # citations, URLs, no-network
CLAUDE.md
HANDOVER.md
PLAN.md
```

---

## 4. Intake schema (the questions)

One topic per step. Each question gets a one-line plain-English helper and a "why we ask" link that points to the relevant rule.

| # | Question | Type / options | Feeds |
|---|---|---|---|
| Q1 | Name + one-line description | text | memo only |
| Q2 | Deploying organisation | regulated financial services · other private · public body · private entity providing public services | FRIA, Ireland map |
| Q3 | Our role | we build it (provider) · we buy and use it (deployer) · both · we rebrand or substantially modify a bought system | Art 25, duties |
| Q4 | What the AI does (multi) | scores/ranks people · recommends/decides about individuals · generates text/images/audio · chats with customers or the public · detects fraud/anomalies · analyses internal documents/process · recognises faces/biometrics · infers emotions · monitors employees · other | AI Act, Art 50, Art 5 |
| Q5 | Use area (Annex III picker) | creditworthiness/credit score of individuals · life/health insurance risk & pricing · recruitment/selection · employment decisions (promotion, termination, task allocation, monitoring) · access to essential public services/benefits · education · biometrics · critical infrastructure · law enforcement / migration / justice / elections (→ "specialist review", out of v1 scope) · none of these | tier |
| Q6 | Its role within that area | narrow procedural task · improves a completed human activity · detects patterns, doesn't replace human assessment · preparatory task only · materially influences the decision | Art 6(3) derogation |
| Q7 | Profiling of individuals? | yes / no | Art 6(3) override, GDPR |
| Q8 | Who is affected | customers (individuals) · employees/applicants · businesses only · nobody (internal only) | scope |
| Q9 | Decision role | fully automated decision · recommendation a human reviews · assistive only · no decision about people | Art 22, verdict |
| Q10 | Personal data | none · ordinary · special category (Art 9) · children's data | GDPR |
| Q11 | Scale | < 1k people · 1k–100k · > 100k | WP248 "large scale" |
| Q12 | Combines datasets from different sources? | yes / no | WP248 |
| Q13 | New technology (GenAI/LLM, novel use)? | yes / no | WP248 |
| Q14 | Could the output block access to a service or contract? | yes / no | WP248, Art 22 |
| Q15 | Vulnerable people involved (children, employees, financially vulnerable)? | yes / no | WP248 |
| Q16 | Art 5 screen (checklist, each yes/no) | social scoring · manipulative/subliminal techniques · exploiting vulnerabilities · emotion recognition at work or school · untargeted facial-image scraping · biometric categorisation of sensitive traits · predictive policing on profiling alone · real-time remote biometric ID for law enforcement | STOP |
| Q17 | Model plan | task type (classify/route/score · summarise/generate · complex reasoning/drafting) · volume per month · avg input size · avg output size · EU data-residency needed? | model-fit |
| Q18 | Oversight | named business owner (1LoD)? · human can override? yes/no | verdict, stories |

---

## 5. Rules (the logic)

### 5.1 EU AI Act tier — evaluated in this order, first match wins for the tier

1. **Any Art 5 hit → PROHIBITED.** Verdict: Stop. (In force since 2 Feb 2025.)
2. **Annex III area selected AND individuals affected:**
   - **Credit area + purpose is fraud detection** → excluded from Annex III 5(b). Not high-risk under the AI Act. Still run the GDPR screen.
   - **Q6 = one of the four derogation roles AND Q7 = no profiling** → "Not high-risk via Art 6(3)". Add obligation: document the assessment (Art 6(4)). Show a `verify` badge on the registration requirement (Omnibus may have changed it; see 5.5).
   - **Profiling = yes** → always high-risk (the derogation cannot apply).
   - **Otherwise → HIGH-RISK (Annex III).** Show the application date from `dates.ts` (Digital Omnibus deferral, Dec 2027 — confirm exact date in P1).
   - **Deployer duties (Art 26):** use per instructions; competent human oversight; relevant input data; monitoring; log retention; inform workers before workplace use; inform affected people. Art 86: right to explanation.
   - **FRIA (Art 27) required** if deployer is a public body or private entity providing public services, OR the use is Annex III 5(b) credit scoring or 5(c) life/health insurance.
   - **Provider duties** (if Q3 = provider/both/rebrand): risk management (Art 9), data governance (Art 10), technical documentation (Art 11), logging (Art 12), transparency to deployers (Art 13), human oversight design (Art 14), accuracy/robustness (Art 15), QMS (Art 17), conformity assessment (Art 43), registration (Art 49).
3. **Art 50 transparency (can stack with any tier):**
   - chats with people → disclose it's AI
   - generates synthetic content → marking (provider duty)
   - emotion recognition / biometric categorisation → inform the people exposed
   - deepfakes → disclose
4. **GPAI note:** if built on a general-purpose model, the model-level duties (Arts 53/55) sit with the model provider. The deployer's checklist is vendor documentation, acceptable-use terms, and evaluation evidence.
5. **Otherwise → MINIMAL RISK** (voluntary codes).
6. **Always shown:** AI literacy (Art 4). Status badge from `dates.ts` (Omnibus may have amended it; see 5.5).

### 5.2 GDPR screen

1. **Personal data = none** → "GDPR not engaged". Add a note: check the anonymisation claim.
2. **Art 22 flag** if Q9 = fully automated AND (Q14 = yes OR the decision has legal/similar effect: credit, hiring, insurance). Output: needs an Art 22(2) exception (contract / law / explicit consent) + safeguards (human intervention, right to contest).
3. **Mandatory DPIA triggers (Art 35(3)):**
   - (a) systematic, extensive evaluation incl. profiling with legal/similar effects
   - (b) large-scale special-category data
   - (c) large-scale systematic monitoring of public areas
4. **Otherwise, WP248 nine criteria** (EDPB-endorsed): evaluation/scoring · automated decision with legal/similar effect · systematic monitoring · sensitive/highly personal data · large scale · matching/combining datasets · vulnerable data subjects · innovative technology · prevents exercising a right or using a service.
   - **≥ 2 criteria → DPIA required.**
   - **1 → document why no DPIA.**
   - **0 → not indicated.**
   - Also link the DPC's Art 35(4) list (verify the items in P1).
5. **Art 9 special-category data** → needs an Art 9(2) condition.
6. **Always listed as open questions for the DPO, never decided by the tool:** lawful basis (Art 6), transparency notices (Arts 13/14), retention.
7. **Bridge note:** a FRIA can build on an existing DPIA (Art 27(4)).

### 5.3 Ireland supervisory map (data file, each entry with source URL)

- **Always:** AI Office of Ireland (Oifig IS na hÉireann) — central coordinator and single point of contact, established under the Regulation of Artificial Intelligence Act 2026.
- **Regulated financial services** → Central Bank of Ireland.
- **Personal data** → Data Protection Commission.
- **Media / audiovisual / hosting + certain Art 50 duties** → Coimisiún na Meán.
- **Medical devices** → HPRA. **Workplace/product safety** → HSA. **Telecoms** → ComReg. **Consumer** → CCPC. **Utilities** → CRU. **Transport** → NTA / Commission for Railway Regulation / Marine Survey Office.
- ⚠️ **Sources disagree on the count** (13 market surveillance authorities vs 15 competent authorities; designation S.I. numbers differ). In P1, confirm against the current designation S.I. and the AI Office's own site. Anything unconfirmed ships with a `verify` badge.

### 5.4 Verdict logic

| Verdict | When |
|---|---|
| **Stop** | Prohibited. |
| **Redesign** | High-risk AND fully automated AND no human override; OR Art 22 applies with no stated exception route. |
| **Go with conditions** | High-risk, OR DPIA required/likely, OR Art 50 duties, OR FRIA required. |
| **Go** | Minimal risk and no DPIA indicators. |

Each triggered rule generates a **condition** with: owner (1LoD business / 2LoD Compliance or DPO / 3LoD audit), acceptance criterion, and citation.

### 5.5 Legal verification pass (part of P1, uses web research at build time)

Fetch the official texts from EUR-Lex, the Digital Omnibus as published in the OJ, the Irish Statute Book / DETE, and the DPC. Confirm or correct each item below. Record the URL and `as_of` for each in `dates.ts` / `sources.ts`.

- Exact Annex III and Annex I deferred application dates under the Digital Omnibus.
- Whether the Omnibus amended Art 4 (AI literacy) obligations on deployers.
- Whether the Omnibus changed Art 6(4) registration for derogated systems.
- Art 50 application date and any grace period for marking duties.
- The Irish authority designation list and count.
- The DPC Art 35(4) list items.

Anything not confirmed → `status: 'verify'` → UI badge. Write a `LEGAL_NOTES.md` summarising what changed vs this plan.

---

## 6. Requirements generator (template-based, no LLM)

- **Epic:** "Deploy {name} for {Q8 audience}".
- **Capability stories** from Q4. Example: "As a credit officer, I want a pre-score for each application so that I can prioritise reviews".
- **Governance stories** (auto-added when their rule fires), each with Given/When/Then:

| Trigger | Story |
|---|---|
| Human oversight (Art 14/26) | Reviewer can override; override is logged |
| Logging (Art 12/26) | Decisions retained for the required period |
| Transparency (Art 50 / GDPR 13–14) | Notice shown before first interaction |
| DPIA / FRIA | Sign-off gate before go-live |
| Bias & data quality (Art 10) | Pre-launch fairness test on protected groups |
| Accuracy monitoring (Art 15) | Monthly drift report |
| Explanation (Art 86 / GDPR 22) | Customer can request an explanation and contest |
| AI literacy (Art 4) | Training completed by users before access |

- **Export:** Markdown, plus CSV in a Jira-import shape (Summary, Description, Issue Type, Epic Link, Labels).

---

## 7. Model-fit & cost card

`modelfit/models.json` — each entry has `{id, vendor, class, input_usd_per_mtok, output_usd_per_mtok, notes, as_of: "2026-09-18", source_url}`. Show "Prices as of 18 Sep 2026 — check vendor pages" on the card.

| Model | Class | In / Out per 1M tokens | Notes |
|---|---|---|---|
| Claude Fable 5.1 | frontier LLM | $10 / $50 | cache reads $0.25 |
| GPT-6 Astra | frontier LLM | $10 / $50 | limited access at launch |
| Claude Opus 5 | mid-high LLM | $5 / $25 | |
| Claude Sonnet 5 | mid LLM | $2 / $10 | |
| Gemini 3.8 Flash | small LLM | $0.75 / $3.75 | |
| Claude Haiku 4.5 | small LLM | $1 / $5 | verify |
| TypeSafe Jev | "System One" classifier | $0.042 / output free | early access; returns choices + probabilities only, no text; direct API has no zero-retention option below enterprise |

**Logic:**
- **classify / route / score** → cheap classifier or small model first, frontier model only for low-confidence cases (cascade) + human review.
- **summarise / generate** → mid LLM + human review.
- **complex reasoning or drafting with consequences** → frontier LLM + mandatory human review.
- **EU residency required** → flag that the vendor must offer EU processing, with a due-diligence checklist: retention, training on customer data, sub-processors, location, version pinning, evaluation evidence.

**Estimate:** `monthly = volume × (in_tokens × in_price + out_tokens × out_price) / 1e6` for three options. Show the assumptions.

---

## 8. Memo, register, exports

**SCQA memo** (one A4 page, print CSS):
- **Situation:** the use case in one sentence.
- **Complication:** what the rules triggered.
- **Question:** "Should we proceed, and on what terms?"
- **Answer:** verdict + top 3 conditions.
- Then: evidence table (rule → finding → citation), open questions for Legal/DPO, assumptions, disclaimer, as-of date.

**Register row fields:** ID, use case, owner (1LoD), AI Act tier, DPIA status, FRIA y/n, inherent risk (H/M/L), key conditions, 2LoD reviewer, status, next review date.

**Inherent risk formula (deterministic, documented on the About page):**
- **H** = high-risk OR Art 22.
- **M** = DPIA required OR Art 50.
- **L** = otherwise.

**Exports:**
- `memo` (print)
- `register.csv`
- `stories.csv`
- `inventory.json`
- **Power BI pack:**
  - star-schema CSVs: `fact_assessment`, `dim_tier`, `dim_regulator`, `dim_condition`
  - `measures.dax` (count by tier, % needing DPIA, open conditions by owner)
  - `POWERBI_README.md` with steps to build a one-page AI-inventory dashboard in Power BI Desktop

---

## 9. Seeded cases = golden tests

⚠️ Expected outcomes below are the plan's reading. **Seth reviews and signs off each one at the P1 checkpoint before tests are locked.**

| # | Case | Expected tier | Expected GDPR | Expected verdict |
|---|---|---|---|---|
| 1 | Personal-loan credit pre-scoring (bank = deployer, human reviews, profiling) | High-risk, Annex III 5(b); FRIA required | DPIA required (Art 35(3)(a)); Art 22 not triggered because a human decides | Go with conditions; Central Bank + DPC |
| 2 | Card-fraud detection | Not high-risk (5(b) fraud carve-out) | DPIA required (≥ 2 WP248 criteria: large scale, monitoring, innovative) | Go with conditions (GDPR-driven) |
| 3 | Graduate CV screening | High-risk, Annex III 4(a) | DPIA required | Go with conditions. **Variant:** auto-reject with no human → Redesign |
| 4 | GenAI complaints summariser (internal, human handles the complaint) | Minimal | Result from WP248 count — let the rules decide, then Seth reviews | Go with conditions or Go |
| 5 | Customer-service GenAI chatbot | Minimal + Art 50 disclosure | Per inputs | Go with conditions |

**Edge tests:**
- E1: emotion recognition on staff calls → Prohibited, Art 5(1)(f).
- E2: AI that only pre-sorts loan documents, no profiling → Art 6(3) derogation, document the assessment.
- E3: no personal data at all → GDPR not engaged.

**Integrity tests:**
- Every conclusion has ≥ 1 citation.
- Every citation ID exists in the registry.
- Every URL is on an allow-list of official domains (eur-lex.europa.eu, edpb.europa.eu, dataprotection.ie, gov.ie, enterprise.gov.ie, irishstatutebook.ie, centralbank.ie, cnam.ie).
- Every rule is covered by at least one test.
- The built bundle contains no external fetch.

---

## 10. UI / screens

1. **Home.** One sentence on what it does, "Try a sample case" (the 5 seeds), and "Start a new assessment". The hero is a live sample result, not a marketing banner.
2. **Intake stepper.** One topic per step, progress indicator, keyboard nav, "why we ask" links.
3. **Result.** Verdict first, then sections in order: AI Act → GDPR → Who supervises → Conditions → Requirements → Model fit. Each conclusion has a "Why?" drawer showing rule ID, triggering inputs and citation link. This trace is the signature element.
4. **Memo.** Print-ready view.
5. **Register.** Table of saved assessments, filters, and exports.
6. **About / Method.** Sources, as-of dates, limitations, `verify` items, risk formula, attribution.

Mobile-first result view. Avoid generic SaaS-card layouts. Spend the visual boldness on the verdict + evidence trail and keep the rest quiet.

---

## 11. Phases, checkpoints, definition of done

### P0 — Scaffold (Sonnet/Opus)
- Repo, Vite 7 pin, Tailwind tokens copied from the portfolio `tokens.css`, routing, Dexie, Vitest.
- Deploy workflow; empty screens.
- `CLAUDE.md`, `HANDOVER.md`.
- Intake schema types + Zod.

**DoD:** `npm run build` and `npm test` green; deploy preview works.
**Checkpoint:** Seth approves the question list and option wording.

### P1 — Rules engine + legal verification (Fable)
- Section 5 fully as data + a pure evaluator with trace.
- Legal verification pass (5.5) → `LEGAL_NOTES.md`.
- Golden, edge and integrity tests.

**DoD:** all tests green; every rule tested; `verify` items listed.
**Checkpoint:** Seth reviews each case's output + trace and signs off expected outcomes.

### P2 — Intake + Result UI (Fable)
- Stepper, result view, "Why?" drawers, sample cases, persistence.

**DoD:** screenshots at 390px and 1440px for Home, a mid-intake step, and Case 1 result, reviewed by Claude and listed in HANDOVER; keyboard walkthrough done.
**Checkpoint:** Seth approves.

### P3 — Outputs (Fable or Opus)
- Requirements generator, memo print, register, all exports incl. Power BI pack.

**DoD:** Case 1 memo prints to a single A4 page; CSVs open cleanly in Excel; the DAX file is syntactically valid.
**Checkpoint.**

### P4 — Polish & ship (Sonnet/Opus)
- Copy pass, a11y pass (axe), About page, README, GitHub Pages deploy.
- Add as the headline work on The Governance Layer site (bump the `?v=` cache-busters there).

**DoD:** live URL works on phone and desktop; final screenshots.

### P5 — Proof kit (in chat, not Code)
- 5-minute Loom script stressing human-in-the-loop.
- 5-slide outline.
- CV project line ("built with Claude"; verbs: specified / directed).
- LinkedIn post.

---

## 12. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Legal inaccuracy | Verification pass, `verify` badges, disclaimer, Seth sign-off, dated sources |
| Scope creep | Non-goals list; v1 in 7 days; parking-lot section in HANDOVER |
| Credit burn | Phase-per-session, HANDOVER-first, default effort, no parallel sessions on Fable |
| Looks generic | Portfolio design language + one signature element (evidence trail) |

---

## 13. `CLAUDE.md` starter (create in P0)

```
# AI Use-Case Triage Desk
- Read PLAN.md + HANDOVER.md first. Work only on the current phase. Stop at checkpoints.
- Rules are data (src/domain/legal/*). Engine is pure. Every conclusion needs a citation + trace.
- No runtime network calls, no API keys, no LLM at runtime.
- Vite 7 pinned. Do not upgrade to Vite 8.
- Design: The Governance Layer tokens only. Copy: plain, human, short.
- Never report done without headless screenshots you have looked at.
- Update HANDOVER.md at the end of every session.
```

---

## 14. Kickoff prompt (paste into Claude Code, on Sonnet or Opus)

```
Read PLAN.md fully. We are starting Phase 0 only.
1. Restate the product in 3 sentences and list anything in the plan that is ambiguous or that you disagree with.
2. Propose the P0 file list and the exact intake question wording (Section 4) for my review.
Do not write code until I approve.
```
