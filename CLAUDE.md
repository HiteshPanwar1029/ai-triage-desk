# AI Use-Case Triage Desk

- Read PLAN.md + HANDOVER.md first. Work only on the current phase. Stop at checkpoints unless told to run through.
- Rules are data (src/domain/legal/*). Engine is pure (src/domain/engine). Every conclusion needs a citation + trace.
- No runtime network calls, no API keys, no LLM at runtime. Fonts are self-hosted. tests/integrity/bundle.test.ts enforces this on dist/.
- Vite 7 pinned. Do not upgrade to Vite 8 (its Rolldown binary crashed on this machine).
- Design: The Governance Layer tokens only (src/index.css @theme). Copy: plain, human, short.
- Legal wording is paraphrase. Anything unconfirmed carries `status: 'verify'` and shows a badge.
- Never report done without headless screenshots you have looked at: `npm run build && npm run shots`, then open shots/*.png.
- Tests: `npm test`. Golden cases in tests/golden, integrity checks in tests/integrity. Every rule must fire in the coverage corpus.
- Update HANDOVER.md at the end of every session.
