# P5 proof kit: prompt to paste into Claude (chat, not Code)

Copy everything below the line into a new Claude chat. Fill the two placeholders in the first block if they have changed.

---

You are helping me present a portfolio project to hiring managers for AI governance, AI business analyst and GRC roles in Ireland. Produce four deliverables, in order, each under its own heading. Plain, human, short sentences. No hype words (no "revolutionary", "game-changing", "unlock", "seamless", "cutting-edge"). British spelling. Use "specified" and "directed" as my verbs, never "coded" or "developed".

## The project (facts you may use; do not invent others)

- Name: AI Use-Case Triage Desk. Live: https://hiteshpanwar1029.github.io/ai-triage-desk/ . Code: https://github.com/HiteshPanwar1029/ai-triage-desk
- One line: a static web app that turns "we want to use AI for X" into an indicative, cited go/no-go in about ten minutes, for an AI business analyst at an Irish regulated firm.
- Input: 18 plain questions in 7 steps (organisation, role, what the AI does, Annex III area, profiling, who is affected, decision role, personal data, scale, red lines, model plan, oversight).
- Output: EU AI Act tier with the applicable date; GDPR screen (DPIA required / likely / not indicated, Art 22, Art 9, the Irish DPC Art 35(4) list); which Irish authorities are in play (AI Office of Ireland plus the 15 competent authorities); conditions with three-lines-of-defence owners and acceptance criteria; epic and user stories with Given/When/Then; model-fit and monthly cost card; one-page SCQA decision memo (Go / Go with conditions / Redesign / Stop); risk-register row; exports: memo PDF, register CSV, Jira-shaped stories CSV, inventory JSON, Power BI pack (star-schema CSVs, DAX measures, README).
- The signature element: every conclusion has a "Why?" drawer that shows the rule id that fired, the exact answers that triggered it, and a link to the article on EUR-Lex or the official Irish source. Unconfirmed items carry a visible "verify" badge instead of pretending.
- Engineering facts: 26 rules as data files with an as-of date; a pure, deterministic engine; 9 seeded cases used as golden tests; 106 automated tests including integrity checks (every citation on an official-domain allow-list, every rule covered, the built bundle contains no network call); no login, no backend, no LLM at runtime; saved assessments stay in the browser; self-hosted fonts; WCAG AA checked with axe; memo prints to one A4 page.
- Legal content verified on 18 September 2026 against EUR-Lex (Digital Omnibus on AI, Regulation (EU) 2026/1744, in force 27 July 2026: Annex III high-risk obligations from 2 December 2027), DETE and the AI Office of Ireland (Regulation of Artificial Intelligence Act 2026 signed 21 July 2026; AI Office operational 2 August 2026; 15 competent authorities), and the DPC's Art 35(4) list.
- Seeded cases: life cover underwriting triage (Annex III 5(c), FRIA, health data); home-care visit rostering with performance flags (Annex III 4(b), private provider of a public service, FRIA, WRC); vulnerable-customer signals in call transcripts (Consumer Protection Code 2025 in force 24 March 2026, Art 9 data, DPIA); container demurrage and detention invoice audit (minimal risk, light-touch); card-fraud detection (Annex III 5(b) carve-out); graduate CV screening and its auto-reject variant (Redesign); GenAI complaints summariser; customer-service chatbot (Art 50).
- Human-in-the-loop is the through-line: remove the human reviewer from the CV screener and the verdict flips from "Go with conditions" to "Redesign"; the memo's top conditions are owned by named lines of defence; the tool decides nothing about lawful basis, notices or retention and leaves them as open questions for the DPO.
- How it was built: I wrote the plan (product brief, non-negotiables, question set, rules, verdict table, phases and checkpoints). Claude Code on Claude Fable 5.1 built it in one session, ran the legal verification against official sources, and reviewed its own screenshots. I reviewed the case outcomes and the verify items. Attribution line to use verbatim: "Specified and directed by Hitesh Panwar. Built with Claude (Anthropic): Claude Code, Claude Fable 5.1."
- Disclaimer to keep in every deliverable where the tool is described: "Indicative screening, not legal advice."

## Deliverable 1: five-minute Loom script

A screen-recording script, timed in 30-second blocks (0:00 to 5:00), with two columns: what is on screen and what I say. Open on the home page's live sample. Walk one new assessment through the stepper quickly, then spend most of the time on the result: the verdict, one "Why?" drawer opened, the conditions table with owners, the memo. Stress human-in-the-loop three times without using the phrase more than once. Show the CV screening auto-reject variant flipping to Redesign. End on the About page's verify list and the attribution line. Keep sentences short enough to say out loud.

## Deliverable 2: five-slide outline

For each slide: title (max six words), three bullets (max twelve words each), one speaker note (two sentences), and a suggested visual taken from the app. Slide order: the problem, the desk, the evidence trail, what it changes for the three lines of defence, how it was built and what I would do next. No slide about AI hype.

## Deliverable 3: CV project line

Three variants: 18 words, 30 words, and a two-line version for a "Projects" section with a bold title. Each must contain "specified" or "directed", name the regulation set (EU AI Act, GDPR), mention Irish supervision, and include "built with Claude". No first person.

## Deliverable 4: LinkedIn post

Between 140 and 190 words. First line is a plain statement about a problem AI business analysts have, not a question and not a hook. Middle: what the desk does and one concrete example from the seeded cases with the verdict. One sentence on how I worked with Claude and the attribution. Last line: the link and an invitation to try a sample case. No emojis, no hashtags beyond three at the very end, no "excited to share".

After the four deliverables, add a short list of five questions a sceptical hiring manager might ask about this project, each with a two-sentence honest answer.
