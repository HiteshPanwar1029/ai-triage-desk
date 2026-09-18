import { describe, it, expect } from 'vitest'
import { evaluate } from '../../src/domain/engine/evaluate'
import { CASE_BY_ID, CASES } from '../../src/data/cases'
import { generateRequirements, allStories } from '../../src/domain/requirements/templates'
import { costCard, monthlyCost, MODEL_BY_ID } from '../../src/domain/modelfit/estimate'
import { buildMemo } from '../../src/domain/memo/scqa'
import { toRegisterRow, plusOneYear } from '../../src/domain/register/row'
import { toCsv, csvCell } from '../../src/domain/export/csv'
import { storiesCsv } from '../../src/domain/export/jira'
import { powerBiPack } from '../../src/domain/export/powerbi'
import { buildZip, crc32 } from '../../src/domain/export/zip'
import { inventoryJson } from '../../src/domain/export/json'
import { memoMarkdown, requirementsMarkdown } from '../../src/domain/export/markdown'

const a1 = evaluate(CASE_BY_ID['life-underwriting']!.intake)
const meta = { id: 'TR-0001', createdAt: '2026-09-18T10:00:00.000Z', updatedAt: '2026-09-18T10:00:00.000Z', owner: 'Head of Protection Underwriting', reviewer: 'Compliance', status: 'Draft' as const, nextReviewDate: '2027-09-18' }

describe('Requirements generator', () => {
  const r = generateRequirements(a1)
  it('builds an epic from the name and audience', () => {
    expect(r.epic.summary).toBe('Deploy Life cover automated underwriting triage for customers (individuals)')
  })
  it('creates one capability story per function and governance stories for fired rules', () => {
    expect(r.capability).toHaveLength(2)
    const g = r.governance.map((s) => s.summary)
    expect(g).toEqual(expect.arrayContaining(['Human oversight and override', 'DPIA sign-off gate', 'FRIA sign-off gate', 'Art 9 condition documented', 'AI literacy training before access', 'Pre-launch fairness test', 'Monthly drift report', 'Explanation on request']))
    for (const s of r.governance) expect(s.acceptance.every((x) => /^Given .* when .*then /i.test(x))).toBe(true)
  })
  it('exports a Jira-shaped CSV with the five columns', () => {
    const csv = storiesCsv(allStories(r))
    expect(csv.startsWith('﻿Summary,Description,Issue Type,Epic Link,Labels\r\n')).toBe(true)
    expect(csv).toContain('Epic,,')
  })
  it('renders markdown', () => {
    expect(requirementsMarkdown(r)).toContain('## Governance stories')
  })
})

describe('Model fit', () => {
  it('computes monthly cost with the documented formula', () => {
    const plan = { taskType: 'classify' as const, builtOnGpai: false, volumePerMonth: 1000, avgInputTokens: 1000, avgOutputTokens: 100, euResidency: true }
    // 1000 * (1000*2 + 100*10) / 1e6 = 3.0
    expect(monthlyCost(MODEL_BY_ID['claude-sonnet-5']!, plan)).toBe(3)
  })
  it('picks a cascade for classification and flags EU residency', () => {
    const card = costCard(a1.intake)
    expect(card.cascade).toBeDefined()
    expect(card.options).toHaveLength(3)
    expect(card.residency?.checklist.length).toBeGreaterThan(3)
    expect(card.cascade!.monthlyUsd).toBeCloseTo(card.cascade!.parts.reduce((n, p) => n + p.monthlyUsd, 0), 1)
  })
  it('picks mid-tier for summarising and frontier for reasoning', () => {
    expect(costCard(CASE_BY_ID['complaints-summariser']!.intake).options[0]!.model.id).toBe('claude-sonnet-5')
    expect(costCard({ ...a1.intake, modelPlan: { ...a1.intake.modelPlan, taskType: 'reasoning' } }).pattern).toMatch(/Frontier/)
  })
})

describe('Memo, register, exports', () => {
  it('builds an SCQA memo with evidence rows for every finding', () => {
    const m = buildMemo(a1)
    expect(m.answer.verdict).toBe('Go with conditions')
    expect(m.evidence).toHaveLength(a1.findings.length)
    expect(m.answer.topConditions).toHaveLength(3)
    expect(memoMarkdown(m)).toContain('Indicative screening')
  })
  it('builds a register row', () => {
    const row = toRegisterRow(a1, meta)
    expect(row.fria).toBe('Y')
    expect(row.inherentRisk).toBe('H')
    expect(row.keyConditions.split(' | ')).toHaveLength(3)
    expect(plusOneYear('2026-09-18')).toBe('2027-09-18')
  })
  it('escapes CSV correctly', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(toCsv([['x', 1]])).toBe('﻿x,1\r\n')
  })
  it('builds a Power BI pack with the star schema and a DAX file', () => {
    const records = CASES.map((c, i) => ({ meta: { ...meta, id: `TR-${i + 1}` }, assessment: evaluate(c.intake) }))
    const pack = powerBiPack(records)
    const names = pack.map((p) => p.name)
    expect(names).toEqual(['fact_assessment.csv', 'dim_tier.csv', 'dim_regulator.csv', 'dim_condition.csv', 'bridge_assessment_regulator.csv', 'measures.dax', 'POWERBI_README.md'])
    const fact = pack[0]!.content.split('\r\n')
    expect(fact).toHaveLength(CASES.length + 2)
    const dax = pack.find((p) => p.name === 'measures.dax')!.content
    // every measure has balanced parentheses and a name before "="
    const measures = dax.split(/\n\n+/).filter((b) => /=/.test(b) && !b.startsWith('//'))
    expect(measures.length).toBeGreaterThanOrEqual(8)
    for (const m of measures) {
      const open = (m.match(/\(/g) ?? []).length
      const close = (m.match(/\)/g) ?? []).length
      expect(open, m.split('\n')[0]).toBe(close)
      expect(m).toMatch(/^[A-Za-z%][^=\n]*=\s*/)
    }
  })
  it('writes a valid stored zip', () => {
    const zip = buildZip([{ name: 'a.txt', content: 'hello' }])
    expect(zip[0]).toBe(0x50)
    expect(zip[1]).toBe(0x4b)
    expect(crc32(new TextEncoder().encode('hello'))).toBe(0x3610a686)
    // end-of-central-directory signature at the end
    const sig = zip.slice(zip.length - 22, zip.length - 18)
    expect(Array.from(sig)).toEqual([0x50, 0x4b, 0x05, 0x06])
  })
  it('writes inventory json that round-trips the intake', () => {
    const js = JSON.parse(inventoryJson([{ meta, assessment: a1 }], '2026-09-18T10:00:00.000Z'))
    expect(js.assessments[0].intake).toEqual(a1.intake)
    expect(evaluate(js.assessments[0].intake).verdict).toBe(a1.verdict)
  })
})
