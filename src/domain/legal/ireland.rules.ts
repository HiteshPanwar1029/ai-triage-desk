/**
 * Irish supervisory map. The list of 15 competent authorities comes from the
 * DETE EU AI Act page; the remits come from the AI Office of Ireland's national
 * competent authorities page (both read 2026-09-18). Which authority is "in play"
 * for a given use case is this tool's mapping, not a legal determination.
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

const DETE = 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/'
const NCAS = 'https://aioffice.gov.ie/national-competent-authorities/'

/** All designated authorities, for the About page. Order as on the DETE page. */
export const AUTHORITIES: Authority[] = [
  { id: 'aioffice', name: 'AI Office of Ireland', irish: 'Oifig IS na hÉireann', sector: 'Central coordinating authority and single point of contact with the Commission. Not a market surveillance authority.', sourceId: 'ie-dete-aioffice', status: 'confirmed', url: 'https://aioffice.gov.ie/' },
  { id: 'cbi', name: 'Central Bank of Ireland', sector: 'Regulated financial services. Market surveillance authority for certain prohibited practices and for high-risk systems in its sector.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: 'https://www.centralbank.ie/' },
  { id: 'cnam', name: 'Coimisiún na Meán', sector: 'Audiovisual media and online platforms.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: 'https://www.cnam.ie/' },
  { id: 'comreg', name: 'Commission for Communications Regulation (ComReg)', sector: 'Market surveillance and notifying authority for the Radio Equipment Directive (Annex I).', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
  { id: 'crr', name: 'Commission for Railway Regulation', sector: 'Rail transport safety.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'cru', name: 'Commission for Regulation of Utilities', sector: 'Energy and water. Specific AI Act remit not stated on the AI Office page.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'ccpc', name: 'Competition and Consumer Protection Commission', sector: 'Market surveillance authority for certain high-risk AI systems in Annex I products. Not a general regulator of AI services.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
  { id: 'dpc', name: 'Data Protection Commission', sector: 'Personal data and fundamental rights. Market surveillance authority for certain prohibited practices and certain high-risk uses.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: 'https://www.dataprotection.ie/' },
  { id: 'hsa', name: 'Health and Safety Authority', sector: 'Market surveillance for AI safety components under six Annex I Section A instruments (machinery, lifts and the like).', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
  { id: 'hpra', name: 'Health Products Regulatory Authority', sector: 'Medical devices and in-vitro diagnostics.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
  { id: 'hse', name: 'Health Service Executive', sector: 'Public health and social care.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'mso', name: 'Marine Survey Office (Department of Transport)', sector: 'Maritime transport.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'dete', name: 'Minister for Enterprise, Tourism and Employment', sector: 'Residual and product areas.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'dot', name: 'Minister for Transport', sector: 'Transport.', sourceId: 'ie-dete-aiact', status: 'confirmed', url: DETE },
  { id: 'nta', name: 'National Transport Authority', sector: 'Road transport and intelligent transport systems.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
  { id: 'wrc', name: 'Workplace Relations Commission', sector: 'Supervises the deployment and use of AI systems in the Irish labour market.', sourceId: 'ie-aioffice-ncas', status: 'confirmed', url: NCAS },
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
    description: 'Market surveillance authority for AI used by regulated financial services firms, including certain prohibited practices and high-risk systems.',
    citations: ['ie-aioffice-ncas', 'ie-cbi'],
    evaluate(intake) {
      if (intake.org !== 'regulated_fs') return []
      return [
        {
          ruleId: 'IE-CBI',
          domain: 'ireland',
          kind: 'authority',
          title: 'Central Bank of Ireland (market surveillance)',
          summary: 'For a regulated financial services firm, the Central Bank is the market surveillance authority for certain prohibited practices and for high-risk AI systems, and can use its existing administrative sanctions procedure.',
          citations: ['ie-aioffice-ncas', 'ie-cbi', 'ie-act-2026'],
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
    description: 'Supervises the GDPR side and is market surveillance authority for certain prohibited practices and certain high-risk uses.',
    citations: ['ie-aioffice-ncas', 'ie-dpc'],
    evaluate(intake, ctx) {
      if (!ctx.personalData) return []
      return [
        {
          ruleId: 'IE-DPC',
          domain: 'ireland',
          kind: 'authority',
          title: 'Data Protection Commission',
          summary: 'Personal data is in play, so the DPC supervises the GDPR side. Under the AI Act it is also the market surveillance authority for certain prohibited practices and certain high-risk uses connected to personal data.',
          citations: ['ie-aioffice-ncas', 'ie-dpc'],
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
    description: 'Designated to supervise the deployment and use of AI systems in the Irish labour market.',
    citations: ['ie-aioffice-ncas'],
    evaluate(intake) {
      const workplace = intake.area === 'employment' || intake.area === 'recruitment' || has(intake, 'monitors_employees') || intake.affected === 'employees'
      if (!workplace) return []
      return [
        {
          ruleId: 'IE-WRC',
          domain: 'ireland',
          kind: 'authority',
          title: 'Workplace Relations Commission',
          summary: 'The WRC supervises the deployment and use of AI systems in the Irish labour market. Recruitment, employment decisions and worker monitoring land here alongside the DPC.',
          citations: ['ie-aioffice-ncas', 'ie-dete-aiact'],
          triggers: intake.area === 'employment' || intake.area === 'recruitment' ? trig(intake, 'area') : has(intake, 'monitors_employees') ? [trigItem('functions', 'monitors_employees')] : trig(intake, 'affected'),
          status: 'confirmed',
          severity: 'info',
        },
      ]
    },
  },
  {
    id: 'IE-UNREGULATED-SECTOR',
    domain: 'ireland',
    title: 'No sectoral regulator for a software service',
    description: 'Outside the regulated sectors, no designated authority clearly covers a software-only AI service. The CCPC remit under the AI Act is limited to certain Annex I products.',
    citations: ['ie-aioffice-ncas'],
    evaluate(intake) {
      if (intake.org !== 'private') return []
      return [
        {
          ruleId: 'IE-UNREGULATED-SECTOR',
          domain: 'ireland',
          kind: 'authority',
          title: 'No sectoral regulator identified (verify)',
          summary: 'For a private company outside financial services, employment, media, health, transport, energy and telecoms, no designated authority clearly covers a software-only AI service. The CCPC is designated only for certain Annex I products. The DPC covers the personal-data side and the AI Office of Ireland is the contact point.',
          citations: ['ie-aioffice-ncas', 'ie-si-366-2025'],
          triggers: trig(intake, 'org'),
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
          summary: 'Critical infrastructure splits by sector: CRU for energy and water, the transport bodies for rail, road and sea. The AI Office page does not state a specific AI Act remit for the CRU, so confirm which one owns this system.',
          citations: ['ie-dete-aiact', 'ie-aioffice-ncas'],
          triggers: trig(intake, 'area'),
          status: 'verify',
          severity: 'info',
        },
      ]
    },
  },
]
