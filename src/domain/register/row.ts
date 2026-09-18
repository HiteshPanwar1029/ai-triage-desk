/**
 * Risk-register row: the shape saved assessments take in the register table
 * and in the CSV / Power BI exports.
 */
import type { Assessment } from '../engine/evaluate'

export interface RegisterMeta {
  id: string
  createdAt: string
  updatedAt: string
  owner: string
  reviewer: string
  status: 'Draft' | 'In review' | 'Approved' | 'Rejected'
  nextReviewDate: string
}

export interface RegisterRow {
  id: string
  useCase: string
  owner: string
  tier: string
  dpia: string
  fria: 'Y' | 'N'
  inherentRisk: 'H' | 'M' | 'L'
  keyConditions: string
  reviewer: string
  status: RegisterMeta['status']
  nextReviewDate: string
  verdict: string
  createdAt: string
  conditionsCount: number
}

export function toRegisterRow(a: Assessment, meta: RegisterMeta): RegisterRow {
  const fria = a.findings.some((f) => f.ruleId === 'AIA-27-FRIA')
  return {
    id: meta.id,
    useCase: a.intake.name,
    owner: meta.owner || (a.intake.oversight.namedOwner ? '1LoD Business owner (named)' : 'Unassigned'),
    tier: a.aiact.tierLabel,
    dpia: a.gdpr.dpiaLabel,
    fria: fria ? 'Y' : 'N',
    inherentRisk: a.inherentRisk,
    keyConditions: a.conditions
      .slice(0, 3)
      .map((c) => `${c.owner}: ${c.title}`)
      .join(' | '),
    reviewer: meta.reviewer || '2LoD Compliance',
    status: meta.status,
    nextReviewDate: meta.nextReviewDate,
    verdict: a.verdict,
    createdAt: meta.createdAt,
    conditionsCount: a.conditions.length,
  }
}

export const REGISTER_COLUMNS: { key: keyof RegisterRow; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'useCase', label: 'Use case' },
  { key: 'owner', label: 'Owner (1LoD)' },
  { key: 'tier', label: 'AI Act tier' },
  { key: 'dpia', label: 'DPIA status' },
  { key: 'fria', label: 'FRIA' },
  { key: 'inherentRisk', label: 'Inherent risk' },
  { key: 'keyConditions', label: 'Key conditions' },
  { key: 'reviewer', label: '2LoD reviewer' },
  { key: 'status', label: 'Status' },
  { key: 'nextReviewDate', label: 'Next review' },
]

/** Twelve months on from an ISO date, kept as YYYY-MM-DD. */
export function plusOneYear(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${Number(y) + 1}-${m}-${d}`
}
