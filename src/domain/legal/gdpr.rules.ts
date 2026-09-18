/**
 * GDPR screen. Runs after the AI Act rules so it can read FRIA status.
 */
import type { Rule, Finding } from './types'
import { LEGAL_EFFECT_AREAS } from '../intake/schema'
import { trig, has, affectsIndividuals, isLargeScale } from './util'
import type { Intake } from '../intake/schema'

const legalEffect = (intake: Intake) => intake.blocksAccess || LEGAL_EFFECT_AREAS.has(intake.area)
/** Evaluation and monitoring criteria are about people, so they need individuals to be affected at all. */
const evaluatesPeople = (intake: Intake) => affectsIndividuals(intake) && (intake.profiling || has(intake, 'scores_people') || has(intake, 'decides_individuals'))
const monitors = (intake: Intake) => affectsIndividuals(intake) && (has(intake, 'monitors_employees') || has(intake, 'fraud') || has(intake, 'biometrics'))
const sensitive = (intake: Intake) => intake.personalData === 'special' || intake.personalData === 'children'
const vulnerable = (intake: Intake) => intake.vulnerable || intake.affected === 'employees' || intake.personalData === 'children'

export interface Wp248Criterion {
  id: string
  label: string
  met: boolean
  because: string
}

/** The nine WP248 criteria, evaluated from the intake. Exported for the UI and tests. */
export function wp248Criteria(intake: Intake): Wp248Criterion[] {
  return [
    { id: 'evaluation', label: 'Evaluation or scoring, including profiling', met: evaluatesPeople(intake), because: 'profiling, scoring or deciding about individuals' },
    { id: 'automated', label: 'Automated decision with legal or similar effect', met: intake.decisionRole === 'automated' && legalEffect(intake), because: 'fully automated decision in an area with legal or similar effect' },
    { id: 'monitoring', label: 'Systematic monitoring', met: monitors(intake), because: 'employee monitoring, fraud or anomaly detection, or biometrics' },
    { id: 'sensitive', label: 'Sensitive or highly personal data', met: sensitive(intake), because: 'special category or children\'s data' },
    { id: 'large_scale', label: 'Large scale', met: isLargeScale(intake), because: '1,000 people or more per year' },
    { id: 'matching', label: 'Matching or combining datasets', met: intake.combinesDatasets, because: 'datasets combined from different sources' },
    { id: 'vulnerable', label: 'Vulnerable data subjects', met: vulnerable(intake), because: 'children, employees or people in financial difficulty' },
    { id: 'innovative', label: 'Innovative use or new technology', met: intake.newTech, because: 'generative AI, LLM or novel application' },
    { id: 'prevents', label: 'Prevents exercising a right or using a service', met: intake.blocksAccess, because: 'output can block a service or contract' },
  ]
}

export interface DpcItem {
  n: number
  label: string
  met: boolean
}

/** The DPC Art 35(4) list, 15 Nov 2018. Items 1, 7, 8 and 10 cannot be judged from this intake and are listed as unmet. */
export function dpcListMatches(intake: Intake): DpcItem[] {
  const profilingAccess = (intake.profiling || has(intake, 'scores_people')) && legalEffect(intake)
  return [
    { n: 1, label: 'Large-scale use of personal data for a new purpose (Art 6(4) compatibility test)', met: false },
    { n: 2, label: 'Profiling vulnerable persons, including children, to target marketing or online services', met: false },
    { n: 3, label: 'Profiling, algorithmic means or special category data used to determine access to services or with legal or similar effects', met: profilingAccess || (intake.personalData === 'special' && legalEffect(intake)) },
    { n: 4, label: 'Systematically monitoring, tracking or observing location or behaviour', met: monitors(intake) },
    { n: 5, label: 'Profiling individuals on a large scale', met: intake.profiling && isLargeScale(intake) },
    { n: 6, label: 'Biometric data to identify people, combined with another WP248 criterion', met: has(intake, 'biometrics') && wp248Criteria(intake).filter((c) => c.met).length >= 1 },
    { n: 7, label: 'Genetic data combined with another WP248 criterion', met: false },
    { n: 8, label: 'Indirectly sourced personal data without transparency', met: false },
    { n: 9, label: 'Combining or cross-referencing datasets for profiling or behavioural analysis', met: intake.combinesDatasets && evaluatesPeople(intake) },
    { n: 10, label: 'Large-scale processing where the Data Protection Act 2018 requires suitable and specific measures', met: false },
  ]
}

export const GDPR_RULES: Rule[] = [
  {
    id: 'GDPR-NONE',
    domain: 'gdpr',
    title: 'No personal data',
    description: 'If no personal data is processed the GDPR is not engaged. The anonymisation claim deserves a check.',
    citations: ['gdpr'],
    evaluate(intake, ctx) {
      if (intake.personalData !== 'none') {
        ctx.personalData = true
        return []
      }
      ctx.personalData = false
      ctx.dpia = 'not-engaged'
      return [
        {
          ruleId: 'GDPR-NONE',
          domain: 'gdpr',
          kind: 'flag',
          title: 'GDPR not engaged',
          summary: 'No personal data means no GDPR duties. That claim is worth a second look: pseudonymised data is still personal data, and free-text fields leak names.',
          citations: ['gdpr', 'gdpr-art4'],
          triggers: trig(intake, 'personalData'),
          status: 'confirmed',
          severity: 'info',
          details: ['Ask the DPO to confirm the anonymisation and that no re-identification is reasonably likely.'],
        },
      ]
    },
  },
  {
    id: 'GDPR-22',
    domain: 'gdpr',
    title: 'Solely automated decisions',
    description: 'A decision based solely on automated processing with legal or similarly significant effects needs an Art 22(2) exception and safeguards.',
    citations: ['gdpr-art22', 'wp251'],
    evaluate(intake, ctx) {
      if (!ctx.personalData || !affectsIndividuals(intake)) return []
      if (intake.decisionRole !== 'automated' || !legalEffect(intake)) return []
      ctx.art22 = true
      return [
        {
          ruleId: 'GDPR-22',
          domain: 'gdpr',
          kind: 'flag',
          title: 'Art 22 applies: solely automated decision with significant effect',
          summary: 'A fully automated decision that affects someone legally or similarly significantly is only allowed under one of three exceptions: necessary for a contract, authorised by law, or explicit consent. Even then people get human intervention, a chance to express their view, and the right to contest.',
          citations: ['gdpr-art22', 'gdpr-recital71', 'wp251'],
          triggers: trig(intake, 'decisionRole', intake.blocksAccess ? 'blocksAccess' : 'area'),
          status: 'confirmed',
          severity: 'high',
          details: [
            'Pick and document the Art 22(2) exception before build.',
            'Special category data needs Art 22(4): explicit consent or substantial public interest, plus safeguards.',
            ...(intake.oversight.humanOverride ? [] : ['Human override is "No". Art 22(3) requires human intervention on request, so the design needs to change.']),
          ],
          condition: {
            owner: '2LoD DPO',
            acceptance: 'The Art 22(2) exception is documented, and a human-intervention and contest route is live and tested before go-live.',
          },
        },
      ]
    },
  },
  {
    id: 'GDPR-35-3A',
    domain: 'gdpr',
    title: 'DPIA mandatory: systematic evaluation with significant effects',
    description: 'A systematic and extensive evaluation of personal aspects by automated means, including profiling, on which decisions with legal or similar effects are based, always needs a DPIA.',
    citations: ['gdpr-art35-3'],
    evaluate(intake, ctx) {
      if (!ctx.personalData || !affectsIndividuals(intake)) return []
      if (!evaluatesPeople(intake) || !legalEffect(intake)) return []
      if (intake.decisionRole !== 'automated' && intake.decisionRole !== 'human_reviews') return []
      ctx.dpia = 'required'
      return [
        {
          ruleId: 'GDPR-35-3A',
          domain: 'gdpr',
          kind: 'obligation',
          title: 'DPIA required: Art 35(3)(a)',
          summary: 'The system evaluates people by automated means and decisions with legal or similar effects are based on it. That is one of the three cases where a DPIA is always mandatory, even when a human makes the final call.',
          citations: ['gdpr-art35-3', 'wp248'],
          triggers: trig(intake, intake.profiling ? 'profiling' : 'functions', 'decisionRole', intake.blocksAccess ? 'blocksAccess' : 'area'),
          status: 'confirmed',
          severity: 'high',
          condition: {
            owner: '2LoD DPO',
            acceptance: 'A DPIA is completed and signed off by the DPO before any processing of real customer data, including pilots.',
          },
        },
      ]
    },
  },
  {
    id: 'GDPR-35-3B',
    domain: 'gdpr',
    title: 'DPIA mandatory: large-scale special category data',
    description: 'Large-scale processing of special category data always needs a DPIA.',
    citations: ['gdpr-art35-3', 'gdpr-art9'],
    evaluate(intake, ctx) {
      if (!ctx.personalData || intake.personalData !== 'special' || !isLargeScale(intake)) return []
      const already = ctx.dpia === 'required'
      ctx.dpia = 'required'
      return [
        {
          ruleId: 'GDPR-35-3B',
          domain: 'gdpr',
          kind: 'obligation',
          title: 'DPIA required: Art 35(3)(b)',
          summary: 'Special category data at scale is a mandatory DPIA case on its own.',
          citations: ['gdpr-art35-3', 'gdpr-art9'],
          triggers: trig(intake, 'personalData', 'scale'),
          status: 'confirmed',
          severity: 'high',
          condition: already
            ? undefined
            : {
                owner: '2LoD DPO',
                acceptance: 'A DPIA is completed and signed off by the DPO before any processing of real data, including pilots.',
              },
        },
      ]
    },
  },
  {
    id: 'GDPR-WP248',
    domain: 'gdpr',
    title: 'WP248 nine criteria',
    description: 'Two or more of the nine EDPB-endorsed criteria means a DPIA is required in most cases. One means document why not. None means not indicated.',
    citations: ['wp248', 'gdpr-art35'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      const criteria = wp248Criteria(intake)
      const met = criteria.filter((c) => c.met)
      const details = criteria.map((c) => `${c.met ? 'Met' : 'Not met'}: ${c.label}${c.met ? ` (${c.because})` : ''}`)
      const triggers = met.map((c) => ({ question: c.label, value: c.because }))
      if (ctx.dpia === 'required') {
        return [
          {
            ruleId: 'GDPR-WP248',
            domain: 'gdpr',
            kind: 'note',
            title: `WP248 screen: ${met.length} of 9 criteria met`,
            summary: 'A DPIA is already mandatory under Art 35(3). The WP248 screen is shown for the record.',
            citations: ['wp248'],
            triggers,
            status: 'confirmed',
            severity: 'info',
            details,
          },
        ]
      }
      let f: Finding
      if (met.length >= 2) {
        ctx.dpia = 'required'
        f = {
          ruleId: 'GDPR-WP248',
          domain: 'gdpr',
          kind: 'obligation',
          title: `DPIA required: ${met.length} of 9 WP248 criteria met`,
          summary: 'Two or more criteria met. The EDPB-endorsed guidance says that will need a DPIA in most cases.',
          citations: ['wp248', 'gdpr-art35'],
          triggers,
          status: 'confirmed',
          severity: 'high',
          details,
          condition: {
            owner: '2LoD DPO',
            acceptance: 'A DPIA is completed and signed off by the DPO before processing starts.',
          },
        }
      } else if (met.length === 1) {
        ctx.dpia = 'document-why-not'
        f = {
          ruleId: 'GDPR-WP248',
          domain: 'gdpr',
          kind: 'obligation',
          title: 'DPIA likely not needed: 1 of 9 criteria met. Document why.',
          summary: 'One criterion met. A DPIA is probably not required, but the reasoning must be written down so the DPO can stand over it.',
          citations: ['wp248', 'gdpr-art35'],
          triggers,
          status: 'confirmed',
          severity: 'medium',
          details,
          condition: {
            owner: '2LoD DPO',
            acceptance: 'A short screening note records the criteria considered and why no DPIA is needed.',
          },
        }
      } else {
        ctx.dpia = 'not-indicated'
        f = {
          ruleId: 'GDPR-WP248',
          domain: 'gdpr',
          kind: 'note',
          title: 'DPIA not indicated: 0 of 9 criteria met',
          summary: 'None of the nine criteria applies on these answers. Keep the screening note with the record of processing.',
          citations: ['wp248', 'gdpr-art35'],
          triggers: trig(intake, 'personalData'),
          status: 'confirmed',
          severity: 'info',
          details,
        }
      }
      return [f]
    },
  },
  {
    id: 'GDPR-DPC-LIST',
    domain: 'gdpr',
    title: 'DPC Art 35(4) list',
    description: 'The Irish DPC list of processing that requires a DPIA where screening shows likely high risk.',
    citations: ['dpc-dpia-list', 'gdpr-art35-4'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      const matched = dpcListMatches(intake).filter((i) => i.met)
      if (matched.length === 0) return []
      return [
        {
          ruleId: 'GDPR-DPC-LIST',
          domain: 'gdpr',
          kind: 'note',
          title: `Matches ${matched.length} item${matched.length > 1 ? 's' : ''} on the DPC Art 35(4) list`,
          summary: 'The Irish DPC list adds national cases where a DPIA is mandatory once screening shows likely high risk. Matched items are listed below.',
          citations: ['dpc-dpia-list', 'gdpr-art35-4'],
          triggers: matched.map((m) => ({ question: `DPC list item ${m.n}`, value: m.label })),
          status: 'confirmed',
          severity: 'info',
          details: matched.map((m) => `Item ${m.n}: ${m.label}`),
        },
      ]
    },
  },
  {
    id: 'GDPR-09',
    domain: 'gdpr',
    title: 'Special category and children\'s data',
    description: 'Special category data needs an Art 9(2) condition on top of a lawful basis. Children\'s data raises the bar on transparency and consent.',
    citations: ['gdpr-art9', 'gdpr-art8'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      if (intake.personalData === 'special') {
        return [
          {
            ruleId: 'GDPR-09',
            domain: 'gdpr',
            kind: 'obligation',
            title: 'Art 9 condition needed',
            summary: 'Special category data is banned unless one of the Art 9(2) conditions applies. Explicit consent is the usual private-sector route and it must be freely given, which is rarely true for customers or employees.',
            citations: ['gdpr-art9'],
            triggers: trig(intake, 'personalData'),
            status: 'confirmed',
            severity: 'high',
            condition: {
              owner: '2LoD DPO',
              acceptance: 'The Art 9(2) condition is identified and documented, with the Art 6 lawful basis alongside it.',
            },
          },
        ]
      }
      if (intake.personalData === 'children') {
        return [
          {
            ruleId: 'GDPR-09',
            domain: 'gdpr',
            kind: 'obligation',
            title: 'Children\'s data',
            summary: 'Children get specific protection. Consent for online services needs parental authorisation below the Irish digital age of consent of 16, and notices must be written for the child.',
            citations: ['gdpr-art8', 'gdpr-art6'],
            triggers: trig(intake, 'personalData'),
            status: 'confirmed',
            severity: 'high',
            condition: {
              owner: '2LoD DPO',
              acceptance: 'Age-appropriate notices and, where consent is used, a parental authorisation flow are reviewed by the DPO.',
            },
          },
        ]
      }
      return []
    },
  },
  {
    id: 'GDPR-OPEN',
    domain: 'gdpr',
    title: 'Open questions for the DPO',
    description: 'Lawful basis, transparency and retention are always decided by the DPO, never by this tool.',
    citations: ['gdpr-art6', 'gdpr-art13', 'gdpr-art5'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      return [
        {
          ruleId: 'GDPR-OPEN',
          domain: 'gdpr',
          kind: 'open-question',
          title: 'For the DPO: lawful basis, notices, retention',
          summary: 'These three are decisions, not screening outcomes, so the tool leaves them open.',
          citations: ['gdpr-art6', 'gdpr-art13', 'gdpr-art5'],
          triggers: trig(intake, 'personalData'),
          status: 'confirmed',
          severity: 'info',
          details: [
            'Art 6: which lawful basis, and if legitimate interests, where is the balancing test?',
            'Arts 13 and 14: what do the privacy notices say about this AI use, and when are they shown?',
            'Art 5(1)(e): how long are inputs, outputs and logs kept, and who deletes them?',
          ],
        },
      ]
    },
  },
  {
    id: 'GDPR-27-4-BRIDGE',
    domain: 'gdpr',
    title: 'FRIA can build on the DPIA',
    description: 'Where both a DPIA and a FRIA are needed, the FRIA complements the DPIA rather than duplicating it.',
    citations: ['aiact-art27', 'gdpr-art35'],
    evaluate(intake, ctx) {
      if (!ctx.fria || ctx.dpia !== 'required') return []
      return [
        {
          ruleId: 'GDPR-27-4-BRIDGE',
          domain: 'gdpr',
          kind: 'note',
          title: 'Do the DPIA first, then the FRIA on top (Art 27(4))',
          summary: 'Both assessments are needed. Run the DPIA first and let the FRIA reference it for the data-protection parts, adding the fundamental-rights view.',
          citations: ['aiact-art27', 'gdpr-art35'],
          triggers: trig(intake, 'area'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
]

