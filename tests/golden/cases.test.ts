import { describe, it, expect } from 'vitest'
import { evaluate } from '../../src/domain/engine/evaluate'
import { CASE_BY_ID } from '../../src/data/cases'

const run = (id: string) => evaluate(CASE_BY_ID[id]!.intake)
const fired = (id: string) => run(id).findings.map((f) => f.ruleId)

describe('Case 1: life cover automated underwriting triage', () => {
  const a = run('life-underwriting')
  it('is high-risk under Annex III 5(c) with the deferred date', () => {
    expect(a.aiact.tier).toBe('high-risk')
    expect(a.aiact.annexPoint).toBe('Annex III point 5(c)')
    expect(a.aiact.applicationDate?.date).toBe('2027-12-02')
  })
  it('requires a FRIA on the insurance ground', () => {
    const f = a.findings.find((x) => x.ruleId === 'AIA-27-FRIA')!
    expect(f).toBeDefined()
    expect(f.triggers[0]!.question).toMatch(/area/)
  })
  it('requires a DPIA on both Art 35(3)(a) and 35(3)(b), needs an Art 9 condition, no Art 22', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(fired('life-underwriting')).toEqual(expect.arrayContaining(['GDPR-35-3A', 'GDPR-35-3B', 'GDPR-09', 'GDPR-27-4-BRIDGE']))
    expect(a.gdpr.art22).toBe(false)
    // the second mandatory ground does not add a duplicate DPIA condition
    expect(a.conditions.filter((c) => c.ruleId.startsWith('GDPR-35')).length).toBe(1)
  })
  it('is Go with conditions across three owners, supervised by the Central Bank and the DPC', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(new Set(a.conditions.map((c) => c.owner)).size).toBe(3)
    expect(fired('life-underwriting')).toEqual(expect.arrayContaining(['IE-CBI', 'IE-DPC', 'IE-AIOFFICE']))
    expect(a.inherentRisk).toBe('H')
  })
})

describe('Case 2: home-care visit rostering and performance flags', () => {
  const a = run('homecare-rostering')
  it('is high-risk under Annex III 4(b)', () => {
    expect(a.aiact.tier).toBe('high-risk')
    expect(a.aiact.annexPoint).toBe('Annex III point 4(b)')
  })
  it('requires a FRIA because the provider delivers a public service', () => {
    const f = a.findings.find((x) => x.ruleId === 'AIA-27-FRIA')!
    expect(f.triggers[0]!.question).toMatch(/deploying/)
  })
  it('carries the workplace information duty under Art 26(7)', () => {
    const f = a.findings.find((x) => x.ruleId === 'AIA-26-DEPLOYER-DUTIES')!
    expect(f.details?.join(' ')).toMatch(/26\(7\)/)
  })
  it('requires a DPIA under Art 35(3)(a) and lands with the WRC and the DPC', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(fired('homecare-rostering')).toEqual(expect.arrayContaining(['GDPR-35-3A', 'IE-WRC', 'IE-DPC']))
    expect(a.findings.find((x) => x.ruleId === 'IE-WRC')!.status).toBe('confirmed')
  })
  it('is Go with conditions, inherent risk high', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(a.inherentRisk).toBe('H')
  })
})

describe('Case 3: vulnerable-customer signals in call transcripts', () => {
  const a = run('vulnerability-signals')
  it('is minimal risk under the AI Act (no Annex III area) with the GPAI note', () => {
    expect(a.aiact.tier).toBe('minimal')
    expect(fired('vulnerability-signals')).toContain('AIA-GPAI')
  })
  it('requires a DPIA on Art 35(3)(b) only, plus an Art 9 condition', () => {
    expect(a.gdpr.dpia).toBe('required')
    const ids = fired('vulnerability-signals')
    expect(ids).toContain('GDPR-35-3B')
    expect(ids).not.toContain('GDPR-35-3A')
    expect(ids).toContain('GDPR-09')
    expect(a.gdpr.art22).toBe(false)
  })
  it('matches DPC list item 5 (large-scale profiling)', () => {
    const f = a.findings.find((x) => x.ruleId === 'GDPR-DPC-LIST')!
    expect(f.details).toEqual(expect.arrayContaining([expect.stringMatching(/^Item 5/)]))
  })
  it('is Go with conditions, inherent risk medium', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(a.inherentRisk).toBe('M')
  })
})

describe('Case 4: container demurrage and detention invoice audit', () => {
  const a = run('dnd-audit')
  it('is minimal risk and the fraud function does not count as monitoring people', () => {
    expect(a.aiact.tier).toBe('minimal')
    const wp = a.findings.find((f) => f.ruleId === 'GDPR-WP248')!
    expect(wp.triggers.map((t) => t.question)).not.toContain('Systematic monitoring')
  })
  it('asks only for a documented screening note (one WP248 criterion)', () => {
    expect(a.gdpr.dpia).toBe('document-why-not')
  })
  it('has no sectoral regulator beyond the DPC and the AI Office', () => {
    const ids = fired('dnd-audit')
    expect(ids).toEqual(expect.arrayContaining(['IE-AIOFFICE', 'IE-DPC', 'IE-UNREGULATED-SECTOR']))
    expect(ids).not.toContain('IE-CBI')
  })
  it('is Go with conditions, inherent risk low', () => {
    expect(a.verdict).toBe('Go with conditions')
    expect(a.inherentRisk).toBe('L')
    expect(a.conditions.length).toBe(2)
  })
})

describe('Case 5: card-fraud detection', () => {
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

describe('Case 6: graduate CV screening', () => {
  const a = run('cv-screening')
  it('is high-risk under Annex III 4(a)', () => {
    expect(a.aiact.tier).toBe('high-risk')
    expect(a.aiact.annexPoint).toBe('Annex III point 4(a)')
  })
  it('requires a DPIA and is Go with conditions', () => {
    expect(a.gdpr.dpia).toBe('required')
    expect(a.verdict).toBe('Go with conditions')
  })
  it('names the WRC as supervisor', () => {
    expect(fired('cv-screening')).toContain('IE-WRC')
  })
})

describe('Case 6 variant: auto-reject with no human', () => {
  const a = run('cv-screening-auto')
  it('triggers Art 22 and comes back as Redesign', () => {
    expect(a.gdpr.art22).toBe(true)
    expect(a.verdict).toBe('Redesign')
    expect(a.inherentRisk).toBe('H')
  })
})

describe('Case 7: GenAI complaints summariser', () => {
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

describe('Case 8: customer-service chatbot', () => {
  const a = run('service-chatbot')
  it('is minimal risk with the Art 50(1) disclosure duty', () => {
    expect(a.aiact.tier).toBe('minimal')
    expect(fired('service-chatbot')).toContain('AIA-50-CHAT')
  })
  it('is Go with conditions', () => {
    expect(a.verdict).toBe('Go with conditions')
  })
})
