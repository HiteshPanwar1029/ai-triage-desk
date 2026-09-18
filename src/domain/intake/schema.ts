/**
 * Intake schema: the questions, their options, and the Zod schema.
 * One topic per step. Every option value is a stable id used by rules and tests.
 */
import { z } from 'zod'

export const ORG = ['regulated_fs', 'private', 'public_body', 'private_public_service'] as const
export const ROLE = ['deployer', 'provider', 'both', 'modifier'] as const
export const FUNCTIONS = [
  'scores_people',
  'decides_individuals',
  'generates_content',
  'chats',
  'fraud',
  'internal_docs',
  'biometrics',
  'emotion',
  'monitors_employees',
  'other',
] as const
export const AREA = [
  'credit',
  'insurance',
  'recruitment',
  'employment',
  'public_services',
  'education',
  'biometrics',
  'critical_infra',
  'specialist',
  'none',
] as const
export const AREA_ROLE = ['narrow_procedural', 'improves_human', 'detects_patterns', 'preparatory', 'material'] as const
export const AFFECTED = ['customers', 'employees', 'businesses', 'nobody'] as const
export const DECISION_ROLE = ['automated', 'human_reviews', 'assistive', 'none'] as const
export const PERSONAL_DATA = ['none', 'ordinary', 'special', 'children'] as const
export const SCALE = ['lt1k', '1k_100k', 'gt100k'] as const
export const TASK_TYPE = ['classify', 'summarise', 'reasoning'] as const

export const ART5_ITEMS = [
  'social_scoring',
  'manipulation',
  'exploit_vulnerabilities',
  'emotion_work_edu',
  'facial_scraping',
  'biometric_categorisation',
  'predictive_policing',
  'realtime_biometric_le',
  'intimate_imagery',
] as const

export const IntakeSchema = z.object({
  name: z.string().trim().min(1, 'Give the use case a name').max(120),
  description: z.string().trim().min(1, 'One line on what it does').max(400),
  org: z.enum(ORG),
  role: z.enum(ROLE),
  functions: z.array(z.enum(FUNCTIONS)).min(1, 'Pick at least one'),
  area: z.enum(AREA),
  areaRole: z.enum(AREA_ROLE),
  profiling: z.boolean(),
  affected: z.enum(AFFECTED),
  decisionRole: z.enum(DECISION_ROLE),
  personalData: z.enum(PERSONAL_DATA),
  scale: z.enum(SCALE),
  combinesDatasets: z.boolean(),
  newTech: z.boolean(),
  blocksAccess: z.boolean(),
  vulnerable: z.boolean(),
  art5: z.object({
    social_scoring: z.boolean(),
    manipulation: z.boolean(),
    exploit_vulnerabilities: z.boolean(),
    emotion_work_edu: z.boolean(),
    facial_scraping: z.boolean(),
    biometric_categorisation: z.boolean(),
    predictive_policing: z.boolean(),
    realtime_biometric_le: z.boolean(),
    intimate_imagery: z.boolean(),
  }),
  modelPlan: z.object({
    taskType: z.enum(TASK_TYPE),
    builtOnGpai: z.boolean(),
    volumePerMonth: z.number().int().nonnegative().max(1_000_000_000),
    avgInputTokens: z.number().int().nonnegative().max(10_000_000),
    avgOutputTokens: z.number().int().nonnegative().max(10_000_000),
    euResidency: z.boolean(),
  }),
  oversight: z.object({
    namedOwner: z.boolean(),
    humanOverride: z.boolean(),
  }),
})

export type Intake = z.infer<typeof IntakeSchema>
export type Art5Key = (typeof ART5_ITEMS)[number]

/** A blank intake with safe defaults, used by the stepper. */
export function emptyIntake(): Intake {
  return {
    name: '',
    description: '',
    org: 'regulated_fs',
    role: 'deployer',
    functions: [],
    area: 'none',
    areaRole: 'material',
    profiling: false,
    affected: 'customers',
    decisionRole: 'human_reviews',
    personalData: 'ordinary',
    scale: '1k_100k',
    combinesDatasets: false,
    newTech: true,
    blocksAccess: false,
    vulnerable: false,
    art5: {
      social_scoring: false,
      manipulation: false,
      exploit_vulnerabilities: false,
      emotion_work_edu: false,
      facial_scraping: false,
      biometric_categorisation: false,
      predictive_policing: false,
      realtime_biometric_le: false,
      intimate_imagery: false,
    },
    modelPlan: {
      taskType: 'classify',
      builtOnGpai: true,
      volumePerMonth: 10_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 300,
      euResidency: true,
    },
    oversight: { namedOwner: true, humanOverride: true },
  }
}

/** Annex III areas that concern natural persons in this tool's scope. */
export const ANNEX3_AREAS: Record<string, { point: string; label: string }> = {
  biometrics: { point: 'Annex III point 1', label: 'Biometrics' },
  critical_infra: { point: 'Annex III point 2', label: 'Critical infrastructure' },
  education: { point: 'Annex III point 3', label: 'Education and vocational training' },
  recruitment: { point: 'Annex III point 4(a)', label: 'Recruitment and selection' },
  employment: { point: 'Annex III point 4(b)', label: 'Employment decisions and monitoring' },
  public_services: { point: 'Annex III point 5(a)', label: 'Access to essential public services and benefits' },
  credit: { point: 'Annex III point 5(b)', label: 'Creditworthiness and credit scoring' },
  insurance: { point: 'Annex III point 5(c)', label: 'Life and health insurance risk and pricing' },
}

/** Areas where a decision typically has a legal or similarly significant effect on a person. */
export const LEGAL_EFFECT_AREAS = new Set<string>(['credit', 'insurance', 'recruitment', 'employment', 'public_services', 'education'])

export interface Option {
  value: string
  label: string
  helper?: string
}

export type QuestionType = 'text' | 'textarea' | 'single' | 'multi' | 'boolean' | 'number' | 'checklist'

export interface Question {
  id: string
  /** Path into Intake, e.g. "modelPlan.taskType". */
  path: string
  step: number
  label: string
  helper: string
  type: QuestionType
  options?: Option[]
  /** Rule ids explaining why we ask. */
  why: string[]
  /** Optional note about what the answer feeds. */
  feeds?: string
}

export const STEPS = [
  { id: 1, title: 'The use case', kicker: 'What and who' },
  { id: 2, title: 'What the AI does', kicker: 'Function and area' },
  { id: 3, title: 'People and decisions', kicker: 'Who is affected' },
  { id: 4, title: 'Personal data', kicker: 'GDPR screen' },
  { id: 5, title: 'Red lines', kicker: 'Art 5 check' },
  { id: 6, title: 'Model plan', kicker: 'Fit and cost' },
  { id: 7, title: 'Oversight', kicker: 'Who owns it' },
] as const

export const QUESTIONS: Question[] = [
  {
    id: 'Q1a', path: 'name', step: 1, type: 'text',
    label: 'Name of the use case',
    helper: 'Short and specific. It goes on the memo and in the register.',
    why: [],
  },
  {
    id: 'Q1b', path: 'description', step: 1, type: 'textarea',
    label: 'One line on what it does',
    helper: 'Who uses it, on what, to decide or produce what.',
    why: [],
  },
  {
    id: 'Q2', path: 'org', step: 1, type: 'single',
    label: 'Who is deploying it?',
    helper: 'Public bodies and providers of public services carry an extra fundamental-rights assessment.',
    options: [
      { value: 'regulated_fs', label: 'Regulated financial services firm', helper: 'Bank, insurer, payments, investment firm' },
      { value: 'private', label: 'Other private company' },
      { value: 'public_body', label: 'Public body' },
      { value: 'private_public_service', label: 'Private entity providing public services' },
    ],
    why: ['AIA-27-FRIA', 'IE-CBI'],
  },
  {
    id: 'Q3', path: 'role', step: 1, type: 'single',
    label: 'What is our role?',
    helper: 'Duties differ a lot between building and buying. Rebranding or heavily changing a bought system can make you the provider.',
    options: [
      { value: 'deployer', label: 'We buy it and use it (deployer)' },
      { value: 'provider', label: 'We build it (provider)' },
      { value: 'both', label: 'Both: we build and use it' },
      { value: 'modifier', label: 'We rebrand or substantially modify a bought system' },
    ],
    why: ['AIA-25-BECOMES-PROVIDER', 'AIA-PROVIDER-DUTIES', 'AIA-26-DEPLOYER-DUTIES'],
  },
  {
    id: 'Q4', path: 'functions', step: 2, type: 'multi',
    label: 'What does the AI do?',
    helper: 'Pick everything that applies.',
    options: [
      { value: 'scores_people', label: 'Scores or ranks people' },
      { value: 'decides_individuals', label: 'Recommends or decides about individuals' },
      { value: 'generates_content', label: 'Generates text, images or audio' },
      { value: 'chats', label: 'Chats with customers or the public' },
      { value: 'fraud', label: 'Detects fraud or anomalies' },
      { value: 'internal_docs', label: 'Analyses internal documents or processes' },
      { value: 'biometrics', label: 'Recognises faces or other biometrics' },
      { value: 'emotion', label: 'Infers emotions' },
      { value: 'monitors_employees', label: 'Monitors employees' },
      { value: 'other', label: 'Something else' },
    ],
    why: ['AIA-50-CHAT', 'AIA-50-SYNTHETIC', 'AIA-50-EMOTION-BIOMETRIC', 'AIA-06-ANNEX3-FRAUD-EXCL', 'GDPR-WP248'],
  },
  {
    id: 'Q5', path: 'area', step: 2, type: 'single',
    label: 'Which area is it used in?',
    helper: 'These are the Annex III high-risk areas. Pick the closest one, or none.',
    options: [
      { value: 'credit', label: 'Creditworthiness or credit score of individuals' },
      { value: 'insurance', label: 'Life or health insurance risk and pricing' },
      { value: 'recruitment', label: 'Recruitment or selection' },
      { value: 'employment', label: 'Employment decisions', helper: 'Promotion, termination, task allocation, monitoring' },
      { value: 'public_services', label: 'Access to essential public services or benefits' },
      { value: 'education', label: 'Education or vocational training' },
      { value: 'biometrics', label: 'Biometric identification or categorisation' },
      { value: 'critical_infra', label: 'Critical infrastructure safety' },
      { value: 'specialist', label: 'Law enforcement, migration, justice or elections', helper: 'Out of scope for this tool. Needs specialist review.' },
      { value: 'none', label: 'None of these' },
    ],
    why: ['AIA-06-HIGH-RISK', 'AIA-SPECIALIST'],
  },
  {
    id: 'Q6', path: 'areaRole', step: 2, type: 'single',
    label: 'Within that area, what is its role?',
    helper: 'Four narrow roles can take a system out of high-risk, unless it profiles people.',
    options: [
      { value: 'material', label: 'It materially influences the decision' },
      { value: 'narrow_procedural', label: 'A narrow procedural task only' },
      { value: 'improves_human', label: 'It improves the result of a task a human already completed' },
      { value: 'detects_patterns', label: 'It detects patterns or deviations but does not replace human assessment' },
      { value: 'preparatory', label: 'A preparatory task only' },
    ],
    why: ['AIA-06-3-DEROGATION'],
  },
  {
    id: 'Q7', path: 'profiling', step: 2, type: 'boolean',
    label: 'Does it profile individuals?',
    helper: 'Evaluating personal aspects such as reliability, behaviour, interests or economic situation.',
    why: ['AIA-06-3-PROFILING', 'GDPR-35-3A'],
  },
  {
    id: 'Q8', path: 'affected', step: 3, type: 'single',
    label: 'Who is affected by the output?',
    helper: 'Annex III and GDPR are about people, not companies.',
    options: [
      { value: 'customers', label: 'Customers (individuals)' },
      { value: 'employees', label: 'Employees or applicants' },
      { value: 'businesses', label: 'Businesses only' },
      { value: 'nobody', label: 'Nobody outside the team (internal only)' },
    ],
    why: ['AIA-06-HIGH-RISK', 'GDPR-WP248'],
  },
  {
    id: 'Q9', path: 'decisionRole', step: 3, type: 'single',
    label: 'What is its role in decisions?',
    helper: 'Fully automated decisions with legal or similar effects have their own GDPR rule.',
    options: [
      { value: 'automated', label: 'Fully automated decision' },
      { value: 'human_reviews', label: 'Recommendation a human reviews before deciding' },
      { value: 'assistive', label: 'Assistive only, no recommendation' },
      { value: 'none', label: 'No decision about people' },
    ],
    why: ['GDPR-22', 'VERDICT'],
  },
  {
    id: 'Q14', path: 'blocksAccess', step: 3, type: 'boolean',
    label: 'Could the output block someone from a service or contract?',
    helper: 'For example a declined loan, a rejected application or a closed account.',
    why: ['GDPR-22', 'GDPR-WP248'],
  },
  {
    id: 'Q15', path: 'vulnerable', step: 3, type: 'boolean',
    label: 'Are vulnerable people involved?',
    helper: 'Children, employees, or people in financial difficulty.',
    why: ['GDPR-WP248'],
  },
  {
    id: 'Q10', path: 'personalData', step: 4, type: 'single',
    label: 'What personal data does it use?',
    helper: 'Pick the most sensitive category that applies.',
    options: [
      { value: 'none', label: 'None (fully anonymised or no data about people)' },
      { value: 'ordinary', label: 'Ordinary personal data' },
      { value: 'special', label: 'Special category data', helper: 'Health, biometrics for ID, ethnicity, religion, politics, union, sex life, genetics' },
      { value: 'children', label: "Children's data" },
    ],
    why: ['GDPR-NONE', 'GDPR-09', 'GDPR-35-3B'],
  },
  {
    id: 'Q11', path: 'scale', step: 4, type: 'single',
    label: 'How many people are affected?',
    helper: 'Rough order of magnitude per year.',
    options: [
      { value: 'lt1k', label: 'Fewer than 1,000' },
      { value: '1k_100k', label: '1,000 to 100,000' },
      { value: 'gt100k', label: 'More than 100,000' },
    ],
    why: ['GDPR-WP248', 'GDPR-35-3B'],
  },
  {
    id: 'Q12', path: 'combinesDatasets', step: 4, type: 'boolean',
    label: 'Does it combine datasets from different sources?',
    helper: 'Data collected for different purposes, or by different controllers.',
    why: ['GDPR-WP248', 'GDPR-DPC-LIST'],
  },
  {
    id: 'Q13', path: 'newTech', step: 4, type: 'boolean',
    label: 'Is it new technology for this use?',
    helper: 'Generative AI, large language models, or a novel application of an existing technique.',
    why: ['GDPR-WP248'],
  },
  {
    id: 'Q16', path: 'art5', step: 5, type: 'checklist',
    label: 'Does the system do any of these?',
    helper: 'These practices are banned outright. Any yes stops the assessment.',
    options: [
      { value: 'social_scoring', label: 'Social scoring of people across contexts' },
      { value: 'manipulation', label: 'Manipulative or subliminal techniques that distort behaviour' },
      { value: 'exploit_vulnerabilities', label: 'Exploiting vulnerabilities such as age, disability or social situation' },
      { value: 'emotion_work_edu', label: 'Emotion recognition at work or in education', helper: 'Medical and safety uses excepted' },
      { value: 'facial_scraping', label: 'Untargeted scraping of facial images to build a database' },
      { value: 'biometric_categorisation', label: 'Biometric categorisation to infer sensitive traits' },
      { value: 'predictive_policing', label: 'Predicting criminal offences from profiling alone' },
      { value: 'realtime_biometric_le', label: 'Real-time remote biometric identification for law enforcement' },
      { value: 'intimate_imagery', label: 'Generating intimate or sexual imagery of real people without consent', helper: 'Added by the 2026 Omnibus' },
    ],
    why: ['AIA-05-PROHIBITED'],
  },
  {
    id: 'Q17a', path: 'modelPlan.taskType', step: 6, type: 'single',
    label: 'What kind of task is the model doing?',
    helper: 'This picks the class of model, not a vendor.',
    options: [
      { value: 'classify', label: 'Classify, route or score' },
      { value: 'summarise', label: 'Summarise or generate text' },
      { value: 'reasoning', label: 'Complex reasoning or drafting with consequences' },
    ],
    why: ['MODELFIT'],
  },
  {
    id: 'Q17b', path: 'modelPlan.builtOnGpai', step: 6, type: 'boolean',
    label: 'Is it built on a general-purpose model from a vendor?',
    helper: 'A large language model or foundation model you call through an API or run yourself.',
    why: ['AIA-GPAI'],
  },
  {
    id: 'Q17c', path: 'modelPlan.volumePerMonth', step: 6, type: 'number',
    label: 'Requests per month',
    helper: 'A rough number is fine.',
    why: ['MODELFIT'],
  },
  {
    id: 'Q17d', path: 'modelPlan.avgInputTokens', step: 6, type: 'number',
    label: 'Average input size (tokens)',
    helper: 'About 750 words per 1,000 tokens.',
    why: ['MODELFIT'],
  },
  {
    id: 'Q17e', path: 'modelPlan.avgOutputTokens', step: 6, type: 'number',
    label: 'Average output size (tokens)',
    helper: 'Short labels are tens of tokens; a summary is a few hundred.',
    why: ['MODELFIT'],
  },
  {
    id: 'Q17f', path: 'modelPlan.euResidency', step: 6, type: 'boolean',
    label: 'Must the data stay in the EU?',
    helper: 'Usually yes for a regulated firm. It narrows vendor choice.',
    why: ['MODELFIT'],
  },
  {
    id: 'Q18a', path: 'oversight.namedOwner', step: 7, type: 'boolean',
    label: 'Is there a named business owner (first line of defence)?',
    helper: 'Someone accountable for the outcomes, not just the build.',
    why: ['VERDICT'],
  },
  {
    id: 'Q18b', path: 'oversight.humanOverride', step: 7, type: 'boolean',
    label: 'Can a human override the output?',
    helper: 'A real override, with authority and time to use it.',
    why: ['VERDICT', 'AIA-26-DEPLOYER-DUTIES'],
  },
]

export const QUESTION_BY_PATH: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.path, q]))

/** Human label for an intake value, used in triggers and the memo. */
export function labelFor(path: string, value: unknown): string {
  const q = QUESTION_BY_PATH[path]
  if (!q) return String(value)
  if (Array.isArray(value)) {
    return value.map((v) => q.options?.find((o) => o.value === v)?.label ?? String(v)).join(', ')
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return q.options?.find((o) => o.value === value)?.label ?? String(value)
}
