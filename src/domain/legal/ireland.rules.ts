/**
 * Irish supervisory map. The list of 15 competent authorities comes from the
 * DETE EU AI Act page (read 2026-09-18). Which authority is "in play" for a
 * given use case is this tool's mapping, not a legal determination.
 */
import type { Rule, Status } from './types'
import { trig, trigItem, has } from './util'

export interface Authority {
  id: string
  name: string
  irish?: string
  sector: string
  sourceId: string
  status: Status
  url: string
}

/** All designated authorities, for the About page. Order as on the DETE page. */
export const AUTHORITIES: Authority[] = [
  { id: 'aioffice', name: 'AI Office of Ireland', irish: 'Oifig IS na hÉireann', sector: 'Central coordinating authority and single point of contact with the Commission. Not a market surveillance authority.', sourceId: 'ie-dete-aioffice', status: 'confirmed', url: 'https://aioffice.gov.ie/' },
  { id: 'cbi', name: 'Central Bank of Ireland', sector: 'Regulated financial services', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://www.centralbank.ie/' },
  { id: 'cnam', name: 'Coimisiún na Meán', sector: 'Audiovisual media, online platforms', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://www.cnam.ie/' },
  { id: 'comreg', name: 'Commission for Communications Regulation (ComReg)', sector: 'Electronic communications', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'crr', name: 'Commission for Railway Regulation', sector: 'Railways', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'cru', name: 'Commission for Regulation of Utilities', sector: 'Energy and water', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'ccpc', name: 'Competition and Consumer Protection Commission', sector: 'Consumer protection and competition', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'dpc', name: 'Data Protection Commission', sector: 'Personal data and fundamental rights', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://www.dataprotection.ie/' },
  { id: 'hsa', name: 'Health and Safety Authority', sector: 'Workplace and product safety', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'hpra', name: 'Health Products Regulatory Authority', sector: 'Medical devices and medicines', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'hse', name: 'Health Service Executive', sector: 'Health services', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'mso', name: 'Marine Survey Office (Department of Transport)', sector: 'Maritime', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'dete', name: 'Minister for Enterprise, Tourism and Employment', sector: 'Residual and product areas', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'dot', name: 'Minister for Transport', sector: 'Transport', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'nta', name: 'National Transport Authority', sector: 'Public transport', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
  { id: 'wrc', name: 'Workplace Relations Commission', sector: 'Employment', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/' },
]

export const AUTHORITY_BY_ID: Record<string, Authority> = Object.fromEntries(AUTHORITIES.map((a) => [a.id, a]))

export const IRELAND_RULES: Rule[] = [
  {
    id: 'IE-AIOFFICE',
    domain: 'ireland',
    title: 'AI Office of Ireland',
    description: 'Always in play as the central coordinator and single point of contact. Sectoral regulators do the frontline supervision.',
    citations: ['ie-act-2026', 'ie-dete-aioffice', 'ie-aioffice'],
    evaluate(intake) {
      return [
        {
          ruleId: 'IE-AIOFFICE',
          domain: 'ireland',
          kind: 'authority',
          title: 'AI Office of Ireland (coordination)',
          summary: 'Established under the Regulation of Artificial Intelligence Act 2026 and operational since 2 August 2026. It coordinates the 15 competent authorities, runs the national register and sandbox, and is the single point of contact with the Commission. It does not itself do market surveillance.',
          citations: ['ie-act-2026', 'ie-dete-aioffice', 'ie-aioffice'],
          triggers: trig(intake, 'org'),
          status: 'confirmed',
          severity: 'info',
          dateId: 'ie-aioffice-operational',
        },
      ]
    },
  },
  {
    id: 'IE-CBI',
    domain: 'ireland',
    title: 'Central Bank of Ireland',
    description: 'Competent authority for AI used by regulated financial services firms.',
    citations: ['ie-dete-aiact', 'ie-cbi'],
    evaluate(intake) {
      if (intake.org !== 'regulated_fs') return []
      return [
        {
          ruleId: 'IE-CBI',
          domain: 'ireland',
          kind: 'authority',
          title: 'Central Bank of Ireland (market surveillance)',
          summary: 'For a regulated financial services firm, the Central Bank is the designated competent authority under the AI Act and can use its existing administrative sanctions procedure.',
          citations: ['ie-dete-aiact', 'ie-cbi', 'ie-act-2026'],
          triggers: trig(intake, 'org'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-DPC',
    domain: 'ireland',
    title: 'Data Protection Commission',
    description: 'Supervises the GDPR side and fundamental rights connected to personal data.',
    citations: ['ie-dete-aiact', 'ie-dpc'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      return [
        {
          ruleId: 'IE-DPC',
          domain: 'ireland',
          kind: 'authority',
          title: 'Data Protection Commission',
          summary: 'Personal data is in play, so the DPC supervises the GDPR side and is the fundamental-rights authority for personal data under the AI Act.',
          citations: ['ie-dete-aiact', 'ie-dpc'],
          triggers: trig(intake, 'personalData'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-CNAM',
    domain: 'ireland',
    title: 'Coimisiún na Meán',
    description: 'Competent for audiovisual media and online platforms. Whether it touches Art 50 duties inside a financial services product is not confirmed.',
    citations: ['ie-dete-aiact', 'ie-cnam'],
    evaluate(intake, ctx) {
      if (!ctx.art50 || intake.affected !== 'customers') return []
      return [
        {
          ruleId: 'IE-CNAM',
          domain: 'ireland',
          kind: 'authority',
          title: 'Coimisiún na Meán (possible, verify)',
          summary: 'Art 50 transparency duties are triggered for a public-facing system. Coimisiún na Meán is the media and platforms regulator; its role for Art 50 outside media services is unconfirmed, so treat as possible.',
          citations: ['ie-dete-aiact', 'ie-cnam'],
          triggers: trig(intake, 'affected'),
          status: 'verify',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-WRC',
    domain: 'ireland',
    title: 'Workplace Relations Commission',
    description: 'Designated competent authority. Employment-related AI is its likely remit.',
    citations: ['ie-dete-aiact'],
    evaluate(intake) {
      const workplace = intake.area === 'employment' || intake.area === 'recruitment' || has(intake, 'monitors_employees') || intake.affected === 'employees'
      if (!workplace) return []
      return [
        {
          ruleId: 'IE-WRC',
          domain: 'ireland',
          kind: 'authority',
          title: 'Workplace Relations Commission (likely, verify)',
          summary: 'The WRC is on the designated list and employment is its field. The exact sectoral scope in the designation instrument was not read at build time.',
          citations: ['ie-dete-aiact', 'ie-si-366-2025'],
          triggers: intake.area === 'employment' || intake.area === 'recruitment' ? trig(intake, 'area') : has(intake, 'monitors_employees') ? [trigItem('functions', 'monitors_employees')] : trig(intake, 'affected'),
          status: 'verify',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-CCPC',
    domain: 'ireland',
    title: 'Competition and Consumer Protection Commission',
    description: 'Consumer-facing AI outside financial regulation likely falls to the CCPC.',
    citations: ['ie-dete-aiact'],
    evaluate(intake) {
      if (intake.affected !== 'customers' || intake.org === 'regulated_fs' || intake.org === 'public_body') return []
      return [
        {
          ruleId: 'IE-CCPC',
          domain: 'ireland',
          kind: 'authority',
          title: 'CCPC (likely, verify)',
          summary: 'Consumer-facing use by a non-financial company points to the CCPC as market surveillance authority. Confirm against the designation instrument.',
          citations: ['ie-dete-aiact', 'ie-si-366-2025'],
          triggers: trig(intake, 'affected', 'org'),
          status: 'verify',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-CRU',
    domain: 'ireland',
    title: 'Commission for Regulation of Utilities',
    description: 'Critical infrastructure in energy and water.',
    citations: ['ie-dete-aiact'],
    evaluate(intake) {
      if (intake.area !== 'critical_infra') return []
      return [
        {
          ruleId: 'IE-CRU',
          domain: 'ireland',
          kind: 'authority',
          title: 'CRU or transport regulators (verify)',
          summary: 'Critical infrastructure splits by sector: CRU for energy and water, the transport bodies for rail, road and sea. Confirm which one owns this system.',
          citations: ['ie-dete-aiact', 'ie-si-366-2025'],
          triggers: trig(intake, 'area'),
          status: 'verify',
          severity: 'info',
        },
      ]
    },
  },
]
