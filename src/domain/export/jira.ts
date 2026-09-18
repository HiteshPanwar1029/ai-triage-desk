import { toCsv } from './csv'
import type { Story } from '../requirements/templates'

/** Jira-import shaped CSV: Summary, Description, Issue Type, Epic Link, Labels. */
export function storiesCsv(stories: Story[]): string {
  const rows: unknown[][] = [['Summary', 'Description', 'Issue Type', 'Epic Link', 'Labels']]
  for (const s of stories) {
    const desc = [s.description, '', 'Acceptance criteria:', ...s.acceptance.map((a) => `- ${a}`)].join('\n')
    rows.push([s.summary, desc, s.type, s.type === 'Epic' ? '' : s.epic ?? '', s.labels.join(' ')])
  }
  return toCsv(rows)
}
