/**
 * One-page SCQA decision memo, as data. The UI renders it; markdown export prints it.
 */
import type { Assessment } from '../engine/evaluate'
import { getSource } from '../legal/sources'
import { labelFor } from '../intake/schema'
import { formatDate } from '../legal/dates'

export interface EvidenceRow {
  ruleId: string
  finding: string
  citation: string
  url: string
  status: 'confirmed' | 'verify'
}

export interface Memo {
  title: string
  situation: string
  complication: string
  question: string
  answer: { verdict: string; reason: string; topConditions: { owner: string; text: string }[] }
  evidence: EvidenceRow[]
  openQuestions: string[]
  assumptions: string[]
  disclaimer: string
  asOf: string
}

export const DISCLAIMER =
  'Indicative screening, not legal advice. Outputs follow published rules mechanically and depend entirely on the answers given. Confirm with Legal, Compliance and the DPO before relying on them.'

function firstSentence(s?: string): string {
  if (!s) return ''
  const m = s.match(/^.*?[.!?](?=\s|$)/)
  return m ? m[0] : s
}

export function buildMemo(a: Assessment): Memo {
  const i = a.intake
  const tierFinding = a.findings.find((f) => f.kind === 'tier')
  const dpiaFinding = a.gdpr.findings.find((f) => f.ruleId.startsWith('GDPR-35') || f.ruleId === 'GDPR-WP248' || f.ruleId === 'GDPR-NONE')
  const triggered = a.findings.filter((f) => f.severity === 'high' || f.severity === 'stop').map((f) => f.title)

  const situation = `${i.name}: ${i.description} ${labelFor('org', i.org)} acting as ${labelFor('role', i.role).toLowerCase()}, affecting ${labelFor('affected', i.affected).toLowerCase()}.`

  const complicationParts = [
    `AI Act: ${a.aiact.tierLabel}${a.aiact.annexPoint ? `, ${a.aiact.annexPoint}` : ''}${a.aiact.applicationDate ? `. Obligations apply from ${formatDate(a.aiact.applicationDate.date)}` : ''}.`,
    `GDPR: ${a.gdpr.dpiaLabel}${a.gdpr.art22 ? '; Art 22 applies' : ''}.`,
    triggered.length ? `Triggered: ${triggered.join('; ')}.` : 'No high-severity rule triggered.',
  ]

  const evidence: EvidenceRow[] = a.findings.map((f) => {
    const src = getSource(f.citations[0]!)
    return { ruleId: f.ruleId, finding: f.title, citation: src.label, url: src.url, status: f.status }
  })

  const openQuestions = a.openQuestions.flatMap((f) => f.details ?? [f.summary])
  if (a.findings.some((f) => f.status === 'verify')) {
    openQuestions.push('Items marked verify were not confirmed against an official source at build time. Legal to confirm.')
  }

  return {
    title: `Decision memo: ${i.name}`,
    situation,
    complication: complicationParts.join(' '),
    question: 'Should we proceed, and on what terms?',
    answer: {
      verdict: a.verdict,
      reason: a.verdictReason,
      topConditions: a.conditions.slice(0, 3).map((c) => ({ owner: c.owner, text: c.acceptance })),
    },
    evidence,
    openQuestions,
    assumptions: [
      'Answers in the intake are accurate and complete.',
      'Large scale means 1,000 people or more per year (WP243 factors).',
      'Two or more WP248 criteria means a DPIA is required; one means document why not.',
      `Tier: ${firstSentence(tierFinding?.summary)}`,
      `DPIA: ${firstSentence(dpiaFinding?.summary)}`,
    ],
    disclaimer: DISCLAIMER,
    asOf: a.legalAsOf,
  }
}
