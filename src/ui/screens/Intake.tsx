import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { QUESTIONS, STEPS, IntakeSchema, type Question } from '../../domain/intake/schema'
import { useStore } from '../../store/useStore'
import { RULE_BY_ID } from '../../domain/engine/evaluate'
import { RuleBadge } from '../components/bits'

function get(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined), obj)
}

export function IntakeScreen() {
  const [params, setParams] = useSearchParams()
  const step = Math.min(STEPS.length, Math.max(1, Number(params.get('step') ?? '1') || 1))
  const draft = useStore((s) => s.draft)
  const setField = useStore((s) => s.setField)
  const navigate = useNavigate()
  const [showErrors, setShowErrors] = useState(false)

  const questions = useMemo(() => QUESTIONS.filter((q) => q.step === step), [step])
  const errors = useMemo(() => {
    const r = IntakeSchema.safeParse(draft)
    if (r.success) return {} as Record<string, string>
    const out: Record<string, string> = {}
    for (const issue of r.error.issues) out[issue.path.join('.')] = issue.message
    return out
  }, [draft])
  const stepErrors = questions.filter((q) => errors[q.path])

  const goto = (n: number) => {
    setShowErrors(false)
    setParams({ step: String(n) })
  }
  const next = () => {
    if (stepErrors.length) {
      setShowErrors(true)
      return
    }
    if (step < STEPS.length) goto(step + 1)
    else if (Object.keys(errors).length === 0) navigate('/result')
    else setShowErrors(true)
  }

  useEffect(() => {
    document.title = `Step ${step} of ${STEPS.length}: ${STEPS[step - 1]!.title} · AI Use-Case Triage Desk`
  }, [step])

  const current = STEPS[step - 1]!
  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="no-print" aria-label="Steps">
        <ol className="steps mb-4" aria-hidden="true">
          {STEPS.map((s) => (
            <li key={s.id} className={`step-dot ${s.id < step ? 'is-done' : s.id === step ? 'is-current' : ''}`} />
          ))}
        </ol>
        <ol className="step-list">
          {STEPS.map((s) => (
            <li key={s.id}>
              <button type="button" className="step-btn" aria-current={s.id === step ? 'step' : undefined} onClick={() => goto(s.id)}>
                <span className="n">{String(s.id).padStart(2, '0')}</span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </aside>

      <div>
        <div className="kicker">
          Step {step} of {STEPS.length} · {current.kicker}
        </div>
        <h1 className="h2" style={{ marginTop: 6 }}>
          {current.title}
        </h1>
        <form
          className="grid gap-8 mt-8"
          onSubmit={(e) => {
            e.preventDefault()
            next()
          }}
        >
          {questions.map((q) => (
            <Field key={q.id} q={q} value={get(draft, q.path)} onChange={(v) => setField(q.path, v)} error={showErrors ? errors[q.path] : undefined} />
          ))}
          <div className="flex flex-wrap gap-3 items-center hairline pt-6">
            <button type="button" className="btn btn--ghost" onClick={() => goto(step - 1)} disabled={step === 1}>
              Back
            </button>
            <button type="submit" className="btn">
              {step === STEPS.length ? 'See the result' : 'Next'}
            </button>
            {stepErrors.length && showErrors ? <span className="error">Answer the highlighted questions first.</span> : null}
            <span className="grow" />
            <Link to="/" className="why-ask">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ q, value, onChange, error }: { q: Question; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const [why, setWhy] = useState(false)
  const id = `q-${q.id}`
  const helpId = `${id}-help`
  const whyRules = q.why.map((w) => RULE_BY_ID[w]).filter(Boolean)

  const whyBlock = q.why.length ? (
    <div className="why-ask">
      <button type="button" aria-expanded={why} aria-controls={`${id}-why`} onClick={() => setWhy((v) => !v)}>
        Why we ask
      </button>
      {why ? (
        <div id={`${id}-why`} className="panel panel-pad mt-2 grid gap-2" style={{ fontFamily: 'var(--font-body)', letterSpacing: 0, fontSize: 13.5, color: 'var(--fg)' }}>
          {whyRules.length
            ? whyRules.map((r) => (
                <div key={r!.id}>
                  <RuleBadge id={r!.id} /> <span className="muted">{r!.description}</span>
                </div>
              ))
            : null}
          {q.why.includes('VERDICT') ? (
            <div>
              <RuleBadge id="VERDICT" /> <span className="muted">Feeds the verdict: no human override on a high-risk or Art 22 system means Redesign.</span>
            </div>
          ) : null}
          {q.why.includes('MODELFIT') ? (
            <div>
              <RuleBadge id="MODELFIT" /> <span className="muted">Feeds the model-fit and cost card only. No legal effect.</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  ) : null

  if (q.type === 'text' || q.type === 'textarea') {
    const Tag = q.type === 'text' ? 'input' : 'textarea'
    return (
      <div className="field">
        <label className="field-label" htmlFor={id}>
          {q.label}
        </label>
        <div className="field-help" id={helpId}>
          {q.helper}
        </div>
        <Tag id={id} className="input" value={String(value ?? '')} aria-describedby={helpId} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
        {error ? <div className="error">{error}</div> : null}
        {whyBlock}
      </div>
    )
  }
  if (q.type === 'number') {
    return (
      <div className="field">
        <label className="field-label" htmlFor={id}>
          {q.label}
        </label>
        <div className="field-help" id={helpId}>
          {q.helper}
        </div>
        <input id={id} className="input" type="number" inputMode="numeric" min={0} step={1} value={Number(value ?? 0)} aria-describedby={helpId} aria-invalid={!!error} onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))} style={{ maxWidth: 260 }} />
        {error ? <div className="error">{error}</div> : null}
        {whyBlock}
      </div>
    )
  }
  if (q.type === 'boolean') {
    const v = Boolean(value)
    return (
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label">{q.label}</legend>
        <div className="field-help" id={helpId}>
          {q.helper}
        </div>
        <div className="opts sm:grid-cols-2" role="radiogroup" aria-describedby={helpId}>
          {[
            ['Yes', true],
            ['No', false],
          ].map(([label, val]) => (
            <label className="opt" key={String(label)}>
              <input type="radio" name={id} checked={v === val} onChange={() => onChange(val)} />
              <span className="opt-label">{label as string}</span>
            </label>
          ))}
        </div>
        {whyBlock}
      </fieldset>
    )
  }
  if (q.type === 'single') {
    return (
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label">{q.label}</legend>
        <div className="field-help" id={helpId}>
          {q.helper}
        </div>
        <div className="opts" role="radiogroup" aria-describedby={helpId}>
          {q.options!.map((o) => (
            <label className="opt" key={o.value}>
              <input type="radio" name={id} checked={value === o.value} onChange={() => onChange(o.value)} />
              <span className="opt-label">
                {o.label}
                {o.helper ? <span className="opt-help">{o.helper}</span> : null}
              </span>
            </label>
          ))}
        </div>
        {error ? <div className="error">{error}</div> : null}
        {whyBlock}
      </fieldset>
    )
  }
  if (q.type === 'multi') {
    const arr = (value as string[]) ?? []
    const toggle = (v: string) => onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
    return (
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label">{q.label}</legend>
        <div className="field-help" id={helpId}>
          {q.helper}
        </div>
        <div className="opts" aria-describedby={helpId}>
          {q.options!.map((o) => (
            <label className="opt" key={o.value}>
              <input type="checkbox" checked={arr.includes(o.value)} onChange={() => toggle(o.value)} aria-invalid={!!error} />
              <span className="opt-label">
                {o.label}
                {o.helper ? <span className="opt-help">{o.helper}</span> : null}
              </span>
            </label>
          ))}
        </div>
        {error ? <div className="error">{error}</div> : null}
        {whyBlock}
      </fieldset>
    )
  }
  // checklist: object of booleans
  const obj = (value as Record<string, boolean>) ?? {}
  return (
    <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="field-label">{q.label}</legend>
      <div className="field-help" id={helpId}>
        {q.helper}
      </div>
      <div className="opts" aria-describedby={helpId}>
        {q.options!.map((o) => (
          <label className="opt" key={o.value}>
            <input type="checkbox" checked={!!obj[o.value]} onChange={(e) => onChange({ ...obj, [o.value]: e.target.checked })} />
            <span className="opt-label">
              {o.label}
              {o.helper ? <span className="opt-help">{o.helper}</span> : null}
            </span>
          </label>
        ))}
      </div>
      {whyBlock}
    </fieldset>
  )
}

