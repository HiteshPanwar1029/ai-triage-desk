/**
 * Pure evaluator: (Intake) => Assessment. No I/O, no randomness, no dates from the clock.
 */
import type { Intake } from '../intake/schema'
import { IntakeSchema } from '../intake/schema'
import type { Finding, RuleContext, Rule, Tier, DpiaStatus, Owner, Status } from '../legal/types'
import { AIACT_RULES } from '../legal/aiact.rules'
import { GDPR_RULES } from '../legal/gdpr.rules'
import { IRELAND_RULES } from '../legal/ireland.rules'
import { getDate } from '../legal/dates'
import type { LegalDate } from '../legal/types'
import { LEGAL_AS_OF } from '../legal/sources'
import { decideVerdict, type Verdict, inherentRisk, type InherentRisk } from './verdict'

export const ENGINE_VERSION = '1.0.0'

export const ALL_RULES: Rule[] = [...AIACT_RULES, ...GDPR_RULES, ...IRELAND_RULES]
export const RULE_BY_ID: Record<string, Rule> = Object.fromEntries(ALL_RULES.map((r) => [r.id, r]))

export interface ConditionRow {
  ruleId: string
  title: string
  owner: Owner
  acceptance: string
  citations: string[]
  status: Status
}

export interface Assessment {
  engineVersion: string
  legalAsOf: string
  intake: Intake
  /** Every finding, in evaluation order. This is the trace. */
  findings: Finding[]
  aiact: {
    tier: Tier
    tierLabel: string
    annexPoint?: string
    applicationDate?: LegalDate
    findings: Finding[]
  }
  gdpr: {
    engaged: boolean
    dpia: DpiaStatus
    dpiaLabel: string
    art22: boolean
    findings: Finding[]
  }
  ireland: {
    findings: Finding[]
  }
  verdict: Verdict
  verdictReason: string
  conditions: ConditionRow[]
  openQuestions: Finding[]
  inherentRisk: InherentRisk
}

export const TIER_LABELS: Record<Tier, string> = {
  prohibited: 'Prohibited',
  'high-risk': 'High-risk (Annex III)',
  'not-high-risk-excluded': 'Not high-risk (Annex III carve-out)',
  'not-high-risk-derogation': 'Not high-risk (Art 6(3) derogation)',
  minimal: 'Minimal risk',
  'specialist-review': 'Specialist review needed',
}

export const DPIA_LABELS: Record<DpiaStatus, string> = {
  required: 'DPIA required',
  'document-why-not': 'DPIA likely not needed. Document why.',
  'not-indicated': 'DPIA not indicated',
  'not-engaged': 'GDPR not engaged',
}

function newContext(): RuleContext {
  return {
    highRisk: false,
    prohibited: false,
    art22: false,
    dpia: 'not-indicated',
    fria: false,
    art50: false,
    personalData: true,
  }
}

export function evaluate(raw: Intake): Assessment {
  const intake = IntakeSchema.parse(raw)
  const ctx = newContext()
  const findings: Finding[] = []
  for (const rule of ALL_RULES) {
    for (const f of rule.evaluate(intake, ctx)) findings.push(f)
  }

  const tier: Tier = ctx.tier ?? 'minimal'
  const conditions: ConditionRow[] = findings
    .filter((f) => f.condition)
    .map((f) => ({
      ruleId: f.ruleId,
      title: f.title,
      owner: f.condition!.owner,
      acceptance: f.condition!.acceptance,
      citations: f.citations,
      status: f.status,
    }))

  const { verdict, reason } = decideVerdict({ intake, ctx, tier, conditions })
  const tierDate = tier === 'high-risk' || tier === 'not-high-risk-derogation' ? getDate('annex3-high-risk') : tier === 'prohibited' ? getDate('art5-prohibitions') : undefined

  return {
    engineVersion: ENGINE_VERSION,
    legalAsOf: LEGAL_AS_OF,
    intake,
    findings,
    aiact: {
      tier,
      tierLabel: TIER_LABELS[tier],
      annexPoint: ctx.annexPoint,
      applicationDate: tierDate,
      findings: findings.filter((f) => f.domain === 'aiact'),
    },
    gdpr: {
      engaged: ctx.personalData,
      dpia: ctx.dpia,
      dpiaLabel: DPIA_LABELS[ctx.dpia],
      art22: ctx.art22,
      findings: findings.filter((f) => f.domain === 'gdpr'),
    },
    ireland: {
      findings: findings.filter((f) => f.domain === 'ireland'),
    },
    verdict,
    verdictReason: reason,
    conditions,
    openQuestions: findings.filter((f) => f.kind === 'open-question'),
    inherentRisk: inherentRisk({ highRisk: ctx.highRisk || ctx.prohibited, art22: ctx.art22, dpia: ctx.dpia, art50: ctx.art50 }),
  }
}
