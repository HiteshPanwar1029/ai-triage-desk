import { describe, it, expect } from 'vitest'
import { SOURCES, SOURCE_BY_ID, OFFICIAL_DOMAINS } from '../../src/domain/legal/sources'
import { DATES, DATE_BY_ID } from '../../src/domain/legal/dates'
import { ALL_RULES, evaluate } from '../../src/domain/engine/evaluate'
import { ALL_CASES } from '../../src/data/cases'
import { QUESTIONS } from '../../src/domain/intake/schema'
import { AUTHORITIES } from '../../src/domain/legal/ireland.rules'
import { MODELS } from '../../src/domain/modelfit/estimate'

const ISO = /^\d{4}-\d{2}-\d{2}$/

describe('Citation registry', () => {
  it('has unique ids and as_of dates', () => {
    const ids = SOURCES.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of SOURCES) expect(s.as_of).toMatch(ISO)
  })
  it('every URL is https and on the official-domain allow-list', () => {
    for (const s of SOURCES) {
      const u = new URL(s.url)
      expect(u.protocol, s.id).toBe('https:')
      const ok = OFFICIAL_DOMAINS.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`))
      expect(ok, `${s.id} -> ${u.hostname}`).toBe(true)
    }
  })
  it('every rule cites at least one registered source', () => {
    for (const r of ALL_RULES) {
      expect(r.citations.length, r.id).toBeGreaterThan(0)
      for (const c of r.citations) expect(SOURCE_BY_ID[c], `${r.id} -> ${c}`).toBeDefined()
    }
  })
  it('every date has a valid ISO date and a registered source', () => {
    for (const d of DATES) {
      expect(d.date).toMatch(ISO)
      expect(SOURCE_BY_ID[d.sourceId], d.id).toBeDefined()
    }
  })
  it('every authority cites a registered source', () => {
    for (const a of AUTHORITIES) expect(SOURCE_BY_ID[a.sourceId], a.id).toBeDefined()
    expect(AUTHORITIES).toHaveLength(16) // 15 competent authorities + the AI Office
  })
  it('every question "why we ask" points to a real rule or a known pseudo-rule', () => {
    const known = new Set([...ALL_RULES.map((r) => r.id), 'VERDICT', 'MODELFIT'])
    for (const q of QUESTIONS) for (const w of q.why) expect(known.has(w), `${q.id} -> ${w}`).toBe(true)
  })
  it('every model price has an as_of date and a status', () => {
    for (const m of MODELS) {
      expect(m.as_of).toMatch(ISO)
      expect(['confirmed', 'verify']).toContain(m.status)
    }
  })
})

describe('Findings', () => {
  const all = ALL_CASES.map((c) => evaluate(c.intake))
  it('every finding carries at least one citation, a trigger and a status', () => {
    for (const a of all) {
      for (const f of a.findings) {
        expect(f.citations.length, f.ruleId).toBeGreaterThan(0)
        for (const c of f.citations) expect(SOURCE_BY_ID[c], `${f.ruleId} -> ${c}`).toBeDefined()
        expect(f.triggers.length, f.ruleId).toBeGreaterThan(0)
        expect(['confirmed', 'verify']).toContain(f.status)
        if (f.dateId) expect(DATE_BY_ID[f.dateId], `${f.ruleId} -> ${f.dateId}`).toBeDefined()
      }
    }
  })
  it('the rule ids on findings match the rule that produced them', () => {
    const ids = new Set(ALL_RULES.map((r) => r.id))
    for (const a of all) for (const f of a.findings) expect(ids.has(f.ruleId), f.ruleId).toBe(true)
  })
})
