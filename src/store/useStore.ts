import { create } from 'zustand'
import type { Intake } from '../domain/intake/schema'
import { emptyIntake } from '../domain/intake/schema'

interface DraftState {
  draft: Intake
  /** Which saved record the draft came from, if any. */
  savedId: string | null
  step: number
  touched: boolean
  setField: (path: string, value: unknown) => void
  loadIntake: (intake: Intake, savedId?: string | null) => void
  reset: () => void
  setStep: (n: number) => void
}

function setPath(obj: Intake, path: string, value: unknown): Intake {
  const keys = path.split('.')
  const clone: Record<string, unknown> = { ...obj }
  let cur: Record<string, unknown> = clone
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i]!
    cur[k] = { ...(cur[k] as Record<string, unknown>) }
    cur = cur[k] as Record<string, unknown>
  }
  cur[keys[keys.length - 1]!] = value
  return clone as unknown as Intake
}

export const useStore = create<DraftState>((set) => ({
  draft: emptyIntake(),
  savedId: null,
  step: 1,
  touched: false,
  setField: (path, value) => set((s) => ({ draft: setPath(s.draft, path, value), touched: true, savedId: null })),
  loadIntake: (intake, savedId = null) => set({ draft: structuredClone(intake), savedId, touched: false, step: 1 }),
  reset: () => set({ draft: emptyIntake(), savedId: null, touched: false, step: 1 }),
  setStep: (n) => set({ step: n }),
}))
