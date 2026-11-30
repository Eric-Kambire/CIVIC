import type { DemoEvidence, DemoRole, TopicTracking } from '@/lib/demo-schema'

export type VerifiedLegalEvidence = Omit<DemoEvidence, 'retrieval'> & {
  search_text: string
}

const VERIFIED_ON = '2026-11-30'

export const verifiedLegalEvidenceRecords: VerifiedLegalEvidence[] = [
  {
    id: 'eu-buildings-2024-1275',
    kind: 'regulation',
    source: 'EUR-Lex · Official Journal of the European Union',
    source_key: 'eu_official',
    date: '2024-05-08',
    date_precision: 'day',
    excerpt: 'Directive (EU) 2024/1275 establishes a framework for building energy performance and renovation. Article 35 sets 29 May 2026 as the transposition deadline for specified provisions. National implementation must be checked separately.',
    excerpt_truncated: false,
    url: 'https://eur-lex.europa.eu/eli/dir/2024/1275/oj/eng',
    dataset_reference: 'Official legal summary / Directive (EU) 2024/1275 / Article 35',
    topic_ids: ['building-energy'],
    search_text: 'building buildings energy performance renovation efficiency investment policy directive epbd insulation 2024 1275',
  },

  {
    id: 'eu-ppwr-2025-40',
    kind: 'regulation',
    source: 'EUR-Lex · Official Journal of the European Union',
    source_key: 'eu_official',
    date: '2025-01-22',
    date_precision: 'day',
    excerpt: 'Regulation (EU) 2025/40 entered into force on 11 February 2025 and applies from 12 August 2026. It is directly applicable in all Member States.',
    excerpt_truncated: false,
    url: 'https://eur-lex.europa.eu/eli/reg/2025/40/oj',
    dataset_reference: `Verified legal record / Regulation (EU) 2025/40 / checked ${VERIFIED_ON}`,
    topic_ids: ['sustainable-packaging'],
    search_text: 'sustainable packaging plastic waste regulation ppwr packaging waste europe european union eu regulation 2025 40 application obligations deadline recycling reuse labelling',
  },
  {
    id: 'eu-ppwr-procedure-2022-0396',
    kind: 'procedure',
    source: 'European Parliament Legislative Observatory',
    source_key: 'eu_official',
    date: '2025-01-22',
    date_precision: 'day',
    excerpt: 'Procedure 2022/0396(COD) is completed. The proposal was published on 30 November 2022, the Council adopted the act on 16 December 2024, the final act was signed on 19 December 2024 and published on 22 January 2025.',
    excerpt_truncated: false,
    url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2022%2F0396%28COD%29',
    dataset_reference: `Verified legislative procedure / 2022/0396(COD) / checked ${VERIFIED_ON}`,
    topic_ids: ['sustainable-packaging'],
    search_text: 'sustainable packaging regulation ppwr proposal discussion amendments adoption legislative procedure 2022 0396 cod parliament council',
  },
  {
    id: 'uk-packaging-2024-1332',
    kind: 'regulation',
    source: 'UK Legislation',
    source_key: 'uk_legislation',
    date: '2024-12-11',
    date_precision: 'day',
    excerpt: 'The Producer Responsibility Obligations (Packaging and Packaging Waste) Regulations 2024 require in-scope producers to register, keep records and report packaging information. Relevant large producers supplying household packaging may also owe disposal and administration fees.',
    excerpt_truncated: false,
    url: 'https://www.legislation.gov.uk/uksi/2024/1332',
    dataset_reference: `Verified legal record / UKSI 2024/1332 / checked ${VERIFIED_ON}`,
    topic_ids: ['sustainable-packaging'],
    search_text: 'uk packaging producer responsibility epr packaging waste regulation 2024 1332 register records report fees compliance enterprise sustainable packaging',
  },
  {
    id: 'eu-ai-act-2024-1689',
    kind: 'regulation',
    source: 'EUR-Lex · AI Act consolidated text',
    source_key: 'eu_official',
    date: '2026-07-27',
    date_precision: 'day',
    excerpt: 'Regulation (EU) 2024/1689 is the EU Artificial Intelligence Act. Article 50 transparency obligations apply from 2 August 2026, including disclosure duties for certain interactive or generative AI systems and AI-generated or manipulated content.',
    excerpt_truncated: false,
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727',
    dataset_reference: `Verified legal record / Regulation (EU) 2024/1689 consolidated 27 July 2026 / checked ${VERIFIED_ON}`,
    topic_ids: ['ai-transparency'],
    search_text: 'ai artificial intelligence transparency enterprise compliance article 50 generative ai content disclosure labelling machine readable marks chatbot deepfake europe regulation 2024 1689',
  },
]

const rolePerspective: Record<'sustainable-packaging' | 'ai-transparency', Record<DemoRole, string>> = {
  'sustainable-packaging': {
    citizen: 'The legal record shows what has been adopted and when it applies. Product-specific duties still depend on the packaging, market and responsible economic operator.',
    government: 'The completed legislative procedure and applicable rules are institutional-action signals. They must not be used as a substitute for representative public concern or as proof that every concern has been addressed.',
    industry: 'Business interpretation: map packaging placed on each market to the applicable producer, reporting, design, labelling and fee duties. This is a compliance research prompt, not legal advice.',
  },
  'ai-transparency': {
    citizen: 'The verified rule establishes when certain AI interactions and generated content require disclosure. It does not guarantee that every AI output is accurate or independently audited.',
    government: 'Article 50 provides a documented legal baseline for transparency. Compliance activity is not a measure of public concern and should remain separate from Democratic Gap signals.',
    industry: 'Business interpretation: identify whether the organisation acts as provider or deployer, which systems fall within Article 50 and which disclosure or marking controls need evidence. This is not legal advice.',
  },
}

export function getTopicTracking(query: string, role: DemoRole): TopicTracking | null {
  const normalized = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const isAi = /\b(ai|artificial intelligence|generative|deepfake|transparency)\b/.test(normalized)
  const isPackaging = /packag|plastic|producer responsibility|ppwr|epr/.test(normalized)

  if (isPackaging) {
    return {
      normalized_topic: 'sustainable-packaging-regulation',
      title: 'Sustainable packaging regulation',
      status: 'Applicable rules · implementation in progress',
      selected_jurisdictions: ['European Union', 'United Kingdom'],
      legislative_identifiers: ['Regulation (EU) 2025/40', '2022/0396(COD)', 'UKSI 2024/1332'],
      last_verified: VERIFIED_ON,
      currently_discussed: [
        'Implementation of the EU Packaging and Packaging Waste Regulation after its 12 August 2026 application date.',
        'Producer registration, packaging-data reporting and fee obligations under the UK producer-responsibility framework.',
      ],
      officially_proposed_or_adopted: [
        'The EU procedure 2022/0396(COD) is completed and resulted in Regulation (EU) 2025/40.',
        'UKSI 2024/1332 was made on 11 December 2024; its principal producer-responsibility provisions came into force on 1 January 2025.',
      ],
      procedures: [
        {
          jurisdiction: 'European Union',
          procedure_type: 'Ordinary legislative procedure',
          current_stage: 'Application',
          note: 'Completed procedure. Application dates differ across individual provisions and implementing measures.',
          stages: [
            { id: 'proposal', label: 'Proposal', status: 'completed', date: '2022-11-30', document_id: 'COM(2022) 677', source_url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2022%2F0396%28COD%29' },
            { id: 'discussion', label: 'Discussion', status: 'completed', date: '2023-11-21', document_id: '2022/0396(COD)', source_url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2022%2F0396%28COD%29' },
            { id: 'amendments', label: 'Amendments', status: 'completed', date: '2024-03-19', document_id: 'PE760.975', source_url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2022%2F0396%28COD%29' },
            { id: 'adoption', label: 'Adoption', status: 'completed', date: '2024-12-16', document_id: '00073/2024/LEX', source_url: 'https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2022%2F0396%28COD%29' },
            { id: 'entry_into_force', label: 'Entry into force', status: 'completed', date: '2025-02-11', document_id: 'Regulation (EU) 2025/40', source_url: 'https://eur-lex.europa.eu/eli/reg/2025/40/oj' },
            { id: 'application', label: 'Application', status: 'current', date: '2026-08-12', document_id: 'Article 71', source_url: 'https://eur-lex.europa.eu/eli/reg/2025/40/oj' },
          ],
        },
        {
          jurisdiction: 'United Kingdom',
          procedure_type: 'Statutory instrument',
          current_stage: 'In force',
          note: 'A statutory instrument does not follow the same sequence as the EU ordinary legislative procedure.',
          stages: [
            { id: 'proposal', label: 'Draft instrument', status: 'completed', date: null, document_id: 'Draft UKSI 2024/1332', source_url: 'https://www.legislation.gov.uk/uksi/2024/1332' },
            { id: 'discussion', label: 'Parliamentary approval', status: 'completed', date: null, document_id: 'UKSI 2024/1332', source_url: 'https://www.legislation.gov.uk/uksi/2024/1332' },
            { id: 'amendments', label: 'Amendments', status: 'not_applicable', date: null, document_id: null, source_url: null },
            { id: 'adoption', label: 'Made', status: 'completed', date: '2024-12-11', document_id: 'UKSI 2024/1332', source_url: 'https://www.legislation.gov.uk/uksi/2024/1332' },
            { id: 'entry_into_force', label: 'Entry into force', status: 'completed', date: '2025-01-01', document_id: 'Regulation 1(2)', source_url: 'https://www.legislation.gov.uk/uksi/2024/1332' },
            { id: 'application', label: 'Application', status: 'current', date: '2025-01-01', document_id: 'UKSI 2024/1332', source_url: 'https://www.legislation.gov.uk/uksi/2024/1332' },
          ],
        },
      ],
      comparison: [
        {
          jurisdiction: 'European Union',
          status: 'Regulation applies',
          identifier: 'Regulation (EU) 2025/40',
          relevant_date: 'Applies from 12 August 2026',
          documented_obligations: ['EU-wide packaging sustainability and waste framework', 'Direct application with provision-specific transition dates'],
          source_url: 'https://eur-lex.europa.eu/eli/reg/2025/40/oj',
          last_verified: VERIFIED_ON,
        },
        {
          jurisdiction: 'United Kingdom',
          status: 'Regulations in force',
          identifier: 'UKSI 2024/1332',
          relevant_date: 'Principal provisions from 1 January 2025',
          documented_obligations: ['Producer registration, records and packaging-data reporting', 'Disposal and administration fees for liable large producers'],
          source_url: 'https://www.legislation.gov.uk/uksi/2024/1332',
          last_verified: VERIFIED_ON,
        },
      ],
      perspective: rolePerspective['sustainable-packaging'][role],
      interpretation_label: role === 'industry' ? 'AI-generated business interpretation · verify with counsel' : 'Role-specific explanation · facts unchanged',
    }
  }

  if (isAi) {
    return {
      normalized_topic: 'eu-ai-transparency',
      title: 'AI transparency and enterprise compliance',
      status: 'Transparency obligations applicable',
      selected_jurisdictions: ['European Union'],
      legislative_identifiers: ['Regulation (EU) 2024/1689', 'Article 50'],
      last_verified: VERIFIED_ON,
      currently_discussed: [
        'Operational implementation of Article 50 transparency duties for certain interactive and generative AI systems and generated or manipulated content.',
      ],
      officially_proposed_or_adopted: [
        'Regulation (EU) 2024/1689 is adopted and in force. Article 50 transparency obligations apply from 2 August 2026.',
      ],
      procedures: [{
        jurisdiction: 'European Union',
        procedure_type: 'EU regulation · consolidated legal text',
        current_stage: 'Application',
        note: 'This tracker shows the verified dates relevant to Article 50. Other AI Act provisions have different application dates.',
        stages: [
          { id: 'proposal', label: 'Proposal', status: 'completed', date: '2021-04-21', document_id: 'COM(2021) 206', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
          { id: 'discussion', label: 'Discussion', status: 'completed', date: null, document_id: '2021/0106(COD)', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
          { id: 'amendments', label: 'Amendments', status: 'completed', date: null, document_id: '2021/0106(COD)', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
          { id: 'adoption', label: 'Adoption', status: 'completed', date: '2024-06-13', document_id: 'Regulation (EU) 2024/1689', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
          { id: 'entry_into_force', label: 'Entry into force', status: 'completed', date: '2024-08-01', document_id: 'Regulation (EU) 2024/1689', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
          { id: 'application', label: 'Article 50 application', status: 'current', date: '2026-08-02', document_id: 'Article 50', source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727' },
        ],
      }],
      comparison: [{
        jurisdiction: 'European Union',
        status: 'Article 50 applies',
        identifier: 'Regulation (EU) 2024/1689',
        relevant_date: 'Transparency obligations from 2 August 2026',
        documented_obligations: ['Disclosure for certain human–AI interactions', 'Marking or disclosure duties for specified generated or manipulated content'],
        source_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02024R1689-20260727',
        last_verified: VERIFIED_ON,
      }],
      perspective: rolePerspective['ai-transparency'][role],
      interpretation_label: role === 'industry' ? 'AI-generated business interpretation · verify with counsel' : 'Role-specific explanation · facts unchanged',
    }
  }

  if (/\b(building|buildings|renovation|renovate|epbd|insulation)\b/.test(normalized)) {
    const source = 'https://eur-lex.europa.eu/eli/dir/2024/1275/oj/eng'
    return {
      normalized_topic: 'building-energy',
      title: 'Building energy performance and renovation',
      status: 'Directive adopted · national implementation varies',
      selected_jurisdictions: ['European Union'],
      legislative_identifiers: ['Directive (EU) 2024/1275', 'Article 35'],
      last_verified: VERIFIED_ON,
      currently_discussed: ['Implementation of the recast building energy performance framework.'],
      officially_proposed_or_adopted: ['Directive (EU) 2024/1275 was adopted on 24 April 2024. Article 35 specifies a 29 May 2026 transposition deadline for listed provisions.'],
      procedures: [{ jurisdiction: 'European Union', procedure_type: 'EU directive', current_stage: 'National implementation', note: 'Transposition deadline does not prove implementation in every Member State.', stages: [
        { id:'adoption', label:'Directive adopted', status:'completed', date:'2024-04-24', document_id:'Directive (EU) 2024/1275', source_url:source },
        { id:'application', label:'Transposition deadline', status:'current', date:'2026-05-29', document_id:'Article 35', source_url:source },
      ]}],
      comparison: [{ jurisdiction:'European Union', status:'National transposition required', identifier:'Directive (EU) 2024/1275', relevant_date:'29 May 2026 for specified provisions', documented_obligations:['Building energy performance and renovation framework'], source_url:source,last_verified:VERIFIED_ON }],
      perspective: role === 'industry' ? 'Assess affected buildings, renovation activities and national implementing measures before making compliance decisions.' : 'Check national renovation measures and household eligibility separately.',
      interpretation_label: 'Role-specific interpretation · verify local implementation',
    }
  }

  return null
}
