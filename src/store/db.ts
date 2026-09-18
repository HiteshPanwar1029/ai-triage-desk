/**
 * Local persistence: IndexedDB via Dexie. Only the intake and register
 * metadata are stored; assessments are recomputed on load (deterministic).
 */
import Dexie, { type EntityTable } from 'dexie'
import type { Intake } from '../domain/intake/schema'
import type { RegisterMeta } from '../domain/register/row'

export interface SavedAssessment extends RegisterMeta {
  name: string
  intake: Intake
  engineVersion: string
}

class TriageDb extends Dexie {
  assessments!: EntityTable<SavedAssessment, 'id'>
  constructor() {
    super('ai-triage-desk')
    this.version(1).stores({ assessments: 'id, name, createdAt, status, nextReviewDate' })
  }
}

export const db = new TriageDb()

export async function nextId(): Promise<string> {
  const count = await db.assessments.count()
  const all = await db.assessments.toArray()
  const max = all.reduce((m, a) => Math.max(m, Number(a.id.replace(/\D/g, '')) || 0), count)
  return `TR-${String(max + 1).padStart(4, '0')}`
}
