/**
 * Applicability dates. Verified against EUR-Lex and official Irish sources on 2026-09-18.
 * See LEGAL_NOTES.md for what changed versus the original plan.
 */
import type { LegalDate } from './types'

export const DATES: LegalDate[] = [
  { id: 'aiact-in-force', label: 'AI Act entered into force', date: '2024-08-01', status: 'confirmed', sourceId: 'aiact-art113' },
  { id: 'art5-prohibitions', label: 'Art 5 prohibitions apply', date: '2025-02-02', status: 'confirmed', sourceId: 'aiact-art113' },
  {
    id: 'art5-new-prohibitions',
    label: 'New Art 5(1)(ba)-(bb) prohibitions apply (non-consensual intimate imagery, CSAM generation)',
    date: '2026-12-02',
    status: 'verify',
    sourceId: 'omnibus',
    note: 'Date reported by one secondary summary of Regulation (EU) 2026/1744; confirm against the amended Art 113.',
  },
  { id: 'art4-literacy', label: 'Art 4 AI literacy applies (original wording)', date: '2025-02-02', status: 'confirmed', sourceId: 'aiact-art113' },
  { id: 'omnibus-in-force', label: 'Digital Omnibus on AI in force (amended Art 4 wording applies)', date: '2026-07-27', status: 'confirmed', sourceId: 'omnibus' },
  { id: 'gpai', label: 'GPAI model obligations apply', date: '2025-08-02', status: 'confirmed', sourceId: 'aiact-art113' },
  {
    id: 'annex3-high-risk',
    label: 'High-risk obligations for Annex III systems apply',
    date: '2027-12-02',
    status: 'confirmed',
    sourceId: 'omnibus',
    note: 'Deferred from 2 August 2026 by Regulation (EU) 2026/1744.',
  },
  {
    id: 'annex1-high-risk',
    label: 'High-risk obligations for Annex I (product-embedded) systems apply',
    date: '2028-08-02',
    status: 'confirmed',
    sourceId: 'omnibus',
  },
  { id: 'art50-transparency', label: 'Art 50 transparency duties apply', date: '2026-08-02', status: 'confirmed', sourceId: 'aiact-art113' },
  {
    id: 'art50-marking-grace',
    label: 'Art 50(2) machine-readable marking deadline for generative systems already on the market before 2 August 2026',
    date: '2026-12-02',
    status: 'confirmed',
    sourceId: 'omnibus',
    note: 'Four-month transitional period introduced by the Omnibus.',
  },
  { id: 'gdpr-applies', label: 'GDPR applies', date: '2018-05-25', status: 'confirmed', sourceId: 'gdpr' },
  { id: 'dpc-list', label: 'DPC Art 35(4) list adopted', date: '2018-11-15', status: 'confirmed', sourceId: 'dpc-dpia-list' },
  { id: 'ie-act-signed', label: 'Regulation of Artificial Intelligence Act 2026 signed into law', date: '2026-07-21', status: 'confirmed', sourceId: 'ie-dete-aioffice' },
  { id: 'ie-aioffice-operational', label: 'AI Office of Ireland operational', date: '2026-08-02', status: 'confirmed', sourceId: 'ie-dete-aioffice' },
]

export const DATE_BY_ID: Record<string, LegalDate> = Object.fromEntries(DATES.map((d) => [d.id, d]))

export function getDate(id: string): LegalDate {
  const d = DATE_BY_ID[id]
  if (!d) throw new Error(`Unknown date id: ${id}`)
  return d
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`
}
