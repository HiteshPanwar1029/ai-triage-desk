import type { ReactNode } from 'react'
import type { Status, Severity } from '../../domain/legal/types'
import { getSource } from '../../domain/legal/sources'
import type { Verdict } from '../../domain/engine/verdict'

export function StatusBadge({ status }: { status: Status }) {
  return status === 'verify' ? (
    <span className="badge badge--verify" title="Not confirmed against an official source at build time">
      verify
    </span>
  ) : null
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const label = { stop: 'stop', high: 'high', medium: 'medium', info: 'note' }[severity]
  return <span className={`badge badge--${severity}`}>{label}</span>
}

export function RuleBadge({ id }: { id: string }) {
  return <span className="badge badge--rule">{id}</span>
}

export function Citation({ id }: { id: string }) {
  const s = getSource(id)
  return (
    <a className="cite" href={s.url} target="_blank" rel="noreferrer noopener">
      <span className="cite-label">{s.label}</span>
      {s.status === 'verify' ? (
        <>
          {' '}
          <StatusBadge status="verify" />
        </>
      ) : null}
      <span className="cite-url">{s.url}</span>
    </a>
  )
}

export function Section({ kicker, title, children, aside, id }: { kicker: string; title: string; children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <section className="section" id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="section-head">
        <div>
          <div className="kicker">{kicker}</div>
          <h2 className="h2" id={id ? `${id}-h` : undefined}>
            {title}
          </h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

export const VERDICT_CLASS: Record<Verdict, string> = {
  Go: 'verdict--go',
  'Go with conditions': 'verdict--conditions',
  Redesign: 'verdict--redesign',
  Stop: 'verdict--stop',
}
