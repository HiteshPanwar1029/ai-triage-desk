import type { RegisterRecord } from './powerbi'

/** inventory.json: enough to rebuild every assessment (intake) plus the summary columns. */
export function inventoryJson(records: RegisterRecord[], exportedAt: string): string {
  return JSON.stringify(
    {
      format: 'ai-triage-desk/inventory',
      version: 1,
      exportedAt,
      assessments: records.map((r) => ({
        id: r.meta.id,
        createdAt: r.meta.createdAt,
        updatedAt: r.meta.updatedAt,
        owner: r.meta.owner,
        reviewer: r.meta.reviewer,
        status: r.meta.status,
        nextReviewDate: r.meta.nextReviewDate,
        engineVersion: r.assessment.engineVersion,
        legalAsOf: r.assessment.legalAsOf,
        verdict: r.assessment.verdict,
        tier: r.assessment.aiact.tier,
        dpia: r.assessment.gdpr.dpia,
        inherentRisk: r.assessment.inherentRisk,
        intake: r.assessment.intake,
        findings: r.assessment.findings.map((f) => ({ ruleId: f.ruleId, title: f.title, status: f.status, citations: f.citations })),
        conditions: r.assessment.conditions,
      })),
    },
    null,
    2,
  )
}
