# AI Use-Case Triage Desk

**Can we use AI for this?** Answer eighteen plain questions and get a go or no-go you can trace back to the law.

**[Try it live](https://hiteshpanwar1029.github.io/ai-triage-desk/)** · [See a sample: AI screening of graduate CVs](https://hiteshpanwar1029.github.io/ai-triage-desk/case/cv-screening)

![The result for an AI tool that screens graduate CVs: go with conditions, high-risk under the EU AI Act, DPIA required](docs/screenshot.png)

A static web app that turns "we want to use AI for X" into an indicative, cited go/no-go in about ten minutes, for an AI business analyst at an Irish regulated firm.

What you get:

1. EU AI Act classification: tier, applicable dates, obligations for your role.
2. GDPR screen: DPIA required / likely / not indicated, Art 22 flag, special-category flag, the DPC Art 35(4) list.
3. Irish supervisory map: which of the 15 competent authorities (plus the AI Office of Ireland) are in play.
4. Requirements: epic, user stories and Given/When/Then acceptance criteria.
5. Model-fit and cost card: which class of model suits the task, with monthly estimates.
6. One-page SCQA decision memo: **Go / Go with conditions / Redesign / Stop**.
7. Risk-register row with three-lines-of-defence ownership.
8. Exports: memo (print to PDF), register CSV, Jira-style stories CSV, inventory JSON, Power BI pack.

Every conclusion shows the rule that fired, the answers that triggered it, and a citation to EUR-Lex or the official Irish source. Anything not confirmed at build time carries a visible **verify** badge.

**Indicative screening, not legal advice.**

## Principles

- Deterministic rules engine: same input, same output. Rules are data files with an `as_of` date (`src/domain/legal`).
- Local-first: no login, no backend, no network call at runtime. Fonts are bundled. Saved assessments live in IndexedDB.
- Original wording: the law is paraphrased; citations link to the official text.

## Run it

```
npm install
npm run dev        # local dev server
npm test           # 106 tests: golden cases, edge cases, integrity checks
npm run build      # tsc + vite build
npm run shots      # headless screenshots at 390px and 1440px + axe + A4 memo check (needs a build)
```

Deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Layout

```
src/domain/intake      questions, options, Zod schema
src/domain/legal       sources (citations), dates, AI Act / GDPR / Ireland rules
src/domain/engine      pure evaluator and verdict table
src/domain/requirements, modelfit, memo, register, export
src/data/cases.ts      seeded cases (also the golden tests)
src/ui                 screens and components
src/store              Zustand draft + Dexie persistence
tests/golden, tests/integrity
```

See `PLAN.md` for the brief, `LEGAL_NOTES.md` for what the verification pass found, and `HANDOVER.md` for session notes.

## Attribution

Specified and directed by Hitesh Panwar. Built with Claude (Anthropic): Claude Code, Claude Fable 5.1.
