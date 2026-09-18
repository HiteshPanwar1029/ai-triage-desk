/**
 * EU AI Act rules, evaluated in order. The first rule that sets a tier wins;
 * later tier rules check `ctx.tier` before firing. Everything is paraphrased.
 */
import type { Rule } from './types'
import { ANNEX3_AREAS } from '../intake/schema'
import { trig, trigItem, has, affectsIndividuals, isAnnex3Area, isDeployerRole, isProviderRole, DEROGATION_ROLES } from './util'

const ART5_CITATION: Record<string, string> = {
  social_scoring: 'Art 5(1)(c)',
  manipulation: 'Art 5(1)(a)',
  exploit_vulnerabilities: 'Art 5(1)(b)',
  emotion_work_edu: 'Art 5(1)(f)',
  facial_scraping: 'Art 5(1)(e)',
  biometric_categorisation: 'Art 5(1)(g)',
  predictive_policing: 'Art 5(1)(d)',
  realtime_biometric_le: 'Art 5(1)(h)',
  intimate_imagery: 'Art 5(1)(ba), added 2026',
}

export const AIACT_RULES: Rule[] = [
  {
    id: 'AIA-05-PROHIBITED',
    domain: 'aiact',
    title: 'Prohibited practice',
    description: 'Any Art 5 practice is banned outright. The assessment stops here.',
    citations: ['aiact-art5'],
    evaluate(intake, ctx) {
      const hits = Object.entries(intake.art5).filter(([, v]) => v).map(([k]) => k)
      if (hits.length === 0) return []
      ctx.tier = 'prohibited'
      ctx.prohibited = true
      const usesNewItem = hits.includes('intimate_imagery')
      return [
        {
          ruleId: 'AIA-05-PROHIBITED',
          domain: 'aiact',
          kind: 'tier',
          title: 'Prohibited under Art 5',
          summary: 'At least one selected practice is banned in the EU regardless of safeguards. It cannot be deployed in this form.',
          citations: usesNewItem ? ['aiact-art5', 'omnibus'] : ['aiact-art5'],
          triggers: hits.map((h) => trigItem('art5', h)),
          status: usesNewItem ? 'verify' : 'confirmed',
          severity: 'stop',
          dateId: usesNewItem ? 'art5-new-prohibitions' : 'art5-prohibitions',
          details: hits.map((h) => `${ART5_CITATION[h]}: ${trigItem('art5', h).value}`),
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'The use case is withdrawn or redesigned so that no Art 5 practice remains, and Compliance confirms this in writing.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-SPECIALIST',
    domain: 'aiact',
    title: 'Specialist area, out of scope',
    description: 'Law enforcement, migration, justice and elections need specialist review. This tool does not assess them.',
    citations: ['aiact-annex3'],
    evaluate(intake, ctx) {
      if (ctx.prohibited || intake.area !== 'specialist') return []
      ctx.tier = 'specialist-review'
      return [
        {
          ruleId: 'AIA-SPECIALIST',
          domain: 'aiact',
          kind: 'tier',
          title: 'Needs specialist review',
          summary: 'Annex III points 6 to 8 (law enforcement, migration, justice, elections) carry special rules this tool does not model. Treat the area as high-risk until a specialist says otherwise.',
          citations: ['aiact-annex3'],
          triggers: trig(intake, 'area'),
          status: 'verify',
          severity: 'high',
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'A specialist legal review of the Annex III classification is completed before any further design work.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-06-ANNEX3-FRAUD-EXCL',
    domain: 'aiact',
    title: 'Credit fraud detection is carved out of Annex III',
    description: 'Annex III point 5(b) excludes systems used to detect financial fraud. They are not high-risk on that ground.',
    citations: ['aiact-annex3'],
    evaluate(intake, ctx) {
      if (ctx.tier || intake.area !== 'credit' || !has(intake, 'fraud')) return []
      ctx.tier = 'not-high-risk-excluded'
      ctx.annexPoint = 'Annex III point 5(b), fraud exception'
      return [
        {
          ruleId: 'AIA-06-ANNEX3-FRAUD-EXCL',
          domain: 'aiact',
          kind: 'tier',
          title: 'Not high-risk: fraud detection carve-out',
          summary: 'Creditworthiness systems are high-risk, but Annex III 5(b) carves out systems used to detect financial fraud. The GDPR screen still applies in full.',
          citations: ['aiact-annex3', 'aiact-art6'],
          triggers: [...trig(intake, 'area'), trigItem('functions', 'fraud')],
          status: 'confirmed',
          severity: 'info',
          details: ['If the same model also scores creditworthiness for lending decisions, that second use is high-risk and needs its own assessment.'],
        },
      ]
    },
  },
  {
    id: 'AIA-06-3-DEROGATION',
    domain: 'aiact',
    title: 'Art 6(3) derogation',
    description: 'A system in an Annex III area is not high-risk if it only does a narrow procedural task, improves a completed human task, detects patterns without replacing human assessment, or does preparatory work. Profiling blocks this.',
    citations: ['aiact-art6-3', 'aiact-art6-4', 'aiact-art49'],
    evaluate(intake, ctx) {
      if (ctx.tier || !isAnnex3Area(intake) || !affectsIndividuals(intake)) return []
      if (!DEROGATION_ROLES.has(intake.areaRole) || intake.profiling) return []
      ctx.tier = 'not-high-risk-derogation'
      ctx.annexPoint = ANNEX3_AREAS[intake.area]?.point
      return [
        {
          ruleId: 'AIA-06-3-DEROGATION',
          domain: 'aiact',
          kind: 'tier',
          title: 'Not high-risk via Art 6(3), but document it',
          summary: 'The system sits in an Annex III area but its role is narrow enough for the Art 6(3) derogation. The provider must document that assessment before launch and register the system in the EU database.',
          citations: ['aiact-art6-3', 'aiact-art6-4', 'aiact-art49', 'omnibus'],
          triggers: trig(intake, 'area', 'areaRole', 'profiling'),
          status: 'confirmed',
          severity: 'medium',
          dateId: 'annex3-high-risk',
          details: [
            'Art 6(4): document the assessment and keep it available for the national authority.',
            'Art 49(2): registration in the EU database was kept by the 2026 Omnibus, with a simplified information set.',
            'If the role grows into materially influencing the decision, the derogation falls away.',
          ],
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'An Art 6(4) assessment note is on file explaining why the system does not materially influence the decision, and the registration is done.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-06-3-PROFILING',
    domain: 'aiact',
    title: 'Profiling blocks the derogation',
    description: 'An Annex III system that profiles natural persons is always high-risk, whatever its role.',
    citations: ['aiact-art6-3'],
    evaluate(intake, ctx) {
      if (ctx.tier || !isAnnex3Area(intake) || !affectsIndividuals(intake)) return []
      if (!intake.profiling || !DEROGATION_ROLES.has(intake.areaRole)) return []
      return [
        {
          ruleId: 'AIA-06-3-PROFILING',
          domain: 'aiact',
          kind: 'note',
          title: 'Narrow role, but profiling keeps it high-risk',
          summary: 'The role would qualify for the Art 6(3) derogation, but the last paragraph of Art 6(3) says an Annex III system that profiles people is always high-risk.',
          citations: ['aiact-art6-3', 'gdpr-art4'],
          triggers: trig(intake, 'areaRole', 'profiling'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'AIA-06-HIGH-RISK',
    domain: 'aiact',
    title: 'High-risk under Annex III',
    description: 'A system used in an Annex III area, affecting people, with no carve-out or derogation, is high-risk.',
    citations: ['aiact-art6', 'aiact-annex3', 'aiact-art113'],
    evaluate(intake, ctx) {
      if (ctx.tier || !isAnnex3Area(intake) || !affectsIndividuals(intake)) return []
      const point = ANNEX3_AREAS[intake.area]
      ctx.tier = 'high-risk'
      ctx.highRisk = true
      ctx.annexPoint = point?.point
      return [
        {
          ruleId: 'AIA-06-HIGH-RISK',
          domain: 'aiact',
          kind: 'tier',
          title: `High-risk: ${point?.point}`,
          summary: `${point?.label} is listed in Annex III. High-risk obligations apply from the deferred date set by the 2026 Omnibus.`,
          citations: ['aiact-art6', 'aiact-annex3', 'omnibus'],
          triggers: trig(intake, 'area', 'affected', ...(intake.profiling ? ['profiling'] : [])),
          status: 'confirmed',
          severity: 'high',
          dateId: 'annex3-high-risk',
        },
      ]
    },
  },
  {
    id: 'AIA-ANNEX3-NO-INDIVIDUALS',
    domain: 'aiact',
    title: 'Annex III area but no individuals affected',
    description: 'Annex III points concern natural persons. If the output only affects businesses or nobody, it is likely outside Annex III, but confirm that claim.',
    citations: ['aiact-annex3'],
    evaluate(intake, ctx) {
      if (ctx.tier || !isAnnex3Area(intake) || affectsIndividuals(intake)) return []
      ctx.tier = 'minimal'
      return [
        {
          ruleId: 'AIA-ANNEX3-NO-INDIVIDUALS',
          domain: 'aiact',
          kind: 'tier',
          title: 'Likely outside Annex III: no natural persons affected',
          summary: 'The area is on the Annex III list, but the answer says no individuals are affected. Annex III is about natural persons, so this reads as not high-risk. Check the claim: sole traders and guarantors are individuals.',
          citations: ['aiact-annex3', 'aiact-art3'],
          triggers: trig(intake, 'area', 'affected'),
          status: 'verify',
          severity: 'medium',
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'A short note confirms that no natural person is scored, ranked or decided about, including sole traders and guarantors.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-26-DEPLOYER-DUTIES',
    domain: 'aiact',
    title: 'Deployer duties for high-risk systems',
    description: 'Deployers of high-risk systems must use the system as instructed, assign competent human oversight, control input data, monitor, keep logs, and inform workers and affected people.',
    citations: ['aiact-art26'],
    evaluate(intake, ctx) {
      if (!ctx.highRisk || !isDeployerRole(intake)) return []
      const workplace = intake.affected === 'employees' || intake.area === 'employment' || intake.area === 'recruitment'
      return [
        {
          ruleId: 'AIA-26-DEPLOYER-DUTIES',
          domain: 'aiact',
          kind: 'obligation',
          title: 'Deployer duties (Art 26)',
          summary: 'As deployer we must run the system per the provider instructions, assign trained people with real authority to oversee it, make sure input data is relevant, monitor it in use, keep the logs it generates for at least six months, and tell affected people a high-risk system is used on them.',
          citations: ['aiact-art26'],
          triggers: trig(intake, 'role'),
          status: 'confirmed',
          severity: 'high',
          dateId: 'annex3-high-risk',
          details: [
            'Art 26(1): use in line with the instructions for use.',
            'Art 26(2): human oversight by people with competence, training and authority.',
            'Art 26(4): input data relevant and representative for the intended purpose.',
            'Art 26(5): monitor operation; inform the provider and authority of serious incidents.',
            'Art 26(6): keep automatically generated logs for at least six months.',
            ...(workplace ? ['Art 26(7): inform workers and their representatives before putting it into service at the workplace.'] : []),
            'Art 26(11): inform natural persons subject to decisions that a high-risk system is in use.',
            ...(intake.oversight.humanOverride ? [] : ['Human override is answered "No". Art 26(2) oversight is hard to show without it.']),
          ],
          condition: {
            owner: '1LoD Business',
            acceptance: 'Oversight roles are named, trained and empowered to override; logs are retained for six months or longer; notices to affected people are in place before go-live.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-86-EXPLANATION',
    domain: 'aiact',
    title: 'Right to explanation',
    description: 'People affected by a decision taken with a high-risk system (except critical infrastructure) can ask the deployer for a clear explanation of the role the AI played.',
    citations: ['aiact-art86'],
    evaluate(intake, ctx) {
      if (!ctx.highRisk || !affectsIndividuals(intake) || intake.area === 'critical_infra') return []
      if (intake.decisionRole === 'none') return []
      return [
        {
          ruleId: 'AIA-86-EXPLANATION',
          domain: 'aiact',
          kind: 'obligation',
          title: 'Right to explanation (Art 86)',
          summary: 'Anyone affected by a decision that the system helped make can ask for a clear, meaningful explanation of its role and the main elements of the decision.',
          citations: ['aiact-art86'],
          triggers: trig(intake, 'decisionRole', 'affected'),
          status: 'confirmed',
          severity: 'medium',
          dateId: 'annex3-high-risk',
          condition: {
            owner: '1LoD Business',
            acceptance: 'A tested process exists to give a plain-language explanation of the AI role in a decision within the complaints SLA.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-27-FRIA',
    domain: 'aiact',
    title: 'Fundamental rights impact assessment',
    description: 'Deployers that are public bodies or provide public services, and deployers of credit-scoring or life/health insurance systems, must assess fundamental-rights impact before first use.',
    citations: ['aiact-art27'],
    evaluate(intake, ctx) {
      if (!ctx.highRisk || !isDeployerRole(intake)) return []
      const byOrg = intake.org === 'public_body' || intake.org === 'private_public_service'
      const byArea = intake.area === 'credit' || intake.area === 'insurance'
      if (!byOrg && !byArea) return []
      ctx.fria = true
      return [
        {
          ruleId: 'AIA-27-FRIA',
          domain: 'aiact',
          kind: 'obligation',
          title: 'FRIA required (Art 27)',
          summary: byArea
            ? 'Credit scoring and life or health insurance pricing are the two private-sector uses where a deployer must complete a fundamental rights impact assessment before first use.'
            : 'Public bodies and private providers of public services must complete a fundamental rights impact assessment before first use.',
          citations: ['aiact-art27'],
          triggers: trig(intake, byArea ? 'area' : 'org'),
          status: 'confirmed',
          severity: 'high',
          dateId: 'annex3-high-risk',
          details: [
            'Describe the process, period and frequency of use, the people affected, the specific risks, the oversight measures, and what happens if a risk materialises.',
            'Notify the market surveillance authority of the results.',
            'Art 27(4): where a DPIA already covers part of this, build on it rather than repeating it.',
          ],
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'A completed FRIA is signed off and notified before first use, cross-referenced to the DPIA.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-PROVIDER-DUTIES',
    domain: 'aiact',
    title: 'Provider duties for high-risk systems',
    description: 'Providers of high-risk systems carry the full Chapter III Section 2 requirements and conformity assessment.',
    citations: ['aiact-art9', 'aiact-art10', 'aiact-art11', 'aiact-art12', 'aiact-art13', 'aiact-art14', 'aiact-art15', 'aiact-art17', 'aiact-art43', 'aiact-art49'],
    evaluate(intake, ctx) {
      if (!ctx.highRisk || !isProviderRole(intake)) return []
      return [
        {
          ruleId: 'AIA-PROVIDER-DUTIES',
          domain: 'aiact',
          kind: 'obligation',
          title: 'Provider duties (Arts 9 to 17, 43, 49)',
          summary: 'Because we build (or become the provider of) a high-risk system, we own the full provider stack: risk management, data governance, technical documentation, logging, instructions for deployers, human-oversight design, accuracy and robustness, a quality management system, conformity assessment and registration.',
          citations: ['aiact-art9', 'aiact-art10', 'aiact-art11', 'aiact-art12', 'aiact-art13', 'aiact-art14', 'aiact-art15', 'aiact-art17', 'aiact-art43', 'aiact-art49'],
          triggers: trig(intake, 'role'),
          status: 'confirmed',
          severity: 'high',
          dateId: 'annex3-high-risk',
          details: [
            'Art 9 risk management across the lifecycle.',
            'Art 10 training, validation and test data governance, including bias examination.',
            'Art 11 technical documentation (Annex IV).',
            'Art 12 automatic logging.',
            'Art 13 transparency and instructions for deployers.',
            'Art 14 human oversight designed in.',
            'Art 15 accuracy, robustness and cybersecurity.',
            'Art 17 quality management system.',
            'Art 43 conformity assessment; Art 49 registration before placing on the market.',
          ],
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'A provider compliance plan maps each of Arts 9 to 17 to an owner and evidence, and the conformity assessment route is chosen.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-25-BECOMES-PROVIDER',
    domain: 'aiact',
    title: 'Rebranding or substantial modification makes you the provider',
    description: 'Putting your name on a high-risk system, substantially modifying it, or changing its purpose so it becomes high-risk shifts provider duties to you.',
    citations: ['aiact-art25'],
    evaluate(intake) {
      if (intake.role !== 'modifier') return []
      return [
        {
          ruleId: 'AIA-25-BECOMES-PROVIDER',
          domain: 'aiact',
          kind: 'note',
          title: 'Art 25: we may count as the provider',
          summary: 'Rebranding a bought system or substantially modifying it makes us the provider for AI Act purposes, with the original provider handing over documentation. Check the contract and the scale of the change.',
          citations: ['aiact-art25'],
          triggers: trig(intake, 'role'),
          status: 'confirmed',
          severity: 'medium',
          condition: {
            owner: '2LoD Compliance',
            acceptance: 'Legal confirms whether the modification is substantial and the vendor contract covers documentation hand-over under Art 25(2).',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-50-CHAT',
    domain: 'aiact',
    title: 'Tell people they are talking to an AI',
    description: 'Systems that interact with people must make that clear, unless it is obvious.',
    citations: ['aiact-art50'],
    evaluate(intake, ctx) {
      if (ctx.prohibited || !has(intake, 'chats')) return []
      ctx.art50 = true
      return [
        {
          ruleId: 'AIA-50-CHAT',
          domain: 'aiact',
          kind: 'obligation',
          title: 'Disclose the AI (Art 50(1))',
          summary: 'People interacting with the system must be told they are dealing with an AI, unless that is obvious to a reasonably attentive person. Design the disclosure into the first interaction.',
          citations: ['aiact-art50'],
          triggers: [trigItem('functions', 'chats')],
          status: 'confirmed',
          severity: 'medium',
          dateId: 'art50-transparency',
          condition: {
            owner: '1LoD Business',
            acceptance: 'A clear "you are talking to an AI" notice appears before the first exchange and a route to a human is offered.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-50-SYNTHETIC',
    domain: 'aiact',
    title: 'Mark synthetic content',
    description: 'Generated text, image, audio or video must be marked as artificial in a machine-readable way by the provider. Deployers must disclose deepfakes and AI-written public-interest text.',
    citations: ['aiact-art50'],
    evaluate(intake, ctx) {
      if (ctx.prohibited || !has(intake, 'generates_content')) return []
      ctx.art50 = true
      const provider = isProviderRole(intake)
      return [
        {
          ruleId: 'AIA-50-SYNTHETIC',
          domain: 'aiact',
          kind: 'obligation',
          title: provider ? 'Mark generated output (Art 50(2))' : 'Check vendor marking; disclose where required (Art 50(2) and 50(4))',
          summary: provider
            ? 'As provider we must mark generated output as artificial in a machine-readable, detectable way.'
            : 'The marking duty sits with the vendor; ask for evidence. If the output could pass as a real person or event, or is published on matters of public interest, we must disclose it is AI-generated.',
          citations: ['aiact-art50', 'omnibus'],
          triggers: [trigItem('functions', 'generates_content'), ...trig(intake, 'role')],
          status: 'confirmed',
          severity: 'medium',
          dateId: 'art50-transparency',
          details: ['Generative systems already on the market before 2 August 2026 have until 2 December 2026 to add machine-readable marking.'],
          condition: {
            owner: provider ? '2LoD Compliance' : '1LoD Business',
            acceptance: provider
              ? 'Output carries a machine-readable marking that survives normal use, tested before launch.'
              : 'Vendor evidence of Art 50(2) marking is on file and any customer-facing generated content carries a visible AI label.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-50-EMOTION-BIOMETRIC',
    domain: 'aiact',
    title: 'Inform people exposed to emotion recognition or biometric categorisation',
    description: 'Deployers must tell people when such a system is used on them and process the data under GDPR.',
    citations: ['aiact-art50'],
    evaluate(intake, ctx) {
      if (ctx.prohibited || !(has(intake, 'emotion') || has(intake, 'biometrics'))) return []
      ctx.art50 = true
      return [
        {
          ruleId: 'AIA-50-EMOTION-BIOMETRIC',
          domain: 'aiact',
          kind: 'obligation',
          title: 'Inform exposed people (Art 50(3))',
          summary: 'People exposed to emotion recognition or biometric categorisation must be informed, and the personal data handled under the GDPR. Check first that the use is not one of the Art 5 bans.',
          citations: ['aiact-art50', 'aiact-art5'],
          triggers: intake.functions.filter((f) => f === 'emotion' || f === 'biometrics').map((f) => trigItem('functions', f)),
          status: 'confirmed',
          severity: 'medium',
          dateId: 'art50-transparency',
          condition: {
            owner: '1LoD Business',
            acceptance: 'A notice is given before exposure and the DPO has confirmed the GDPR basis for the biometric or emotion data.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-GPAI',
    domain: 'aiact',
    title: 'Built on a general-purpose model',
    description: 'Model-level duties sit with the model provider. The deployer collects the documentation and evaluates the model for its use.',
    citations: ['aiact-art53', 'aiact-art55'],
    evaluate(intake, ctx) {
      if (ctx.prohibited || !intake.modelPlan.builtOnGpai) return []
      return [
        {
          ruleId: 'AIA-GPAI',
          domain: 'aiact',
          kind: 'note',
          title: 'GPAI: duties sit with the model provider (Arts 53 and 55)',
          summary: 'The general-purpose model provider owes documentation, copyright policy and, for the largest models, systemic-risk controls. Our job is to collect that documentation, accept the acceptable-use terms knowingly, and test the model for this use.',
          citations: ['aiact-art53', 'aiact-art55'],
          triggers: trig(intake, 'modelPlan.builtOnGpai'),
          status: 'confirmed',
          severity: 'info',
          dateId: 'gpai',
          details: ['Ask the vendor for: model documentation, acceptable-use policy, evaluation evidence, data-retention and training terms, sub-processors, hosting location, version pinning.'],
          condition: {
            owner: '1LoD Business',
            acceptance: 'Vendor documentation pack is on file and an evaluation on our own data is recorded before go-live.',
          },
        },
      ]
    },
  },
  {
    id: 'AIA-MINIMAL',
    domain: 'aiact',
    title: 'Minimal risk',
    description: 'Nothing above applied, so the AI Act asks only for voluntary codes and AI literacy.',
    citations: ['aiact', 'aiact-art4'],
    evaluate(intake, ctx) {
      if (ctx.tier) return []
      ctx.tier = 'minimal'
      return [
        {
          ruleId: 'AIA-MINIMAL',
          domain: 'aiact',
          kind: 'tier',
          title: 'Minimal risk under the AI Act',
          summary: 'No prohibited practice, no Annex III area affecting people. The AI Act leaves this to voluntary codes of conduct, plus the transparency and literacy duties listed here.',
          citations: ['aiact', 'aiact-art4'],
          triggers: trig(intake, 'area', 'affected'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'AIA-04-LITERACY',
    domain: 'aiact',
    title: 'AI literacy',
    description: 'Providers and deployers must take measures to support the AI literacy of staff who operate or use AI systems.',
    citations: ['aiact-art4', 'omnibus'],
    evaluate(intake) {
      return [
        {
          ruleId: 'AIA-04-LITERACY',
          domain: 'aiact',
          kind: 'obligation',
          title: 'AI literacy (Art 4, as amended 2026)',
          summary: 'We must take measures to support the AI literacy of the people who operate and use this system. The 2026 Omnibus softened the wording from ensuring a sufficient level to supporting it, but training still needs to exist and be recorded.',
          citations: ['aiact-art4', 'omnibus'],
          triggers: trig(intake, 'role'),
          status: 'confirmed',
          severity: 'info',
          dateId: 'omnibus-in-force',
        },
      ]
    },
  },
]

