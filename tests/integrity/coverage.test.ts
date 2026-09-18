import { describe, it, expect } from 'vitest'
import { ALL_RULES, evaluate } from '../../src/domain/engine/evaluate'
import { ALL_CASES, CASE_BY_ID } from '../../src/data/cases'
import type { Intake } from '../../src/domain/intake/schema'

/**
 * Every rule must fire for at least one intake in this corpus: the seeded cases
 * plus the variants used across the golden tests.
 */
const c = (id: string) => CASE_BY_ID[id]!.intake
const variants: Intake[] = [
  { ...c('edge-loan-docs'), profiling: true },
  { ...c('credit-prescoring'), role: 'both' },
  { ...c('service-chatbot'), role: 'modifier' },
  { ...c('service-chatbot'), personalData: 'special' },
  { ...c('service-chatbot'), functions: ['biometrics'] },
  { ...c('service-chatbot'), org: 'private' },
  { ...c('credit-prescoring'), area: 'critical_infra' },
  { ...c('credit-prescoring'), area: 'specialist' },
  { ...c('credit-prescoring'), affected: 'businesses' },
]

describe('Rule coverage', () => {
  const corpus = [...ALL_CASES.map((x) => x.intake), ...variants]
  const fired = new Set(corpus.flatMap((i) => evaluate(i).findings.map((f) => f.ruleId)))
  for (const r of ALL_RULES) {
    it(`${r.id} fires for at least one case`, () => {
      expect(fired.has(r.id)).toBe(true)
    })
  }
})
