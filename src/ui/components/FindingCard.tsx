import type { Finding } from '../../domain/legal/types'
import { RULE_BY_ID } from '../../domain/engine/evaluate'
import { getDate, formatDate } from '../../domain/legal/dates'
import { Citation, RuleBadge, SeverityBadge, StatusBadge } from './bits'

/** A finding with its "Why?" drawer: rule id, triggering inputs, citations. The signature element. */
export function FindingCard({ f, open = false }: { f: Finding; open?: boolean }) {
  const rule = RULE_BY_ID[f.ruleId]
  const date = f.dateId ? getDate(f.dateId) : undefined
  return (
    <article className={`finding finding--${f.severity}`}>
      <div className="finding-head">
        <div className="finding-meta">
          <SeverityBadge severity={f.severity} />
          <StatusBadge status={f.status} />
          {date ? (
            <span className="kicker">
              applies from {formatDate(date.date)}
              {date.status === 'verify' ? ' (verify)' : ''}
            </span>
          ) : null}
        </div>
        <h3 className="h3">{f.title}</h3>
        <p className="finding-summary">{f.summary}</p>
        {f.details?.length ? (
          <ul className="finding-details">
            {f.details.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        ) : null}
        {f.condition ? (
          <p className="finding-summary">
            <span className="kicker">Condition, {f.condition.owner}: </span>
            {f.condition.acceptance}
          </p>
        ) : null}
      </div>
      <details className="why" open={open}>
        <summary>
          Why? <RuleBadge id={f.ruleId} />
        </summary>
        <div className="why-body">
          {rule ? <p className="finding-summary muted">{rule.description}</p> : null}
          <div className="why-grid">
            <dl className="why-block">
              <dt>Your answers that triggered it</dt>
              <dd>
                {f.triggers.map((t, i) => (
                  <div className="trigger" key={i}>
                    <span className="trigger-q">{t.question}</span>
                    <span className="trigger-v">{t.value}</span>
                  </div>
                ))}
              </dd>
            </dl>
            <dl className="why-block">
              <dt>Citations</dt>
              <dd>
                {f.citations.map((c) => (
                  <Citation key={c} id={c} />
                ))}
                {date ? (
                  <div className="cite">
                    <span className="cite-label">{date.label}</span>
                    <span className="cite-url">
                      {formatDate(date.date)}
                      {date.note ? ` . ${date.note}` : ''}
                    </span>
                  </div>
                ) : null}
              </dd>
            </dl>
          </div>
        </div>
      </details>
    </article>
  )
}
