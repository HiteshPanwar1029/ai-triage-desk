/**
 * Model-fit and cost card. Picks a class of model for the task, never a vendor
 * recommendation, and shows three priced options with the assumptions.
 */
import data from './models.json'
import type { Intake } from '../intake/schema'
import type { Status } from '../legal/types'

export interface ModelPrice {
  id: string
  name: string
  vendor: string
  class: 'frontier' | 'mid-high' | 'mid' | 'small' | 'classifier'
  class_label: string
  input_usd_per_mtok: number
  output_usd_per_mtok: number
  cache_read_usd_per_mtok?: number
  notes: string
  as_of: string
  source_url: string
  status: Status
}

export const MODELS = data.models as ModelPrice[]
export const PRICES_AS_OF = data.as_of
export const MODEL_BY_ID: Record<string, ModelPrice> = Object.fromEntries(MODELS.map((m) => [m.id, m]))

export interface CostOption {
  label: string
  model: ModelPrice
  /** Share of volume that hits this model (1 = all requests). */
  share: number
  monthlyUsd: number
}

export interface CostCard {
  taskType: Intake['modelPlan']['taskType']
  pattern: string
  rationale: string
  options: CostOption[]
  cascade?: { label: string; parts: CostOption[]; monthlyUsd: number; assumption: string }
  assumptions: string[]
  residency?: { flag: string; checklist: string[] }
  pricesAsOf: string
}

export function monthlyCost(m: ModelPrice, plan: Intake['modelPlan'], share = 1): number {
  const perRequest = (plan.avgInputTokens * m.input_usd_per_mtok + plan.avgOutputTokens * m.output_usd_per_mtok) / 1e6
  return round2(plan.volumePerMonth * share * perRequest)
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function opt(id: string, label: string, plan: Intake['modelPlan'], share = 1): CostOption {
  const model = MODEL_BY_ID[id]
  if (!model) throw new Error(`Unknown model ${id}`)
  return { label, model, share, monthlyUsd: monthlyCost(model, plan, share) }
}

const RESIDENCY_CHECKLIST = [
  'Where is inference run, and can the vendor commit to EU processing in the contract?',
  'Retention: how long are prompts and outputs kept, and is zero-retention available?',
  'Is customer data used to train or improve the vendor model? Get a written no.',
  'Sub-processors: who else sees the data, and where?',
  'Version pinning: can we freeze the model version so behaviour does not change under us?',
  'Evaluation evidence: vendor benchmarks are not enough; test on our own data.',
]

export function costCard(intake: Intake): CostCard {
  const plan = intake.modelPlan
  const assumptions = [
    `${plan.volumePerMonth.toLocaleString('en-IE')} requests per month`,
    `${plan.avgInputTokens.toLocaleString('en-IE')} input and ${plan.avgOutputTokens.toLocaleString('en-IE')} output tokens per request`,
    'monthly = volume x (input tokens x input price + output tokens x output price) / 1,000,000',
    'No caching, batching or retries counted. Real bills are usually within 2x of this either way.',
  ]
  const residency = plan.euResidency
    ? {
        flag: 'EU data residency required. Only vendors that offer EU processing in the contract qualify.',
        checklist: RESIDENCY_CHECKLIST,
      }
    : undefined

  if (plan.taskType === 'classify') {
    const classifier = opt('typesafe-jev', 'Classifier', plan)
    const small = opt('claude-haiku-4-5', 'Small LLM', plan)
    const frontierEscalation = opt('claude-fable-5-1', 'Frontier LLM on the 20% low-confidence cases', plan, 0.2)
    return {
      taskType: plan.taskType,
      pattern: 'Cascade: cheap classifier first, frontier model only for flagged cases, human review on the rest.',
      rationale: 'Classification and routing rarely need a frontier model. A calibrated classifier or small model handles the bulk and escalates only what it flags. The TypeSafe SDE cascade pattern does this with per-field probabilities and a fixed threshold (0.7 in their cookbook), so one confident red flag escalates rather than being averaged away.',
      options: [classifier, small, opt('claude-sonnet-5', 'Mid LLM', plan)],
      cascade: {
        label: 'Classifier on everything plus frontier on the flagged 20%',
        parts: [classifier, frontierEscalation],
        monthlyUsd: round2(classifier.monthlyUsd + frontierEscalation.monthlyUsd),
        assumption: 'Assumes 20% of requests cross the escalation threshold and are re-run on the frontier model. The cookbook does not publish an escalation rate; measure yours on a sample before budgeting.',
      },
      assumptions,
      residency,
      pricesAsOf: PRICES_AS_OF,
    }
  }
  if (plan.taskType === 'summarise') {
    return {
      taskType: plan.taskType,
      pattern: 'Mid-tier LLM with human review.',
      rationale: 'Summaries and drafts are read by a person before anything happens. A mid-tier model is usually enough; step up only if quality checks fail.',
      options: [opt('claude-sonnet-5', 'Mid LLM (recommended)', plan), opt('claude-opus-5', 'Mid-high LLM', plan), opt('claude-fable-5-1', 'Frontier LLM', plan)],
      assumptions,
      residency,
      pricesAsOf: PRICES_AS_OF,
    }
  }
  return {
    taskType: plan.taskType,
    pattern: 'Frontier LLM with mandatory human review.',
    rationale: 'Reasoning with consequences deserves the strongest model and a person who signs off. The cost is the model; the control is the review.',
    options: [opt('claude-opus-5', 'Mid-high LLM', plan), opt('claude-fable-5-1', 'Frontier LLM (recommended)', plan), opt('gpt-6-astra', 'Frontier LLM (alternative)', plan)],
    assumptions,
    residency,
    pricesAsOf: PRICES_AS_OF,
  }
}
