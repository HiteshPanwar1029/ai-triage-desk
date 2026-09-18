import { describe, it, expect } from 'vitest'
import { evaluate } from '../../src/domain/engine/evaluate'
import { CASE_BY_ID } from '../../src/data/cases'

const run = (id: string) => evaluate(CASE_BY_ID[id]!.intake)
const fired = (id: string) => run(id).findings.map((f) => f.ruleId)

describe('Case 1: personal-loan credit pre-scoring', () => {
  const a = run('credit-prescoring')
  it('is high-risk under Annex III 5(b)', () => {
    expect(a.aiact.tier).toBe('high-risk')
    expect(a.aiact.annexPoint).toBe('Annex III point 5(b)')
    expect(a.aiact.applicationDate?.date).toBe('2027-12-02')
  })
  it('requires a FRIA', () => {
    expect(fired('credit-prescoring')).toContain('AIA-27-FRIA')
  })
  it('requires a DPIA under Art 35(3)(a) and does not trigger Art 22', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(fired('credit-prescoring')).toContain('GDPR-35-3A')
    expect(a.gdpr.art22).toBe(false)
  })
  it('is Go with conditions, supervised by the Central Bank and the DPC', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(fired('credit-prescoring')).toEqual(expect.arrayContaining(['IE-CBI', 'IE-DPC', 'IE-AIOFFICE']))
    expect(a.inherentRisk).toBe('H')
  })
})

describe('Case 2: card-fraud detection', () => {
  const a = run('card-fraud')
  it('is not high-risk thanks to the 5(b) fraud carve-out', () => {
    expect(a.aiact.tier).toBe('not-high-risk-excluded')
    expect(fired('card-fraud')).toContain('AIA-06-ANNEX3-FRAUD-EXCL')
    expect(fired('card-fraud')).not.toContain('AIA-06-HIGH-RISK')
  })
  it('requires a DPIA on WP248 (large scale, monitoring, innovative)', () => {
    expect(a.gdpr.dpia).toBe('required')
    const wp = a.findings.find((f) => f.ruleId === 'GDPR-WP248')!
    expect(wp.kind).toBe('obligation')
    expect(wp.triggers.map((t) => t.question)).toEqual(
      expect.arrayContaining(['Systematic monitoring', 'Large scale', 'Innovative use or new technology']),
    )
  })
  it('is Go with conditions, GDPR-driven', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(a.inherentRisk).toBe('M')
  })
})

describe('Case 3: graduate CV screening', () => {
  const a = run('cv-screening')
  it('is high-risk under Annex III 4(a)', () => {
    expect(a.aiact.tier).toBe('high-risk')
    expect(a.aiact.annexPoint).toBe('Annex III point 4(a)')
  })
  it('requires a DPIA and is Go with conditions', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(a.verdict).toBe('Go with conditions')
  })
  it('names the WRC as a likely authority, marked verify', () => {
    const wrc = a.findings.find((f) => f.ruleId === 'IE-WRC')!
    expect(wrc.status).toBe('verify')
  })
})

describe('Case 3 variant: auto-reject with no human', () => {
  const a = run('cv-screening-auto')
  it('triggers Art 22 and comes back as Redesign', () => {
    expect(a.gdpr.art22).toBe(true)
    expect(a.verdict).toBe('Redesign')
    expect(a.inherentRisk).toBe('H')
  })
})

describe('Case 4: GenAI complaints summariser', () => {
  const a = run('complaints-summariser')
  it('is minimal risk with an Art 50 note', () => {
    expect(a.aiact.tier).toBe('minimal')
    expect(fired('complaints-summariser')).toContain('AIA-50-SYNTHETIC')
  })
  it('lets WP248 decide: two criteria (large scale, innovative) means DPIA required', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(a.verdict).toBe('Go with conditions')
  })
})

describe('Case 5: customer-service chatbot', () => {
  const a = run('service-chatbot')
  it('is minimal risk with the Art 50(1) disclosure duty', () => {
    expect(a.aiact.tier).toBe('minimal')
    expect(fired('service-chatbot')).toContain('AIA-50-CHAT')
  })
  it('is Go with conditions', () => {
    expect(a.verdict).toBe('Go with conditions')
  })
})
