import type { Intake } from '../intake/schema'
import { QUESTION_BY_PATH, labelFor, ANNEX3_AREAS } from '../intake/schema'
import type { Trigger } from './types'

function get(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined), obj)
}

/** Build triggers from intake paths, using the question label and the option label. */
export function trig(intake: Intake, ...paths: string[]): Trigger[] {
  return paths.map((p) => ({
    question: QUESTION_BY_PATH[p]?.label ?? p,
    value: labelFor(p, get(intake, p)),
  }))
}

/** A trigger for one selected item inside a multi-select or checklist. */
export function trigItem(path: string, value: string): Trigger {
  const q = QUESTION_BY_PATH[path]
  return { question: q?.label ?? path, value: q?.options?.find((o) => o.value === value)?.label ?? value }
}

export const has = (intake: Intake, fn: Intake['functions'][number]) => intake.functions.includes(fn)

export const affectsIndividuals = (intake: Intake) => intake.affected === 'customers' || intake.affected === 'employees'

export const isAnnex3Area = (intake: Intake) => intake.area in ANNEX3_AREAS

export const isDeployerRole = (intake: Intake) => intake.role === 'deployer' || intake.role === 'both' || intake.role === 'modifier'

export const isProviderRole = (intake: Intake) => intake.role === 'provider' || intake.role === 'both' || intake.role === 'modifier'

export const DEROGATION_ROLES = new Set(['narrow_procedural', 'improves_human', 'detects_patterns', 'preparatory'])

/** WP243 / WP248 "large scale": treated as anything from 1,000 people up. Documented on the About page. */
export const isLargeScale = (intake: Intake) => intake.scale !== 'lt1k'
