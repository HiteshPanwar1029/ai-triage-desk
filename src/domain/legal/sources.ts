/**
 * Citation registry. Every finding cites at least one entry here.
 * URLs must be on the official-domain allow-list (see tests/integrity).
 * Wording elsewhere paraphrases the law; these are the pointers.
 */
import type { Source } from './types'

const AIACT = 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj'
const AIACT_HTML = 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1689'
const OMNIBUS = 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj'
const GDPR = 'https://eur-lex.europa.eu/eli/reg/2016/679/oj'
const GDPR_HTML = 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679'

export const LEGAL_AS_OF = '2026-09-18'
const AS_OF = LEGAL_AS_OF

const aiact = (id: string, article: string, label: string, anchor?: string, note?: string): Source => ({
  id,
  label,
  instrument: 'Regulation (EU) 2024/1689 (AI Act), as amended by Regulation (EU) 2026/1744',
  article,
  url: anchor ? `${AIACT_HTML}#${anchor}` : AIACT,
  as_of: AS_OF,
  status: 'confirmed',
  note,
})

const gdpr = (id: string, article: string, label: string, anchor?: string): Source => ({
  id,
  label,
  instrument: 'Regulation (EU) 2016/679 (GDPR)',
  article,
  url: anchor ? `${GDPR_HTML}#${anchor}` : GDPR,
  as_of: AS_OF,
  status: 'confirmed',
})

export const SOURCES: Source[] = [
  // ---- EU AI Act ----
  aiact('aiact', 'whole text', 'EU AI Act (entry point)'),
  aiact('aiact-art3', 'Art 3', 'AI Act Art 3 (definitions: provider, deployer, profiling)', 'art_3'),
  aiact(
    'aiact-art4',
    'Art 4',
    'AI Act Art 4 (AI literacy, as amended 2026)',
    'art_4',
    'Amended by the Digital Omnibus on AI: providers and deployers must take measures to support AI literacy of staff. The earlier duty to ensure a sufficient level was softened.',
  ),
  aiact('aiact-art5', 'Art 5', 'AI Act Art 5 (prohibited practices)', 'art_5'),
  aiact('aiact-art6', 'Art 6', 'AI Act Art 6 (classification of high-risk systems)', 'art_6'),
  aiact('aiact-art6-3', 'Art 6(3)', 'AI Act Art 6(3) (derogation from high-risk classification)', 'art_6'),
  aiact('aiact-art6-4', 'Art 6(4)', 'AI Act Art 6(4) (document the derogation assessment)', 'art_6'),
  aiact('aiact-art9', 'Art 9', 'AI Act Art 9 (risk management system)', 'art_9'),
  aiact('aiact-art10', 'Art 10', 'AI Act Art 10 (data and data governance)', 'art_10'),
  aiact('aiact-art11', 'Art 11', 'AI Act Art 11 (technical documentation)', 'art_11'),
  aiact('aiact-art12', 'Art 12', 'AI Act Art 12 (record-keeping)', 'art_12'),
  aiact('aiact-art13', 'Art 13', 'AI Act Art 13 (transparency and instructions for deployers)', 'art_13'),
  aiact('aiact-art14', 'Art 14', 'AI Act Art 14 (human oversight)', 'art_14'),
  aiact('aiact-art15', 'Art 15', 'AI Act Art 15 (accuracy, robustness, cybersecurity)', 'art_15'),
  aiact('aiact-art17', 'Art 17', 'AI Act Art 17 (quality management system)', 'art_17'),
  aiact('aiact-art25', 'Art 25', 'AI Act Art 25 (when a deployer becomes a provider)', 'art_25'),
  aiact('aiact-art26', 'Art 26', 'AI Act Art 26 (obligations of deployers of high-risk systems)', 'art_26'),
  aiact('aiact-art27', 'Art 27', 'AI Act Art 27 (fundamental rights impact assessment)', 'art_27'),
  aiact('aiact-art43', 'Art 43', 'AI Act Art 43 (conformity assessment)', 'art_43'),
  aiact(
    'aiact-art49',
    'Art 49',
    'AI Act Art 49 (registration in the EU database)',
    'art_49',
    'The Omnibus kept the Art 49(2) registration of systems assessed as not high-risk under Art 6(3), with a simplified Annex VIII.',
  ),
  aiact('aiact-art50', 'Art 50', 'AI Act Art 50 (transparency obligations)', 'art_50'),
  aiact('aiact-art53', 'Art 53', 'AI Act Art 53 (obligations of GPAI model providers)', 'art_53'),
  aiact('aiact-art55', 'Art 55', 'AI Act Art 55 (GPAI models with systemic risk)', 'art_55'),
  aiact('aiact-art86', 'Art 86', 'AI Act Art 86 (right to explanation of individual decision-making)', 'art_86'),
  aiact('aiact-art113', 'Art 113', 'AI Act Art 113 (entry into force and application), as amended', 'art_113'),
  aiact('aiact-annex3', 'Annex III', 'AI Act Annex III (high-risk use cases)', 'anx_III'),
  {
    id: 'omnibus',
    label: 'Digital Omnibus on AI, Regulation (EU) 2026/1744',
    instrument: 'Regulation (EU) 2026/1744 of 8 July 2026',
    url: OMNIBUS,
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Published OJ L 24 July 2026; in force 27 July 2026. Defers Annex III high-risk obligations to 2 December 2027 and Annex I to 2 August 2028.',
  },
  {
    id: 'ec-omnibus-news',
    label: 'European Commission: AI Omnibus enters into force',
    instrument: 'Commission news item',
    url: 'https://digital-strategy.ec.europa.eu/en/news/ai-omnibus-enters-force',
    as_of: AS_OF,
    status: 'confirmed',
  },

  // ---- GDPR ----
  gdpr('gdpr', 'whole text', 'GDPR (entry point)'),
  gdpr('gdpr-art4', 'Art 4(4)', 'GDPR Art 4(4) (definition of profiling)', 'art_4'),
  gdpr('gdpr-art5', 'Art 5', 'GDPR Art 5 (principles, incl. storage limitation)', 'art_5'),
  gdpr('gdpr-art6', 'Art 6', 'GDPR Art 6 (lawfulness of processing)', 'art_6'),
  gdpr('gdpr-art8', 'Art 8', 'GDPR Art 8 (children and information society services)', 'art_8'),
  gdpr('gdpr-art9', 'Art 9', 'GDPR Art 9 (special categories of personal data)', 'art_9'),
  gdpr('gdpr-art13', 'Arts 13-14', 'GDPR Arts 13 and 14 (information to be provided)', 'art_13'),
  gdpr('gdpr-art22', 'Art 22', 'GDPR Art 22 (automated individual decision-making, including profiling)', 'art_22'),
  gdpr('gdpr-art35', 'Art 35', 'GDPR Art 35 (data protection impact assessment)', 'art_35'),
  gdpr('gdpr-art35-3', 'Art 35(3)', 'GDPR Art 35(3) (cases where a DPIA is mandatory)', 'art_35'),
  gdpr('gdpr-art35-4', 'Art 35(4)', 'GDPR Art 35(4) (supervisory authority lists)', 'art_35'),
  gdpr('gdpr-recital71', 'Recital 71', 'GDPR Recital 71 (profiling and automated decisions)', 'rct_71'),
  {
    id: 'wp248',
    label: 'WP29 Guidelines WP248 rev.01 on DPIA (EDPB-endorsed)',
    instrument: 'Article 29 Working Party, endorsed by the EDPB on 25 May 2018',
    url: 'https://ec.europa.eu/newsroom/article29/items/611236',
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Nine criteria; processing meeting two or more will in most cases require a DPIA.',
  },
  {
    id: 'wp251',
    label: 'WP29 Guidelines WP251 rev.01 on automated decision-making and profiling',
    instrument: 'Article 29 Working Party, endorsed by the EDPB',
    url: 'https://ec.europa.eu/newsroom/article29/items/612053',
    as_of: AS_OF,
    status: 'confirmed',
  },
  {
    id: 'dpc-dpia-list',
    label: 'DPC list of processing operations requiring a DPIA (Art 35(4))',
    instrument: 'Data Protection Commission, 15 November 2018 (rev)',
    url: 'https://www.dataprotection.ie/sites/default/files/uploads/2018-11/Data-Protection-Impact-Assessment.pdf',
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Ten items; read verbatim at build time.',
  },
  {
    id: 'dpc-dpia-guidance',
    label: 'DPC guidance on data protection impact assessments',
    instrument: 'Data Protection Commission',
    url: 'https://www.dataprotection.ie/en/organisations/know-your-obligations/data-protection-impact-assessments',
    as_of: AS_OF,
    status: 'confirmed',
  },

  // ---- Ireland ----
  {
    id: 'ie-act-2026',
    label: 'Regulation of Artificial Intelligence Act 2026 (Ireland)',
    instrument: 'Act of the Oireachtas, Bill No. 69 of 2026, signed 21 July 2026',
    url: 'https://www.oireachtas.ie/en/bills/bill/2026/69/',
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Signing date taken from the DETE press release of 30 July 2026. The Oireachtas page could not be fetched at build time; the consolidated Act text on irishstatutebook.ie was not checked.',
  },
  {
    id: 'ie-dete-aioffice',
    label: 'DETE: AI Office of Ireland established, CEO appointed (30 July 2026)',
    instrument: 'Department of Enterprise, Tourism and Employment press release',
    url: 'https://enterprise.gov.ie/en/news-and-events/department-news/2026/july/20260730.html',
    as_of: AS_OF,
    status: 'confirmed',
  },
  {
    id: 'ie-dete-aiact',
    label: 'DETE: EU AI Act national implementation (competent authorities)',
    instrument: 'Department of Enterprise, Tourism and Employment',
    url: 'https://enterprise.gov.ie/en/what-we-do/innovation-research-development/artificial-intelligence/eu-ai-act/',
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Lists the 15 designated competent authorities.',
  },
  {
    id: 'ie-aioffice',
    label: 'AI Office of Ireland (Oifig IS na hÉireann)',
    instrument: 'Official website',
    url: 'https://aioffice.gov.ie/',
    as_of: AS_OF,
    status: 'confirmed',
  },
  {
    id: 'ie-aioffice-ncas',
    label: 'AI Office of Ireland: national competent authorities',
    instrument: 'Official website',
    url: 'https://aioffice.gov.ie/national-competent-authorities/',
    as_of: AS_OF,
    status: 'confirmed',
    note: 'Read 2026-09-18. States each authority remit; the WRC supervises AI in the labour market, the CCPC covers certain Annex I products, the DPC and Central Bank are market surveillance authorities for certain prohibited practices and high-risk uses.',
  },
  {
    id: 'ie-si-366-2025',
    label: 'S.I. No. 366 of 2025 (designation of competent authorities)',
    instrument: 'Statutory Instrument',
    url: 'https://www.irishstatutebook.ie/eli/2025/si/366/',
    as_of: AS_OF,
    status: 'verify',
    note: 'Number cited by two law-firm summaries; the Irish Statute Book page returned 403 at build time, so the schedule was not read directly.',
  },
  {
    id: 'ie-cbi',
    label: 'Central Bank of Ireland',
    instrument: 'Official website',
    url: 'https://www.centralbank.ie/',
    as_of: AS_OF,
    status: 'confirmed',
  },
  {
    id: 'ie-dpc',
    label: 'Data Protection Commission',
    instrument: 'Official website',
    url: 'https://www.dataprotection.ie/',
    as_of: AS_OF,
    status: 'confirmed',
  },
  {
    id: 'ie-cnam',
    label: 'Coimisiún na Meán',
    instrument: 'Official website',
    url: 'https://www.cnam.ie/',
    as_of: AS_OF,
    status: 'confirmed',
  },
]

export const SOURCE_BY_ID: Record<string, Source> = Object.fromEntries(SOURCES.map((s) => [s.id, s]))

export function getSource(id: string): Source {
  const s = SOURCE_BY_ID[id]
  if (!s) throw new Error(`Unknown source id: ${id}`)
  return s
}

/** Official domains a citation URL may point to (subdomains included). */
export const OFFICIAL_DOMAINS = [
  'eur-lex.europa.eu',
  'ec.europa.eu',
  'edpb.europa.eu',
  'dataprotection.ie',
  'gov.ie',
  'oireachtas.ie',
  'irishstatutebook.ie',
  'centralbank.ie',
  'cnam.ie',
]
