import type { Requirements } from '../requirements/templates'
import type { Memo } from '../memo/scqa'
import { formatDate } from '../legal/dates'

export function requirementsMarkdown(r: Requirements): string {
  const lines: string[] = [`# ${r.epic.summary}`, '', r.epic.description, '']
  lines.push('## Capability stories', '')
  for (const s of r.capability) {
    lines.push(`### ${s.id}: ${s.summary}`, '', s.description, '', ...s.acceptance.map((a) => `- ${a}`), '')
  }
  lines.push('## Governance stories', '')
  for (const s of r.governance) {
    lines.push(`### ${s.id}: ${s.summary} (${s.ruleId})`, '', s.description, '', ...s.acceptance.map((a) => `- ${a}`), '')
  }
  return lines.join('\n')
}

export function memoMarkdown(m: Memo): string {
  const lines: string[] = [
    `# ${m.title}`,
    '',
    `**Situation.** ${m.situation}`,
    '',
    `**Complication.** ${m.complication}`,
    '',
    `**Question.** ${m.question}`,
    '',
    `**Answer.** ${m.answer.verdict}. ${m.answer.reason}`,
    '',
    ...m.answer.topConditions.map((c, i) => `${i + 1}. ${c.owner}: ${c.text}`),
    '',
    '## Evidence',
    '',
    '| Rule | Finding | Citation |',
    '|---|---|---|',
    ...m.evidence.map((e) => `| ${e.ruleId}${e.status === 'verify' ? ' (verify)' : ''} | ${e.finding} | [${e.citation}](${e.url}) |`),
    '',
    '## Open questions for Legal and the DPO',
    '',
    ...m.openQuestions.map((q) => `- ${q}`),
    '',
    '## Assumptions',
    '',
    ...m.assumptions.map((q) => `- ${q}`),
    '',
    `_${m.disclaimer} Legal content as of ${formatDate(m.asOf)}._`,
    '',
  ]
  return lines.join('\n')
}
