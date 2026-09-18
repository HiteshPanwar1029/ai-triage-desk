/**
 * Power BI pack: star-schema CSVs, a DAX measures file and a README.
 * Built from the saved register, so one assessment still produces a valid pack.
 */
import { toCsv } from './csv'
import type { Assessment } from '../engine/evaluate'
import type { RegisterMeta } from '../register/row'
import { TIER_LABELS } from '../engine/evaluate'
import { AUTHORITIES } from '../legal/ireland.rules'
import type { ZipEntry } from './zip'

export interface RegisterRecord {
  meta: RegisterMeta
  assessment: Assessment
}

const TIER_SORT: Record<string, number> = {
  prohibited: 1,
  'high-risk': 2,
  'specialist-review': 3,
  'not-high-risk-derogation': 4,
  'not-high-risk-excluded': 5,
  minimal: 6,
}

const RULE_TO_AUTHORITY: Record<string, string> = {
  'IE-AIOFFICE': 'aioffice',
  'IE-CBI': 'cbi',
  'IE-DPC': 'dpc',
  'IE-CNAM': 'cnam',
  'IE-WRC': 'wrc',
  'IE-CCPC': 'ccpc',
  'IE-CRU': 'cru',
}

export function powerBiPack(records: RegisterRecord[]): ZipEntry[] {
  const fact: unknown[][] = [
    ['assessment_id', 'use_case', 'tier_id', 'dpia_status', 'fria', 'art22', 'inherent_risk', 'verdict', 'owner', 'reviewer', 'status', 'created_at', 'next_review', 'conditions_count', 'engine_version', 'legal_as_of'],
  ]
  const conditions: unknown[][] = [['condition_id', 'assessment_id', 'rule_id', 'title', 'owner', 'acceptance', 'status', 'is_open']]
  const bridge: unknown[][] = [['assessment_id', 'regulator_id']]
  for (const r of records) {
    const a = r.assessment
    const fria = a.findings.some((f) => f.ruleId === 'AIA-27-FRIA')
    fact.push([
      r.meta.id,
      a.intake.name,
      a.aiact.tier,
      a.gdpr.dpia,
      fria ? 1 : 0,
      a.gdpr.art22 ? 1 : 0,
      a.inherentRisk,
      a.verdict,
      r.meta.owner,
      r.meta.reviewer,
      r.meta.status,
      r.meta.createdAt.slice(0, 10),
      r.meta.nextReviewDate,
      a.conditions.length,
      a.engineVersion,
      a.legalAsOf,
    ])
    a.conditions.forEach((c, i) => {
      conditions.push([`${r.meta.id}-C${i + 1}`, r.meta.id, c.ruleId, c.title, c.owner, c.acceptance, c.status, r.meta.status === 'Approved' ? 0 : 1])
    })
    for (const f of a.ireland.findings) {
      const auth = RULE_TO_AUTHORITY[f.ruleId]
      if (auth) bridge.push([r.meta.id, auth])
    }
  }
  const dimTier: unknown[][] = [['tier_id', 'tier_label', 'sort_order'], ...Object.entries(TIER_LABELS).map(([id, label]) => [id, label, TIER_SORT[id] ?? 9])]
  const dimRegulator: unknown[][] = [['regulator_id', 'regulator_name', 'sector'], ...AUTHORITIES.map((a) => [a.id, a.name, a.sector])]

  return [
    { name: 'fact_assessment.csv', content: toCsv(fact) },
    { name: 'dim_tier.csv', content: toCsv(dimTier) },
    { name: 'dim_regulator.csv', content: toCsv(dimRegulator) },
    { name: 'dim_condition.csv', content: toCsv(conditions) },
    { name: 'bridge_assessment_regulator.csv', content: toCsv(bridge) },
    { name: 'measures.dax', content: MEASURES_DAX },
    { name: 'POWERBI_README.md', content: POWERBI_README },
  ]
}

export const MEASURES_DAX = `// AI inventory measures. Paste each into a new measure on fact_assessment.

Assessments = COUNTROWS ( fact_assessment )

High-Risk Count =
CALCULATE ( [Assessments], fact_assessment[tier_id] = "high-risk" )

Prohibited Count =
CALCULATE ( [Assessments], fact_assessment[tier_id] = "prohibited" )

% Needing DPIA =
DIVIDE (
    CALCULATE ( [Assessments], fact_assessment[dpia_status] = "required" ),
    [Assessments]
)

% With FRIA =
DIVIDE ( CALCULATE ( [Assessments], fact_assessment[fria] = 1 ), [Assessments] )

Open Conditions =
CALCULATE ( COUNTROWS ( dim_condition ), dim_condition[is_open] = 1 )

Open Conditions by Owner =
CALCULATE ( [Open Conditions], ALLEXCEPT ( dim_condition, dim_condition[owner] ) )

Verify Items =
CALCULATE ( COUNTROWS ( dim_condition ), dim_condition[status] = "verify" )

Reviews Due in 90 Days =
CALCULATE (
    [Assessments],
    FILTER (
        fact_assessment,
        DATEDIFF ( TODAY (), fact_assessment[next_review], DAY ) <= 90
            && DATEDIFF ( TODAY (), fact_assessment[next_review], DAY ) >= 0
    )
)
`

export const POWERBI_README = `# Power BI pack: AI inventory dashboard

Files
- fact_assessment.csv: one row per saved assessment.
- dim_tier.csv: AI Act tiers with a sort order.
- dim_regulator.csv: the Irish authorities.
- dim_condition.csv: one row per condition, linked to its assessment.
- bridge_assessment_regulator.csv: which authorities are in play for which assessment.
- measures.dax: measures to paste in.

Build a one-page dashboard in Power BI Desktop
1. Get data > Text/CSV. Load all five CSVs. Set assessment_id, tier_id, regulator_id and condition_id to Text.
2. Model view. Create relationships:
   - dim_tier[tier_id] 1 -> * fact_assessment[tier_id]
   - fact_assessment[assessment_id] 1 -> * dim_condition[assessment_id]
   - fact_assessment[assessment_id] 1 -> * bridge_assessment_regulator[assessment_id]
   - dim_regulator[regulator_id] 1 -> * bridge_assessment_regulator[regulator_id]
   Set the bridge relationships to cross-filter both directions.
3. Sort dim_tier[tier_label] by sort_order (Column tools > Sort by column).
4. New measure on fact_assessment for each block in measures.dax.
5. Visuals: cards for Assessments, High-Risk Count, % Needing DPIA, Open Conditions;
   a bar chart of Assessments by tier_label; a stacked bar of Open Conditions by owner;
   a matrix of regulator_name by verdict; a table of use_case, verdict, next_review.
6. Add a slicer on fact_assessment[status] and one on dim_regulator[regulator_name].

Notes
- Dates are ISO (YYYY-MM-DD). Set the locale to English (Ireland) if Power BI misreads them.
- is_open is 1 until the assessment status is Approved.
- Legal content as-of date is in fact_assessment[legal_as_of]. Re-export after any rule update.
`
