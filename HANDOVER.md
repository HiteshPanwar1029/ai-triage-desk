# HANDOVER

## Session 2, 18 September 2026 (Claude Fable 5.1)

Seth reviewed the cases. Changes this session:

- **Cases.** Credit pre-scoring replaced by life cover underwriting triage (Annex III 5(c)). Three new research-backed cases: home-care rostering with performance flags (4(b), FRIA, WRC, Platform Work Directive due 2 Dec 2026), vulnerable-customer signals in call transcripts (Consumer Protection Code 2025, Art 9 at scale), container demurrage and detention invoice audit (minimal risk, light-touch). Nine seeded cases now; each card on the home page carries a one-line why. Evidence and reasoning in LEGAL_NOTES.md.
- **Legal decisions taken without Seth (as instructed).** Art 5(1)(ba)/(bb) kept in the checklist; WRC confirmed from the AI Office page; IE-CCPC replaced by IE-UNREGULATED-SECTOR because the CCPC's AI Act remit is Annex I products only; CRU stays verify. Logged in LEGAL_NOTES.md.
- **Pricing.** Jev confirmed at $0.042 per 1M input tokens, output free (TypeSafe cookbook + MindStudio). GPT-5.5 added (verify). Cost card now describes the SDE cascade threshold pattern.
- **Rule fix.** WP248 evaluation and monitoring criteria now require that individuals are affected.
- **Deploy.** Pushed to github.com/HiteshPanwar1029/ai-triage-desk, GitHub Pages enabled with the Actions workflow. Live at https://hiteshpanwar1029.github.io/ai-triage-desk/
- **P5.** PROOF_KIT_PROMPT.md is a paste-ready prompt for the Loom script, slides, CV line and LinkedIn post.

Tests: 106. Screenshots re-taken and reviewed; zero axe violations; memo still one A4 page.


## Session 1, 18 September 2026 (Claude Fable 5.1)

Seth asked for the plan to be read, improved where sensible, and built end to end in one session. Phases P0 to P4 are done except the two items that need his hands (GitHub push / Pages, and the portfolio site bump). P5 (proof kit) is a chat task, not started.

### What is done

- **P0 scaffold.** Vite 7.3 (pinned `~7.3.6`), React 19, TypeScript 6 strict, Tailwind v4 with the portfolio tokens in `@theme`, Zustand, Dexie, Zod 4, Vitest 4, Playwright for render-verify. Fonts self-hosted via @fontsource so there is no runtime network call at all. Deploy workflow copied from the CIPP/E app pattern (`VITE_BASE` from the repo name, 404 fallback, tests run before build).
- **P1 rules + legal verification.** 26 rules as data with pure `evaluate` functions (`src/domain/legal/*.rules.ts`), pure engine (`src/domain/engine/evaluate.ts`), verdict table, inherent-risk formula. Legal pass done against EUR-Lex, DETE, DPC: see `LEGAL_NOTES.md`. 93 tests: 5 golden cases + variant, 3 edge cases, integrity (citations on allow-list, every rule cited, every rule fires in the corpus, bundle has no network APIs).
- **P2 UI.** Home with a live sample result, 7-step intake (one topic per step, "why we ask" links to rule ids, Zod validation, keyboard-native radios/checkboxes), Result with verdict first then AI Act → GDPR → Ireland → Conditions → Requirements → Model fit, "Why?" drawers on every finding (rule id, triggering answers, citations, dates). Save to IndexedDB.
- **P3 outputs.** Requirements generator (epic, capability stories, governance stories with Given/When/Then), memo (SCQA, print CSS A4), register with inline owner/reviewer/status/next-review editing, exports: stories.csv (Jira shape), requirements.md, memo.md, register.csv, inventory.json, Power BI pack as a zip (5 star-schema CSVs, measures.dax, README) using a tiny store-only zip writer.
- **P4 polish.** About/Method page with formulas, verify items, dates, rules, authorities, sources, prices, attribution. README. axe-core run on every page in `npm run shots`.

### Screenshots reviewed (shots/, 390px and 1440px)

home, intake-step3, result-case1 (+ viewport-only top), memo-case1, register, about. Reviewed by Claude: verdict block, evidence drawer, stepper and memo render as designed at both widths; nav wraps to two lines at 390px, acceptable. Memo for Case 1 prints to one A4 page (checked by page count of the Playwright PDF).

### Improvements over the plan (and why)

1. Built through in one session on Seth's instruction instead of stopping at each checkpoint. Sign-off items are listed in LEGAL_NOTES.md instead.
2. Omnibus is law, so the "verify" badges the plan expected on dates are not needed; the Art 4 wording and the Art 49(2) position were corrected from the plan.
3. Added Q17b "built on a general-purpose model?" so the GPAI note has an input, and added the two new Art 5 prohibitions to the checklist.
4. Rules are typed objects with a predicate rather than a JSON DSL. Same auditability (id, citations, triggers in the trace), far less machinery.
5. Fonts self-hosted; Vite modulepreload polyfill disabled so the bundle has zero `fetch(`.
6. Extra tier "specialist review" for law enforcement / migration / justice / elections, and a verify-badged "Annex III area but no individuals affected" path, both of which the plan's table did not cover.
7. Power BI pack ships as one zip with a bridge table for the many-to-many between assessments and regulators.

### Gotchas

- Vite 8 must not be installed. Vitest 5 requires Vite 8, so Vitest is pinned to 4.x.
- TypeScript 6 rejects `baseUrl`; imports are relative.
- Playwright uses the chromium-headless-shell already on this machine (v1243 was downloaded during this session).
- The Bash tool on this machine failed to parse heredocs containing certain characters; the Write tool was used for source files.

### Next steps (after session 2)

1. **Seth:** paste PROOF_KIT_PROMPT.md into a Claude chat and review the four deliverables.
2. **Seth:** add the project to The Governance Layer site and bump the `?v=` cache-busters (needs the portfolio repo).
3. Optional: re-read the S.I. 366/2025 schedule when irishstatutebook.ie is reachable and clear the last verify items.

### Parking lot

- Import of `inventory.json` back into the register (the format round-trips already; only the UI button is missing).
- Per-answer inline errors on the multi-step form when jumping straight to "See the result" from an earlier step.
- Optional light theme; the portfolio is dark-only so this was not built.
