import type { Intake } from '../intake/schema'
import type { RuleContext, Tier, DpiaStatus } from '../legal/types'
import type { ConditionRow } from './evaluate'

export type Verdict = 'Stop' | 'Redesign' | 'Go with conditions' | 'Go'

export const VERDICT_ORDER: Verdict[] = ['Stop', 'Redesign', 'Go with conditions', 'Go']

interface VerdictInput {
  intake: Intake
  ctx: RuleContext
  tier: Tier
  conditions: ConditionRow[]
}

/**
 * Verdict table (see PLAN section 5.4):
 *  Stop: prohibited.
 *  Redesign: high-risk and fully automated with no human override; or Art 22 applies and no human override exists.
 *  Go with conditions: any condition was raised (high-risk, DPIA, Art 50, FRIA, derogation documentation, ...).
 *  Go: nothing to do beyond literacy.
 */
export function decideVerdict({ intake, ctx, conditions }: VerdictInput): { verdict: Verdict; reason: string } {
  if (ctx.prohibited) {
    return { verdict: 'Stop', reason: 'A prohibited practice under Art 5 was selected. No safeguard makes it lawful.' }
  }
  const noOverride = !intake.oversight.humanOverride
  if (ctx.highRisk && intake.decisionRole === 'automated' && noOverride) {
    return {
      verdict: 'Redesign',
      reason: 'A high-risk system deciding on its own with no human override cannot meet Art 14 and Art 26 oversight. Add a real human check before rerunning.',
    }
  }
  if (ctx.art22 && noOverride) {
    return {
      verdict: 'Redesign',
      reason: 'Art 22 applies and there is no human intervention route. Either add a human decision step or design the Art 22(3) safeguards in.',
    }
  }
  if (conditions.length > 0) {
    const owners = new Set(conditions.map((c) => c.owner))
    return {
      verdict: 'Go with conditions',
      reason: `${conditions.length} condition${conditions.length > 1 ? 's' : ''} across ${owners.size} owner${owners.size > 1 ? 's' : ''} must be met before go-live.`,
    }
  }
  return { verdict: 'Go', reason: 'Minimal risk under the AI Act and no DPIA indicators. Keep AI literacy and the screening note on file.' }
}

export type InherentRisk = 'H' | 'M' | 'L'

/** Documented on the About page: H = high-risk or Art 22; M = DPIA required or Art 50; L = otherwise. */
export function inherentRisk(input: { highRisk: boolean; art22: boolean; dpia: DpiaStatus; art50: boolean }): InherentRisk {
  if (input.highRisk || input.art22) return 'H'
  if (input.dpia === 'required' || input.art50) return 'M'
  return 'L'
}
