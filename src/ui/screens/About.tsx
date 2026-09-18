import { useEffect } from 'react'
import { SOURCES, LEGAL_AS_OF } from '../../domain/legal/sources'
import { DATES, formatDate } from '../../domain/legal/dates'
import { ALL_RULES, ENGINE_VERSION } from '../../domain/engine/evaluate'
import { AUTHORITIES } from '../../domain/legal/ireland.rules'
import { MODELS, PRICES_AS_OF } from '../../domain/modelfit/estimate'
import { Section, StatusBadge, RuleBadge } from '../components/bits'

export function About() {
  useEffect(() => {
    document.title = 'About and method · AI Use-Case Triage Desk'
  }, [])
  const verifySources = SOURCES.filter((s) => s.status === 'verify')
  const verifyDates = DATES.filter((d) => d.status === 'verify')
  return (
    <div>
      <div className="eyebrow">About and method</div>
      <h1 className="h1">How the desk reaches a verdict</h1>
      <p className="lede mt-3">
        A deterministic rules engine reads eighteen answers and applies the EU AI Act, the GDPR and the Irish supervisory map as data files with an as-of date. There is no model in the loop, no network call, and no legal advice.
      </p>

      <Section kicker="Scope" title="What it is and is not" id="scope">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="panel panel-pad">
            <h3 className="h3">It is</h3>
            <ul className="finding-details mt-2">
              <li>An indicative screen for an AI business analyst or junior consultant at an Irish regulated firm, bank first.</li>
              <li>A trace: every conclusion shows the rule id, the answers that triggered it and the article it rests on.</li>
              <li>Local-first: saved assessments live in this browser's IndexedDB. Nothing is sent anywhere.</li>
            </ul>
          </div>
          <div className="panel panel-pad">
            <h3 className="h3">It is not</h3>
            <ul className="finding-details mt-2">
              <li>Legal advice. Confirm with Legal, Compliance and the DPO.</li>
              <li>A full GRC platform, multi-user, or a treatment of non-EU regimes.</li>
              <li>Law enforcement, migration, justice or elections: those go to specialist review.</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section kicker="Formulas" title="The three deterministic rules of thumb" id="formulas">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel panel-pad">
            <h3 className="h3">Verdict</h3>
            <ul className="finding-details mt-2">
              <li>Stop: any Art 5 practice.</li>
              <li>Redesign: high-risk and fully automated with no human override, or Art 22 applies with no human override.</li>
              <li>Go with conditions: any condition raised (high-risk, DPIA, FRIA, Art 50, derogation note, and so on).</li>
              <li>Go: nothing to do beyond AI literacy.</li>
            </ul>
          </div>
          <div className="panel panel-pad">
            <h3 className="h3">Inherent risk</h3>
            <ul className="finding-details mt-2">
              <li>H: high-risk under the AI Act or Art 22 GDPR applies.</li>
              <li>M: DPIA required or Art 50 transparency duties.</li>
              <li>L: otherwise.</li>
            </ul>
          </div>
          <div className="panel panel-pad">
            <h3 className="h3">DPIA</h3>
            <ul className="finding-details mt-2">
              <li>Art 35(3)(a) or (b) met: required.</li>
              <li>Else two or more WP248 criteria: required.</li>
              <li>One criterion: document why not. None: not indicated.</li>
              <li>Large scale means 1,000 people or more per year.</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section kicker="Verify" title={`${verifySources.length + verifyDates.length} items not confirmed at build time`} id="verify">
        <p className="body" style={{ maxWidth: '70ch' }}>
          Items with a verify badge could not be checked against an official page when the legal content was frozen on {formatDate(LEGAL_AS_OF)}. They are shown as such rather than dressed up as certain.
        </p>
        <ul className="finding-details mt-3">
          {verifySources.map((s) => (
            <li key={s.id}>
              <strong>{s.label}.</strong> {s.note}
            </li>
          ))}
          {verifyDates.map((d) => (
            <li key={d.id}>
              <strong>{d.label}.</strong> {d.note}
            </li>
          ))}
          <li>
            <strong>Model prices marked verify.</strong> Supplied with the plan, not checked against a vendor page.
          </li>
          <li>
            <strong>Irish authority mapping.</strong> The list of 15 is official; which one is in play for a given use case is this tool's reading of their sectors.
          </li>
        </ul>
      </Section>

      <Section kicker="Dates" title="Applicability dates" id="dates">
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">What</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {[...DATES]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((d) => (
                  <tr key={d.id}>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                      {formatDate(d.date)}
                    </td>
                    <td>
                      {d.label}
                      {d.note ? <div className="why-ask">{d.note}</div> : null}
                    </td>
                    <td>{d.status === 'verify' ? <StatusBadge status="verify" /> : <span className="badge badge--confirmed">confirmed</span>}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section kicker="Rules" title={`${ALL_RULES.length} rules, engine ${ENGINE_VERSION}`} id="rules">
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Rule</th>
                <th scope="col">What it does</th>
                <th scope="col">Cites</th>
              </tr>
            </thead>
            <tbody>
              {ALL_RULES.map((r) => (
                <tr key={r.id}>
                  <td>
                    <RuleBadge id={r.id} />
                  </td>
                  <td>
                    <strong>{r.title}.</strong> {r.description}
                  </td>
                  <td className="mono" style={{ fontSize: 11 }}>
                    {r.citations.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section kicker="Ireland" title="The AI Office and the 15 competent authorities" id="authorities">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {AUTHORITIES.map((a) => (
            <div className="panel panel-pad" key={a.id}>
              <h3 className="h3">{a.name}</h3>
              {a.irish ? <div className="kicker mt-1">{a.irish}</div> : null}
              <p className="finding-summary mt-2">{a.sector}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section kicker="Sources" title="Citation registry" id="sources">
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Source</th>
                <th scope="col">Instrument</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.id}>
                  <td>
                    <a href={s.url} target="_blank" rel="noreferrer noopener" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                      {s.label}
                    </a>
                    {s.note ? <div className="why-ask">{s.note}</div> : null}
                  </td>
                  <td>{s.instrument}</td>
                  <td>{s.status === 'verify' ? <StatusBadge status="verify" /> : <span className="badge badge--confirmed">confirmed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section kicker="Model prices" title={`As of ${formatDate(PRICES_AS_OF)}`} id="prices">
        <div tabIndex={0} aria-label="Scrollable table" className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">Class</th>
                <th scope="col">In / out per 1M tokens</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id}>
                  <td>
                    {m.name}
                    <div className="why-ask">{m.notes}</div>
                  </td>
                  <td>{m.class_label}</td>
                  <td className="mono">
                    ${m.input_usd_per_mtok} / ${m.output_usd_per_mtok}
                  </td>
                  <td>{m.status === 'verify' ? <StatusBadge status="verify" /> : <span className="badge badge--confirmed">confirmed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section kicker="Attribution" title="Who made this" id="attribution">
        <p className="body" style={{ maxWidth: '70ch' }}>
          Specified and directed by Hitesh Panwar. Built with Claude (Anthropic): Claude Code, Claude Fable 5.1. Part of The Governance Layer portfolio. Design tokens and type follow the portfolio's tokens.css.
        </p>
      </Section>
    </div>
  )
}
