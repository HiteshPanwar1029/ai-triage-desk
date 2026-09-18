import { describe, it, expect } from 'vitest'
import { evaluate } from '../../src/domain/engine/evaluate'
import { CASE_BY_ID } from '../../src/data/cases'
import { emptyIntake } from '../../src/domain/intake/schema'

const run = (id: string) => evaluate(CASE_BY_ID[id]!.intake)

describe('E1: emotion recognition on staff calls', () => {
  const a = run('edge-emotion-staff')
  it('is prohibited under Art 5(1)(f) and the verdict is Stop', () => {
    expect(a.aiact.tier).toBe('prohibited')
    expect(a.verdict).toBe('Stop')
    const f = a.findings.find((x) => x.ruleId === 'AIA-05-PROHIBITED')!
    expect(f.details?.join(' ')).toContain('Art 5(1)(f)')
    expect(f.dateId).toBe('art5-prohibitions')
  })
  it('does not also fire Art 50 or high-risk rules', () => {
    const ids = a.findings.map((f) => f.ruleId)
    expect(ids).not.toContain('AIA-06-HIGH-RISK')
    expect(ids).not.toContain('AIA-50-EMOTION-BIOMETRIC')
  })
})

describe('E2: loan document pre-sorter, no profiling', () => {
  const a = run('edge-loan-docs')
  it('takes the Art 6(3) derogation and asks for the Art 6(4) note', () => {
    expect(a.aiact.tier).toBe('not-high-risk-derogation')
    const f = a.findings.find((x) => x.ruleId === 'AIA-06-3-DEROGATION')!
    expect(f.condition?.acceptance).toMatch(/Art 6\(4\)/)
  })
  it('would become high-risk if it profiled people', () => {
    const b = evaluate({ ...CASE_BY_ID['edge-loan-docs']!.intake, profiling: true })
    expect(b.aiact.tier).toBe('high-risk')
    expect(b.findings.map((f) => f.ruleId)).toContain('AIA-06-3-PROFILING')
  })
})

describe('E3: no personal data at all', () => {
  const a = run('edge-no-personal-data')
  it('is GDPR not engaged, minimal risk, verdict Go', () => {
    expect(a.gdpr.engaged).toBe(false)
    expect(a.gdpr.dpia).toBe('not-engaged')
    expect(a.aiact.tier).toBe('minimal')
    expect(a.verdict).toBe('Go')
    expect(a.conditions).toHaveLength(0)
    expect(a.inherentRisk).toBe('L')
  })
})

describe('Determinism', () => {
  it('same input gives the same output', () => {
    const i = CASE_BY_ID['life-underwriting']!.intake
    expect(JSON.stringify(evaluate(i))).toBe(JSON.stringify(evaluate(structuredClone(i))))
  })
  it('rejects an invalid intake', () => {
    expect(() => evaluate({ ...emptyIntake(), functions: [] })).toThrow()
  })
})

describe('Other paths', () => {
  it('specialist areas are flagged for review with a verify badge', () => {
    const a = evaluate({ ...emptyIntake(), name: 'x', description: 'y', functions: ['other'], area: 'specialist' })
    expect(a.aiact.tier).toBe('specialist-review')
    expect(a.findings.find((f) => f.ruleId === 'AIA-SPECIALIST')!.status).toBe('verify')
  })
  it('an Annex III area with no individuals affected is not high-risk but marked verify', () => {
    const a = evaluate({ ...emptyIntake(), name: 'x', description: 'y', functions: ['other'], area: 'credit', affected: 'businesses' })
    expect(a.aiact.tier).toBe('minimal')
    expect(a.findings.find((f) => f.ruleId === 'AIA-ANNEX3-NO-INDIVIDUALS')!.status).toBe('verify')
  })
  it('provider role on a high-risk system adds provider duties', () => {
    const a = evaluate({ ...CASE_BY_ID['life-underwriting']!.intake, role: 'both' })
    expect(a.findings.map((f) => f.ruleId)).toEqual(expect.arrayContaining(['AIA-PROVIDER-DUTIES', 'AIA-26-DEPLOYER-DUTIES']))
  })
  it('modifier role raises the Art 25 note', () => {
    const a = evaluate({ ...CASE_BY_ID['service-chatbot']!.intake, role: 'modifier' })
    expect(a.findings.map((f) => f.ruleId)).toContain('AIA-25-BECOMES-PROVIDER')
  })
  it('a public body deploying a high-risk system needs a FRIA on the org ground', () => {
    const a = evaluate({ ...CASE_BY_ID['cv-screening']!.intake, org: 'public_body' })
    const f = a.findings.find((x) => x.ruleId === 'AIA-27-FRIA')!
    expect(f.triggers[0]!.question).toMatch(/deploying/)
  })
  it('special category data at scale is a mandatory DPIA and needs an Art 9 condition', () => {
    const a = evaluate({ ...CASE_BY_ID['service-chatbot']!.intake, personalData: 'special' })
    const ids = a.findings.map((f) => f.ruleId)
    expect(ids).toContain('GDPR-35-3B')
    expect(ids).toContain('GDPR-09')
  })
  it("children's data raises the Art 8 obligation", () => {
    const a = evaluate({ ...CASE_BY_ID['service-chatbot']!.intake, personalData: 'children' })
    expect(a.findings.find((f) => f.ruleId === 'GDPR-09')!.title).toMatch(/Children/)
  })
  it('one WP248 criterion asks for a documented screening note', () => {
    const a = evaluate({ ...CASE_BY_ID['edge-no-personal-data']!.intake, personalData: 'ordinary', newTech: true })
    expect(a.gdpr.dpia).toBe('document-why-not')
    expect(a.verdict).toBe('Go with conditions')
  })
  it('zero WP248 criteria is not indicated', () => {
    const a = evaluate({ ...CASE_BY_ID['edge-no-personal-data']!.intake, personalData: 'ordinary' })
    expect(a.gdpr.dpia).toBe('not-indicated')
  })
  it('emotion or biometrics outside the bans triggers Art 50(3)', () => {
    const a = evaluate({ ...CASE_BY_ID['service-chatbot']!.intake, functions: ['biometrics'] })
    expect(a.findings.map((f) => f.ruleId)).toContain('AIA-50-EMOTION-BIOMETRIC')
  })
  it('an unregulated private company gets the no-sectoral-regulator note; critical infrastructure gets the CRU note', () => {
    const a = evaluate({ ...CASE_BY_ID['service-chatbot']!.intake, org: 'private' })
    expect(a.findings.map((f) => f.ruleId)).toContain('IE-UNREGULATED-SECTOR')
    const b = evaluate({ ...CASE_BY_ID['life-underwriting']!.intake, area: 'critical_infra' })
    expect(b.findings.map((f) => f.ruleId)).toContain('IE-CRU')
  })
  it('high-risk plus fully automated with no override is Redesign even without Art 22', () => {
    const a = evaluate({ ...CASE_BY_ID['life-underwriting']!.intake, decisionRole: 'automated', blocksAccess: true, oversight: { namedOwner: true, humanOverride: false }, personalData: 'none' })
    expect(a.gdpr.art22).toBe(false)
    expect(a.verdict).toBe('Redesign')
  })
  it('FRIA plus DPIA raises the Art 27(4) bridge note', () => {
    const a = run('life-underwriting')
    expect(a.findings.map((f) => f.ruleId)).toContain('GDPR-27-4-BRIDGE')
  })
})
