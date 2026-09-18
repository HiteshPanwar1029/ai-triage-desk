import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { evaluate, type Assessment } from '../../domain/engine/evaluate'
import { CASE_BY_ID } from '../../data/cases'
import { useStore } from '../../store/useStore'
import { db, nextId, type SavedAssessment } from '../../store/db'
import { plusOneYear } from '../../domain/register/row'
import { generateRequirements, allStories } from '../../domain/requirements/templates'
import { costCard } from '../../domain/modelfit/estimate'
import { storiesCsv } from '../../domain/export/jira'
import { requirementsMarkdown } from '../../domain/export/markdown'
import { downloadText, slug } from '../download'
import { FindingCard } from '../components/FindingCard'
import { Section, StatusBadge, VERDICT_CLASS, RuleBadge } from '../components/bits'
import { formatDate } from '../../domain/legal/dates'
import { AUTHORITY_BY_ID } from '../../domain/legal/ireland.rules'
import type { Intake } from '../../domain/intake/schema'

const RULE_TO_AUTHORITY: Record<string, string> = { 'IE-AIOFFICE': 'aioffice', 'IE-CBI': 'cbi', 'IE-DPC': 'dpc', 'IE-CNAM': 'cnam', 'IE-WRC': 'wrc', 'IE-CCPC': 'ccpc', 'IE-CRU': 'cru' }

export function ResultRoute({ source }: { source: 'draft' | 'case' | 'saved' }) {
  const { caseId, savedId } = useParams()
  const draft = useStore((s) => s.draft)
  const loadIntake = useStore((s) => s.loadIntake)
  const storeSavedId = useStore((s) => s.savedId)
  const [saved, setSaved] = useState<SavedAssessment | null | undefined>(undefined)
  const navigate = useNavigate()

  useEffect(() => {
    if (source === 'case') {
      const c = caseId ? CASE_BY_ID[caseId] : undefined
      if (c) loadIntake(c.intake)
      else navigate('/', { replace: true })
    }
  }, [source, caseId, loadIntake, navigate])

  useEffect(() => {
    if (source !== 'saved' || !savedId) return
    let alive = true
    db.assessments.get(savedId).then((rec) => {
      if (!alive) return
      if (rec) {
        setSaved(rec)
        loadIntake(rec.intake, rec.id)
      } else setSaved(null)
    })
    return () => {
      alive = false
    }
  }, [source, savedId, loadIntake])

  if (source === 'case' && !(caseId && CASE_BY_ID[caseId])) return null
  if (source === 'saved' && saved === null)
    return (
      <div>
        <div className="eyebrow">Register</div>
        <h1 className="h1">That assessment is not in this browser.</h1>
        <p className="lede">Saved assessments live in IndexedDB on the device that created them.</p>
        <Link to="/register" className="btn">
          Open the register
        </Link>
      </div>
    )
  if (source === 'saved' && !saved) return <p className="lede">Loading…</p>

  const intake: Intake = source === 'case' ? CASE_BY_ID[caseId!]!.intake : draft
  return <ResultView intake={intake} savedId={source === 'saved' ? savedId ?? null : storeSavedId} caseId={source === 'case' ? caseId ?? null : null} />
}

function ResultView({ intake, savedId, caseId }: { intake: Intake; savedId: string | null; caseId: string | null }) {
  const navigate = useNavigate()
  const parsed = useMemo(() => {
    try {
      return { a: evaluate(intake), error: null as string | null }
    } catch (e) {
      return { a: null as Assessment | null, error: e instanceof Error ? e.message : String(e) }
    }
  }, [intake])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = `${intake.name || 'Result'} · AI Use-Case Triage Desk`
  }, [intake.name])

  if (!parsed.a) {
    return (
      <div>
        <div className="eyebrow">Result</div>
        <h1 className="h1">The intake is not complete.</h1>
        <p className="lede">Some answers are missing or invalid. Go back to the form and finish it.</p>
        <Link to="/new" className="btn">
          Back to the form
        </Link>
      </div>
    )
  }
  const a = parsed.a
  const reqs = generateRequirements(a)
  const cost = costCard(intake)
  const verifyCount = a.findings.filter((f) => f.status === 'verify').length

  const save = async () => {
    setSaving(true)
    const now = new Date().toISOString()
    const id = savedId ?? (await nextId())
    const existing = savedId ? await db.assessments.get(savedId) : undefined
    const rec: SavedAssessment = {
      id,
      name: intake.name,
      intake,
      engineVersion: a.engineVersion,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      owner: existing?.owner ?? '',
      reviewer: existing?.reviewer ?? '',
      status: existing?.status ?? 'Draft',
      nextReviewDate: existing?.nextReviewDate ?? plusOneYear(now),
    }
    await db.assessments.put(rec)
    setSaving(false)
    navigate(`/saved/${id}`)
  }

  const editThis = () => {
    useStore.getState().loadIntake(intake, savedId)
    navigate('/new')
  }

  const highRiskFindings = a.aiact.findings
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow">{caseId ? 'Sample case' : savedId ? `Saved · ${savedId}` : 'Draft assessment'}</div>
          <h1 className="h1">{intake.name}</h1>
          <p className="lede mt-3">{intake.description}</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button type="button" className="btn btn--ghost btn--small" onClick={editThis}>
            Edit answers
          </button>
          <Link to="/memo" className="btn btn--ghost btn--small" onClick={() => useStore.getState().loadIntake(intake, savedId)}>
            Memo
          </Link>
          <button type="button" className="btn btn--small" onClick={save} disabled={saving}>
            {savedId ? 'Save changes' : 'Save to register'}
          </button>
        </div>
      </div>

      <div className={`verdict mt-8 ${VERDICT_CLASS[a.verdict]}`} role="status" aria-live="polite">
        <div className="verdict-glow" aria-hidden="true" />
        <div className="kicker">Verdict</div>
        <div className="verdict-word">{a.verdict}</div>
        <p className="finding-summary" style={{ maxWidth: '62ch' }}>
          {a.verdictReason}
        </p>
        <div className="stat-strip mt-5">
          <div className="stat">
            <div className="stat-num">{a.aiact.tierLabel}</div>
            <div className="stat-label">AI Act{a.aiact.applicationDate ? ` · from ${formatDate(a.aiact.applicationDate.date)}` : ''}</div>
          </div>
          <div className="stat">
            <div className="stat-num">{a.gdpr.dpiaLabel}</div>
            <div className="stat-label">GDPR{a.gdpr.art22 ? ' · Art 22 applies' : ''}</div>
          </div>
          <div className="stat">
            <div className="stat-num">{a.conditions.length}</div>
            <div className="stat-label">Conditions</div>
          </div>
          <div className="stat">
            <div className="stat-num">
              {a.inherentRisk === 'H' ? 'High' : a.inherentRisk === 'M' ? 'Medium' : 'Low'}
              {verifyCount ? (
                <>
                  {' '}
                  <StatusBadge status="verify" />
                </>
              ) : null}
            </div>
            <div className="stat-label">Inherent risk{verifyCount ? ` · ${verifyCount} to verify` : ''}</div>
          </div>
        </div>
        <p className="kicker mt-4">Indicative screening, not legal advice. Every card below has a "Why?" drawer with the rule, your answers and the citation.</p>
      </div>

      <Section kicker="1 · EU AI Act" title={a.aiact.tierLabel} id="aiact" aside={a.aiact.annexPoint ? <span className="chip">{a.aiact.annexPoint}</span> : null}>
        <div className="trail">
          {highRiskFindings.map((f, i) => (
            <FindingCard key={f.ruleId + i} f={f} open={f.kind === 'tier'} />
          ))}
        </div>
      </Section>

      <Section kicker="2 · GDPR" title={a.gdpr.dpiaLabel} id="gdpr">
        <div className="trail">
          {a.gdpr.findings.map((f, i) => (
            <FindingCard key={f.ruleId + i} f={f} />
          ))}
        </div>
      </Section>

      <Section kicker="3 · Ireland" title="Who supervises" id="ireland">
        <div className="grid gap-3 md:grid-cols-2">
          {a.ireland.findings.map((f) => {
            const auth = AUTHORITY_BY_ID[RULE_TO_AUTHORITY[f.ruleId] ?? '']
            return (
              <div className="panel panel-pad grid gap-2" key={f.ruleId}>
                <div className="finding-meta">
                  <RuleBadge id={f.ruleId} />
                  <StatusBadge status={f.status} />
                </div>
                <h3 className="h3">{f.title}</h3>
                {auth ? <div className="kicker">{auth.sector}</div> : null}
                <p className="finding-summary">{f.summary}</p>
                <div className="why-ask">
                  {f.triggers.map((t, i) => (
                    <div key={i}>
                      {t.question}: <span style={{ color: 'var(--fg)' }}>{t.value}</span>
                    </div>
                  ))}
                </div>
                {auth ? (
                  <a className="why-ask" href={auth.url} target="_blank" rel="noreferrer noopener">
                    {auth.url}
                  </a>
                ) : null}
              </div>
            )
          })}
        </div>
      </Section>

      <Section kicker="4 · Conditions" title={a.conditions.length ? `${a.conditions.length} conditions before go-live` : 'No conditions'} id="conditions">
        {a.conditions.length ? (
          <div tabIndex={0} aria-label="Scrollable table" className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Owner</th>
                  <th scope="col">Acceptance criterion</th>
                  <th scope="col">Rule</th>
                </tr>
              </thead>
              <tbody>
                {a.conditions.map((c, i) => (
                  <tr key={i}>
                    <td style={{ whiteSpace: 'nowrap' }}>{c.owner}</td>
                    <td>
                      <strong>{c.title}.</strong> {c.acceptance}
                    </td>
                    <td>
                      <RuleBadge id={c.ruleId} /> <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="lede">Nothing blocks go-live. Keep the AI literacy record and the screening note on file.</p>
        )}
        {a.openQuestions.length ? (
          <div className="panel panel-pad mt-4">
            <div className="kicker">Open questions for Legal and the DPO</div>
            <ul className="finding-details mt-2">
              {a.openQuestions.flatMap((f) => f.details ?? [f.summary]).map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </Section>

      <Section
        kicker="5 · Requirements"
        title={reqs.epic.summary}
        id="requirements"
        aside={
          <div className="flex gap-2 no-print">
            <button type="button" className="btn btn--ghost btn--small" onClick={() => downloadText(`${slug(intake.name)}-stories.csv`, storiesCsv(allStories(reqs)), 'text/csv;charset=utf-8')}>
              stories.csv (Jira)
            </button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => downloadText(`${slug(intake.name)}-requirements.md`, requirementsMarkdown(reqs), 'text/markdown;charset=utf-8')}>
              Markdown
            </button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="kicker mb-2">Capability stories</div>
            <div className="trail">
              {reqs.capability.map((s) => (
                <Story key={s.id} s={s} />
              ))}
            </div>
          </div>
          <div>
            <div className="kicker mb-2">Governance stories (auto-added from the rules)</div>
            <div className="trail">
              {reqs.governance.map((s) => (
                <Story key={s.id} s={s} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section kicker="6 · Model fit and cost" title={cost.pattern} id="modelfit" aside={<span className="kicker">Prices as of {formatDate(cost.pricesAsOf)}. Check vendor pages.</span>}>
        <p className="body" style={{ maxWidth: '70ch' }}>
          {cost.rationale}
        </p>
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap mt-4">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Option</th>
                <th scope="col">Model class</th>
                <th scope="col">In / out per 1M</th>
                <th scope="col" className="tbl-num">
                  Monthly (USD)
                </th>
              </tr>
            </thead>
            <tbody>
              {cost.options.map((o) => (
                <tr key={o.model.id}>
                  <td>
                    {o.label} <StatusBadge status={o.model.status} />
                  </td>
                  <td>
                    {o.model.class_label}
                    <div className="why-ask">
                      {o.model.name} · {o.model.notes}
                    </div>
                  </td>
                  <td className="mono">
                    ${o.model.input_usd_per_mtok} / ${o.model.output_usd_per_mtok}
                  </td>
                  <td className="tbl-num">{o.monthlyUsd.toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {cost.cascade ? (
                <tr>
                  <td>
                    <strong>{cost.cascade.label}</strong>
                  </td>
                  <td>
                    Cascade
                    <div className="why-ask">{cost.cascade.assumption}</div>
                  </td>
                  <td className="mono">mixed</td>
                  <td className="tbl-num">{cost.cascade.monthlyUsd.toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <div className="panel panel-pad">
            <div className="kicker">Assumptions</div>
            <ul className="finding-details mt-2">
              {cost.assumptions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          {cost.residency ? (
            <div className="panel panel-pad">
              <div className="kicker">EU residency: vendor due diligence</div>
              <p className="finding-summary mt-2">{cost.residency.flag}</p>
              <ul className="finding-details mt-2">
                {cost.residency.checklist.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </Section>

      <div className="hairline mt-10 pt-6 flex flex-wrap gap-3 no-print">
        <Link to="/memo" className="btn" onClick={() => useStore.getState().loadIntake(intake, savedId)}>
          Open the one-page memo
        </Link>
        <button type="button" className="btn btn--ghost" onClick={save} disabled={saving}>
          {savedId ? 'Save changes' : 'Save to register'}
        </button>
      </div>
    </div>
  )
}

function Story({ s }: { s: { id: string; summary: string; description: string; acceptance: string[]; ruleId?: string } }) {
  return (
    <details className="finding finding--info">
      <summary className="finding-head" style={{ cursor: 'pointer', listStyle: 'none' }}>
        <div className="finding-meta">
          <span className="badge badge--rule">{s.id}</span>
          {s.ruleId ? <RuleBadge id={s.ruleId} /> : null}
        </div>
        <h3 className="h3">{s.summary}</h3>
        <p className="finding-summary">{s.description}</p>
      </summary>
      <ul className="finding-details" style={{ padding: '0 18px 16px 36px' }}>
        {s.acceptance.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>
    </details>
  )
}
