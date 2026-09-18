import { Link, useNavigate } from 'react-router-dom'
import { CASES } from '../../data/cases'
import { evaluate } from '../../domain/engine/evaluate'
import { useStore } from '../../store/useStore'
import { VERDICT_CLASS } from '../components/bits'
import { FindingCard } from '../components/FindingCard'
import { formatDate } from '../../domain/legal/dates'

const hero = CASES[0]!
const heroAssessment = evaluate(hero.intake)

export function Home() {
  const navigate = useNavigate()
  const reset = useStore((s) => s.reset)
  const start = () => {
    reset()
    navigate('/new')
  }
  const tierFinding = heroAssessment.findings.find((f) => f.kind === 'tier')!
  return (
    <div>
      <section className="hero">
        <div className="hero-grid grid-bg" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div style={{ position: 'relative' }}>
          <div className="eyebrow">EU AI Act · GDPR · Irish supervision</div>
          <h1 className="h1">
            "We want to use AI for X" becomes a cited go/no-go in about ten minutes.
          </h1>
          <div className="hero-pos">
            <div className="hero-pos-bar" aria-hidden="true" />
            <p className="hero-pos-text">
              Answer eighteen plain questions. Get the AI Act tier, the GDPR screen, who supervises you in Ireland, the conditions, the user stories and a one-page memo. Every conclusion shows the rule that fired, your answer that triggered it, and the article it rests on.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 mt-8">
            <button type="button" className="btn" onClick={start}>
              Start a new assessment
            </button>
            <a className="btn btn--ghost" href="#samples">
              Try a sample case
            </a>
          </div>
          <p className="kicker mt-6">Indicative screening, not legal advice. Runs entirely in your browser.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="live-h">
        <div className="section-head">
          <div>
            <div className="kicker">Live sample: {hero.title}</div>
            <h2 className="h2" id="live-h">
              What a result looks like
            </h2>
          </div>
          <Link className="btn btn--ghost btn--small" to={`/case/${hero.id}`}>
            Open the full result
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className={`verdict ${VERDICT_CLASS[heroAssessment.verdict]}`}>
            <div className="verdict-glow" aria-hidden="true" />
            <div className="kicker">Verdict</div>
            <div className="verdict-word">{heroAssessment.verdict}</div>
            <p className="finding-summary">{heroAssessment.verdictReason}</p>
            <div className="stat-strip mt-5">
              <div className="stat">
                <div className="stat-num">{heroAssessment.aiact.tierLabel}</div>
                <div className="stat-label">AI Act</div>
              </div>
              <div className="stat">
                <div className="stat-num">{heroAssessment.gdpr.dpiaLabel}</div>
                <div className="stat-label">GDPR</div>
              </div>
            </div>
          </div>
          <div className="trail">
            <FindingCard f={tierFinding} open />
          </div>
        </div>
      </section>

      <section className="section" id="samples" aria-labelledby="samples-h">
        <div className="section-head">
          <div>
            <div className="kicker">{CASES.length} seeded cases</div>
            <h2 className="h2" id="samples-h">
              Try a sample case
            </h2>
          </div>
        </div>
        <div className="sample-grid">
          {CASES.map((c) => {
            const a = evaluate(c.intake)
            return (
              <Link key={c.id} to={`/case/${c.id}`} className="sample">
                <span className={`badge ${a.verdict === 'Stop' ? 'badge--stop' : a.verdict === 'Redesign' ? 'badge--high' : a.verdict === 'Go' ? 'badge--info' : 'badge--medium'}`}>
                  {a.verdict}
                </span>
                <span className="sample-title">{c.title}</span>
                <span className="sample-blurb">{c.blurb}</span>
                <span className="sample-blurb" style={{ color: "rgba(var(--fg-rgb), 0.8)" }}>{c.why}</span>
                <span className="kicker">
                  {a.aiact.tierLabel} · {a.gdpr.dpiaLabel}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="how-h">
        <div className="section-head">
          <div>
            <div className="kicker">How it works</div>
            <h2 className="h2" id="how-h">
              Rules, not opinions
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Deterministic', 'Same answers, same result. Rules live in data files with an as-of date, and the engine is a pure function.'],
            ['Cited', 'Each finding links to EUR-Lex or the official Irish source. Unconfirmed items carry a visible verify badge instead of pretending.'],
            ['Local', `No login, no API, no network. Saved assessments stay in this browser. Legal content as of ${formatDate(heroAssessment.legalAsOf)}.`],
          ].map(([t, b]) => (
            <div className="panel panel-pad" key={t}>
              <h3 className="h3">{t}</h3>
              <p className="body mt-2">{b}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
