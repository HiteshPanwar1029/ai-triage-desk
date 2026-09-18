import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type SavedAssessment } from '../../store/db'
import { evaluate, type Assessment } from '../../domain/engine/evaluate'
import { toRegisterRow, REGISTER_COLUMNS, type RegisterMeta } from '../../domain/register/row'
import { toCsv } from '../../domain/export/csv'
import { powerBiPack } from '../../domain/export/powerbi'
import { buildZip } from '../../domain/export/zip'
import { inventoryJson } from '../../domain/export/json'
import { downloadText, downloadBytes } from '../download'
import { CASES } from '../../data/cases'
import { plusOneYear } from '../../domain/register/row'
import { StatusBadge } from '../components/bits'

interface Row {
  rec: SavedAssessment
  a: Assessment
}

const STATUSES: RegisterMeta['status'][] = ['Draft', 'In review', 'Approved', 'Rejected']

export function RegisterScreen() {
  const [recs, setRecs] = useState<SavedAssessment[] | null>(null)
  const [filter, setFilter] = useState<{ tier: string; status: string; q: string }>({ tier: '', status: '', q: '' })

  const load = async () => setRecs(await db.assessments.orderBy('createdAt').reverse().toArray())
  useEffect(() => {
    document.title = 'Register · AI Use-Case Triage Desk'
    load()
  }, [])

  const rows: Row[] = useMemo(() => (recs ?? []).map((rec) => ({ rec, a: evaluate(rec.intake) })), [recs])
  const shown = rows.filter(
    (r) =>
      (!filter.tier || r.a.aiact.tier === filter.tier) &&
      (!filter.status || r.rec.status === filter.status) &&
      (!filter.q || r.rec.name.toLowerCase().includes(filter.q.toLowerCase())),
  )
  const records = shown.map((r) => ({ meta: r.rec, assessment: r.a }))

  const update = async (id: string, patch: Partial<SavedAssessment>) => {
    await db.assessments.update(id, { ...patch, updatedAt: new Date().toISOString() })
    load()
  }
  const remove = async (id: string) => {
    await db.assessments.delete(id)
    load()
  }
  const seed = async () => {
    const now = new Date().toISOString()
    const existing = await db.assessments.count()
    await db.assessments.bulkPut(
      CASES.map((c, i) => ({
        id: `TR-${String(existing + i + 1).padStart(4, '0')}`,
        name: c.intake.name,
        intake: c.intake,
        engineVersion: '1.0.0',
        createdAt: now,
        updatedAt: now,
        owner: '',
        reviewer: '',
        status: 'Draft' as const,
        nextReviewDate: plusOneYear(now),
      })),
    )
    load()
  }

  const exportRegister = () => {
    const header = REGISTER_COLUMNS.map((c) => c.label)
    const body = records.map(({ meta, assessment }) => {
      const row = toRegisterRow(assessment, meta)
      return REGISTER_COLUMNS.map((c) => row[c.key])
    })
    downloadText('register.csv', toCsv([header, ...body]), 'text/csv;charset=utf-8')
  }
  const exportPowerBi = () => downloadBytes('powerbi-pack.zip', buildZip(powerBiPack(records)))
  const exportInventory = () => downloadText('inventory.json', inventoryJson(records, new Date().toISOString()), 'application/json')

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">AI inventory</div>
          <h1 className="h1">Register</h1>
          <p className="lede mt-3">Saved assessments on this device. Assessments are recomputed from the answers each time, so a rule update shows up here immediately.</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button type="button" className="btn btn--ghost btn--small" onClick={exportRegister} disabled={!records.length}>
            register.csv
          </button>
          <button type="button" className="btn btn--ghost btn--small" onClick={exportInventory} disabled={!records.length}>
            inventory.json
          </button>
          <button type="button" className="btn btn--small" onClick={exportPowerBi} disabled={!records.length}>
            Power BI pack (.zip)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-6 items-end no-print">
        <label className="field" style={{ minWidth: 200, flex: 1 }}>
          <span className="kicker">Search</span>
          <input className="input" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Use case name" />
        </label>
        <label className="field">
          <span className="kicker">Tier</span>
          <select className="input" value={filter.tier} onChange={(e) => setFilter({ ...filter, tier: e.target.value })}>
            <option value="">All</option>
            <option value="prohibited">Prohibited</option>
            <option value="high-risk">High-risk</option>
            <option value="not-high-risk-derogation">Not high-risk (derogation)</option>
            <option value="not-high-risk-excluded">Not high-risk (carve-out)</option>
            <option value="minimal">Minimal</option>
            <option value="specialist-review">Specialist review</option>
          </select>
        </label>
        <label className="field">
          <span className="kicker">Status</span>
          <select className="input" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {recs && recs.length === 0 ? (
        <div className="panel panel-pad mt-6">
          <h2 className="h3">Nothing saved yet.</h2>
          <p className="body mt-2">Run an assessment and save it, or load the five sample cases to see the register and exports working.</p>
          <div className="flex gap-2 mt-4">
            <button type="button" className="btn btn--small" onClick={seed}>
              Load the five sample cases
            </button>
            <Link to="/new" className="btn btn--ghost btn--small">
              New assessment
            </Link>
          </div>
        </div>
      ) : null}

      {shown.length ? (
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap mt-6">
          <table className="tbl">
            <thead>
              <tr>
                {REGISTER_COLUMNS.map((c) => (
                  <th scope="col" key={c.key}>
                    {c.label}
                  </th>
                ))}
                <th scope="col" className="no-print">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ rec, a }) => {
                const row = toRegisterRow(a, rec)
                const verify = a.findings.some((f) => f.status === 'verify')
                return (
                  <tr key={rec.id}>
                    <td className="mono">{rec.id}</td>
                    <td>
                      <Link to={`/saved/${rec.id}`} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                        {row.useCase}
                      </Link>
                      <div className="why-ask">{row.verdict}</div>
                    </td>
                    <td>
                      <input className="input" style={{ minHeight: 36, padding: '6px 8px', minWidth: 140 }} value={rec.owner} placeholder="Business owner" aria-label={`Owner for ${rec.name}`} onChange={(e) => setRecs((r) => r!.map((x) => (x.id === rec.id ? { ...x, owner: e.target.value } : x)))} onBlur={(e) => update(rec.id, { owner: e.target.value })} />
                    </td>
                    <td>
                      {row.tier} {verify ? <StatusBadge status="verify" /> : null}
                    </td>
                    <td>{row.dpia}</td>
                    <td className="mono">{row.fria}</td>
                    <td className="mono">{row.inherentRisk}</td>
                    <td style={{ maxWidth: 360 }}>{row.keyConditions || '—'}</td>
                    <td>
                      <input className="input" style={{ minHeight: 36, padding: '6px 8px', minWidth: 120 }} value={rec.reviewer} placeholder="2LoD reviewer" aria-label={`Reviewer for ${rec.name}`} onChange={(e) => setRecs((r) => r!.map((x) => (x.id === rec.id ? { ...x, reviewer: e.target.value } : x)))} onBlur={(e) => update(rec.id, { reviewer: e.target.value })} />
                    </td>
                    <td>
                      <select className="input" style={{ minHeight: 36, padding: '6px 8px' }} value={rec.status} aria-label={`Status for ${rec.name}`} onChange={(e) => update(rec.id, { status: e.target.value as RegisterMeta['status'] })}>
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input className="input" type="date" style={{ minHeight: 36, padding: '6px 8px' }} value={rec.nextReviewDate} aria-label={`Next review for ${rec.name}`} onChange={(e) => update(rec.id, { nextReviewDate: e.target.value })} />
                    </td>
                    <td className="no-print">
                      <button type="button" className="why-ask" style={{ color: 'var(--stop)' }} onClick={() => remove(rec.id)} aria-label={`Delete ${rec.name}`}>
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : recs && recs.length ? (
        <p className="lede mt-6">No saved assessment matches the filter.</p>
      ) : null}

      {records.length ? (
        <p className="kicker mt-4">
          Power BI pack: five star-schema CSVs, measures.dax and a README with the steps. Open the CSVs in Excel first if you want to eyeball them.
        </p>
      ) : null}
    </div>
  )
}
