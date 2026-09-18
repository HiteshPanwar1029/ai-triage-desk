/**
 * Shared types for the legal layer. Rules are data objects with a pure
 * `evaluate` function; the engine never contains legal logic itself.
 */
import type { Intake } from '../intake/schema'

/** `verify` means the item was not confirmed against an official source at build time. */
export type Status = 'confirmed' | 'verify'

export interface Source {
  id: string
  /** Short human label, e.g. "AI Act Art 6(3)". */
  label: string
  /** Instrument name, e.g. "Regulation (EU) 2024/1689". */
  instrument: string
  article?: string
  url: string
  as_of: string
  status: Status
  note?: string
}

export interface LegalDate {
  id: string
  label: string
  /** ISO date. */
  date: string
  status: Status
  sourceId: string
  note?: string
}

export type Domain = 'aiact' | 'gdpr' | 'ireland'

export type FindingKind = 'tier' | 'obligation' | 'flag' | 'authority' | 'note' | 'open-question'

export type Severity = 'stop' | 'high' | 'medium' | 'info'

export type Owner = '1LoD Business' | '2LoD Compliance' | '2LoD DPO' | '3LoD Internal Audit'

/** Which intake answer(s) made a rule fire. Shown verbatim in the "Why?" drawer. */
export interface Trigger {
  question: string
  value: string
}

export interface Condition {
  owner: Owner
  /** Acceptance criterion in plain words. */
  acceptance: string
}

export interface Finding {
  ruleId: string
  domain: Domain
  kind: FindingKind
  title: string
  /** Plain-language summary. Paraphrase, never long quotes. */
  summary: string
  citations: string[]
  triggers: Trigger[]
  status: Status
  severity: Severity
  /** When the finding creates a condition for the verdict. */
  condition?: Condition
  /** Optional link to an applicability date. */
  dateId?: string
  /** Optional structured detail (bullets). */
  details?: string[]
}

export interface Rule {
  id: string
  domain: Domain
  title: string
  /** One-line description shown in "why we ask" and the About page. */
  description: string
  citations: string[]
  /** Pure. Returns zero or more findings. */
  evaluate: (intake: Intake, ctx: RuleContext) => Finding[]
}

/** Facts derived by earlier rules that later rules may read. */
export interface RuleContext {
  tier?: Tier
  annexPoint?: string
  highRisk: boolean
  prohibited: boolean
  art22: boolean
  dpia: DpiaStatus
  fria: boolean
  art50: boolean
  personalData: boolean
}

export type Tier =
  | 'prohibited'
  | 'high-risk'
  | 'not-high-risk-excluded'
  | 'not-high-risk-derogation'
  | 'minimal'
  | 'specialist-review'

export type DpiaStatus = 'required' | 'document-why-not' | 'not-indicated' | 'not-engaged'
