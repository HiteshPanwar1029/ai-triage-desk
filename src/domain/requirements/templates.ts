/**
 * Requirements generator. Template-based, no LLM. Epic + capability stories from
 * the functions, plus governance stories that follow the rules that fired.
 */
import type { Assessment } from '../engine/evaluate'
import type { Intake } from '../intake/schema'
import { labelFor } from '../intake/schema'

export interface Story {
  id: string
  type: 'Epic' | 'Story'
  summary: string
  description: string
  acceptance: string[]
  labels: string[]
  epic?: string
  ruleId?: string
  citations: string[]
}

export interface Requirements {
  epic: Story
  capability: Story[]
  governance: Story[]
}

function persona(intake: Intake): string {
  switch (intake.area) {
    case 'credit':
      return 'credit officer'
    case 'insurance':
      return 'underwriter'
    case 'recruitment':
      return 'recruiter'
    case 'employment':
      return 'line manager'
    case 'education':
      return 'course administrator'
    case 'public_services':
      return 'case worker'
    default:
      break
  }
  if (intake.functions.includes('fraud')) return 'fraud analyst'
  if (intake.functions.includes('chats')) return 'customer'
  if (intake.functions.includes('internal_docs')) return 'case handler'
  return 'business user'
}

const CAPABILITY: Record<Intake['functions'][number], (name: string) => { summary: string; want: string; so: string; ac: string[] }> = {
  scores_people: (name) => ({
    summary: `Pre-score from ${name}`,
    want: `see a score or rank for each case from ${name}`,
    so: 'I can prioritise my reviews',
    ac: ['Given a new case, when it is loaded, then a score, its confidence and the top contributing factors are shown', 'Given a score, when I disagree, then I can record my own assessment and reason'],
  }),
  decides_individuals: (name) => ({
    summary: `Recommendation from ${name}`,
    want: `receive a recommended outcome from ${name} for each individual case`,
    so: 'I can decide faster with the same care',
    ac: ['Given a recommendation, when I open the case, then the recommendation is labelled as a recommendation, not a decision', 'Given a recommendation, when I decide, then my decision is what the customer receives'],
  }),
  generates_content: (name) => ({
    summary: `Draft from ${name}`,
    want: `get a draft text from ${name}`,
    so: 'I can edit rather than start from blank',
    ac: ['Given a draft, when it is shown, then it is clearly marked as AI-generated and editable', 'Given an edited draft, when I send it, then the final version is stored with my name on it'],
  }),
  chats: (name) => ({
    summary: `Answers from ${name}`,
    want: `ask ${name} questions and get answers in plain words`,
    so: 'I can get help without waiting for an agent',
    ac: ['Given a first message, when the conversation starts, then I am told I am talking to an AI', 'Given any point in the conversation, when I ask for a person, then I am handed over to a human'],
  }),
  fraud: (name) => ({
    summary: `Alerts from ${name}`,
    want: `receive alerts from ${name} ranked by likelihood`,
    so: 'I can investigate the most suspicious first',
    ac: ['Given an alert, when I open it, then the triggering signals are listed', 'Given an alert I close as a false positive, when I do so, then the outcome feeds the monthly accuracy review'],
  }),
  internal_docs: (name) => ({
    summary: `Summary from ${name}`,
    want: `get a short summary and suggested category from ${name} for each document`,
    so: 'I can handle the file faster',
    ac: ['Given a document, when it is summarised, then the summary links back to the source passages', 'Given a summary, when I find an error, then I can flag it and the flag is counted'],
  }),
  biometrics: (name) => ({
    summary: `Biometric check by ${name}`,
    want: `use ${name} to confirm identity`,
    so: 'the check is faster and consistent',
    ac: ['Given a person, when the check runs, then they were told beforehand and had an alternative route', 'Given a failed match, when it happens, then a human can complete the check'],
  }),
  emotion: (name) => ({
    summary: `Signals from ${name}`,
    want: `see the signals ${name} infers`,
    so: 'I can decide whether to act',
    ac: ['Given an inferred signal, when it is shown, then the person concerned was informed and the use is outside the workplace and education bans'],
  }),
  monitors_employees: (name) => ({
    summary: `Monitoring by ${name}`,
    want: `use ${name} to spot process issues`,
    so: 'I can fix them early',
    ac: ['Given monitoring, when it starts, then workers and their representatives were informed in advance', 'Given an individual flag, when raised, then it is reviewed by a person before any action'],
  }),
  other: (name) => ({
    summary: `Output from ${name}`,
    want: `use the output of ${name} in my work`,
    so: 'I can do the task faster',
    ac: ['Given an output, when I use it, then I can see what input produced it'],
  }),
}

interface Gov {
  summary: string
  as: string
  want: string
  so: string
  ac: string[]
}

const GOVERNANCE: Record<string, Gov> = {
  'AIA-26-DEPLOYER-DUTIES': {
    summary: 'Human oversight and override',
    as: 'reviewer',
    want: 'override any output with one click and a reason',
    so: 'the final call stays with a person',
    ac: ['Given an output, when I override it, then the override and my reason are logged with my name and time', 'Given an override, when the monthly report runs, then the override rate is shown by reviewer', 'Given system logs, when six months pass, then they are still retrievable'],
  },
  'AIA-PROVIDER-DUTIES': {
    summary: 'Logging and technical documentation',
    as: 'compliance lead',
    want: 'automatic logs and an up-to-date technical file',
    so: 'we can show the conformity assessment evidence',
    ac: ['Given the system is running, when an output is produced, then input reference, version, output and timestamp are logged', 'Given a release, when it ships, then the technical documentation is updated in the same change'],
  },
  'AIA-50-CHAT': {
    summary: 'AI disclosure notice',
    as: 'customer',
    want: 'to be told I am talking to an AI before the first exchange',
    so: 'I can choose a human instead',
    ac: ['Given a new conversation, when it opens, then the notice is shown before any input', 'Given the notice, when tested with a screen reader, then it is announced'],
  },
  'AIA-50-SYNTHETIC': {
    summary: 'Mark generated content',
    as: 'compliance lead',
    want: 'generated output to be marked and, where shown to customers, labelled',
    so: 'nobody mistakes it for human-written',
    ac: ['Given generated content, when it is stored, then it carries a machine-readable marker', 'Given generated content shown to a customer, when displayed, then a visible AI label is present'],
  },
  'AIA-50-EMOTION-BIOMETRIC': {
    summary: 'Notice before exposure',
    as: 'person exposed to the system',
    want: 'a clear notice before it is used on me',
    so: 'I know and can object',
    ac: ['Given a person about to be exposed, when the interaction starts, then the notice is shown and the alternative route offered'],
  },
  'GDPR-35-3A': {
    summary: 'DPIA sign-off gate',
    as: 'DPO',
    want: 'a completed DPIA before real data is processed',
    so: 'risks are assessed before, not after',
    ac: ['Given the pipeline, when a deploy to production is attempted, then it is blocked unless a signed DPIA reference is attached', 'Given a pilot, when it uses real customer data, then the same gate applies'],
  },
  'GDPR-35-3B': {
    summary: 'DPIA sign-off gate (special category data)',
    as: 'DPO',
    want: 'a completed DPIA before special category data is processed',
    so: 'risks are assessed before, not after',
    ac: ['Given the pipeline, when a deploy to production is attempted, then it is blocked unless a signed DPIA reference is attached'],
  },
  'GDPR-WP248': {
    summary: 'DPIA screening on file',
    as: 'DPO',
    want: 'the screening decision recorded with the criteria considered',
    so: 'we can stand over the decision',
    ac: ['Given the screening, when it is saved, then the nine criteria and the outcome are stored with the record of processing'],
  },
  'AIA-27-FRIA': {
    summary: 'FRIA sign-off gate',
    as: 'compliance lead',
    want: 'the fundamental rights impact assessment completed and notified before first use',
    so: 'we meet Art 27 on time',
    ac: ['Given first use, when it is scheduled, then the FRIA is signed and the notification sent beforehand', 'Given a DPIA exists, when the FRIA is drafted, then it references the DPIA rather than repeating it'],
  },
  'AIA-06-3-DEROGATION': {
    summary: 'Art 6(4) assessment note',
    as: 'compliance lead',
    want: 'the derogation assessment written and the system registered',
    so: 'we can show why it is not high-risk',
    ac: ['Given the assessment note, when a regulator asks, then it is available within one working day', 'Given a scope change, when the role grows, then the assessment is redone'],
  },
  'GDPR-22': {
    summary: 'Explanation and contest route',
    as: 'customer',
    want: 'to request an explanation and have a person reconsider',
    so: 'an automated decision is not the end of the road',
    ac: ['Given an automated decision, when I contest it, then a person reviews it and replies within the SLA', 'Given a request for explanation, when made, then the main reasons are given in plain words'],
  },
  'AIA-86-EXPLANATION': {
    summary: 'Explanation on request',
    as: 'customer',
    want: 'a clear explanation of the role the AI played in a decision about me',
    so: 'I understand it and can challenge it',
    ac: ['Given a decision, when I ask, then I get a plain-language explanation of the AI role and the main elements within the complaints SLA'],
  },
  'AIA-04-LITERACY': {
    summary: 'AI literacy training before access',
    as: 'user of the system',
    want: 'training completed before I get access',
    so: 'I know what it can and cannot do',
    ac: ['Given a new user, when access is requested, then it is granted only after the training is recorded as complete', 'Given the training record, when audited, then completion dates are available per user'],
  },
  'AIA-GPAI': {
    summary: 'Vendor documentation and evaluation pack',
    as: 'product owner',
    want: 'the vendor model documentation and our own evaluation on file',
    so: 'we know what we bought',
    ac: ['Given the go-live checklist, when reviewed, then the vendor documentation, acceptable-use terms and our evaluation results are attached'],
  },
  'GDPR-09': {
    summary: 'Art 9 condition documented',
    as: 'DPO',
    want: 'the Art 9(2) condition identified before design',
    so: 'we do not build something we cannot lawfully run',
    ac: ['Given the design review, when special category data is in scope, then the Art 9(2) condition is recorded and approved'],
  },
}

const BIAS: Gov = {
  summary: 'Pre-launch fairness test',
  as: 'model risk lead',
  want: 'a fairness test on protected groups before launch',
  so: 'we find bias before customers do',
  ac: ['Given the validation set, when the test runs, then error rates are reported by protected group', 'Given a material gap, when found, then launch is blocked until it is explained or fixed'],
}

const ACCURACY: Gov = {
  summary: 'Monthly drift report',
  as: 'model risk lead',
  want: 'a monthly accuracy and drift report',
  so: 'we catch degradation early',
  ac: ['Given a month of production data, when the report runs, then accuracy, override rate and drift are shown against the launch baseline', 'Given a breach of the tolerance, when detected, then the business owner is alerted within one working day'],
}

export function generateRequirements(a: Assessment): Requirements {
  const intake = a.intake
  const name = intake.name
  const audience = labelFor('affected', intake.affected).toLowerCase()
  const p = persona(intake)
  const epicId = 'EPIC-1'
  const epic: Story = {
    id: epicId,
    type: 'Epic',
    summary: `Deploy ${name} for ${audience}`,
    description: `${intake.description} Verdict: ${a.verdict}. AI Act tier: ${a.aiact.tierLabel}. GDPR: ${a.gdpr.dpiaLabel}.`,
    acceptance: a.conditions.slice(0, 3).map((c) => c.acceptance),
    labels: ['ai-triage', a.aiact.tier],
    citations: [],
  }

  let n = 1
  const capability: Story[] = intake.functions.map((fn) => {
    const t = CAPABILITY[fn](name)
    return {
      id: `CAP-${n++}`,
      type: 'Story',
      summary: t.summary,
      description: `As a ${p}, I want to ${t.want} so that ${t.so}.`,
      acceptance: t.ac,
      labels: ['capability'],
      epic: epicId,
      citations: [],
    }
  })

  const seen = new Set<string>()
  const governance: Story[] = []
  let g = 1
  const push = (gov: Gov, ruleId: string, citations: string[]) => {
    if (seen.has(gov.summary)) return
    seen.add(gov.summary)
    governance.push({
      id: `GOV-${g++}`,
      type: 'Story',
      summary: gov.summary,
      description: `As a ${gov.as}, I want ${gov.want} so that ${gov.so}.`,
      acceptance: gov.ac,
      labels: ['governance', ruleId],
      epic: epicId,
      ruleId,
      citations,
    })
  }
  for (const f of a.findings) {
    const gov = GOVERNANCE[f.ruleId]
    if (gov) push(gov, f.ruleId, f.citations)
  }
  if (a.aiact.tier === 'high-risk') {
    push(BIAS, 'AIA-PROVIDER-DUTIES', ['aiact-art10'])
    push(ACCURACY, 'AIA-26-DEPLOYER-DUTIES', ['aiact-art15', 'aiact-art26'])
  }
  return { epic, capability, governance }
}

export function allStories(r: Requirements): Story[] {
  return [r.epic, ...r.capability, ...r.governance]
}
