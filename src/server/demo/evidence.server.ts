import { civicDemoTopics } from '@/data/civicDemoTopics'
import type { DemoEvidence, DemoTopic, ExploreRequest } from '@/lib/demo-schema'
import { verifiedLegalEvidenceRecords } from '@/data/legislativeTracking'

type EvidenceRecord = Omit<DemoEvidence, 'retrieval'> & {
  search_text: string
}

export const demoTopics: DemoTopic[] = [
  {
    id: 'sustainable-packaging',
    label: 'Sustainable packaging regulation',
    description: 'Verified EU and UK legal records with a completed procedure and applicable obligations.',
    examples: ['Track sustainable packaging regulation across the EU and UK.'],
    evidence_status: 'available',
  },
  {
    id: 'ai-transparency',
    label: 'AI transparency and enterprise compliance',
    description: 'Verified EU AI Act consolidated text and Article 50 application date.',
    examples: ['What AI transparency obligations now apply to enterprises in the EU?'],
    evidence_status: 'available',
  },
  {
    id: 'energy-affordability',
    label: 'Energy affordability',
    description: 'Primary Civic Twin scenario; an approved topic-level evidence export is still required.',
    examples: ['My electricity bill is becoming too expensive. What is being done about it?'],
    evidence_status: 'unavailable',
  },
  {
    id: 'housing-access',
    label: 'Housing access',
    description: 'A limited approved parliamentary excerpt is available for retrieval demonstration.',
    examples: ['How is social housing access discussed in parliament?'],
    evidence_status: 'partial',
  },
  {
    id: 'public-spending',
    label: 'Public spending',
    description: 'A small number of approved excerpts mention public expenditure and government funding.',
    examples: ['What concerns are raised about public spending?'],
    evidence_status: 'partial',
  },
]

// Approved excerpts from Group29_EDA_Report.zip / speech_examples.csv.
// They are a diagnostic sample, not a representative corpus or topic annotation set.
const evidenceRecords: EvidenceRecord[] = [
  {
    id: 'speech-160088',
    kind: 'speech',
    source: 'French National Assembly',
    source_key: 'assemblee',
    date: '2021',
    date_precision: 'year',
    excerpt: "Il s'agit de l'amendement que j'ai défendu par erreur tout à l'heure, qui vise à modifier les modalités de calcul dans les trois villes relevant de la loi PLM, c'est-à-dire Paris, Lyon et Marseille, afin que les dispositions de la loi SRU s'appliquent à l'échelle de chaque arrondissement, et non à l'échelle de la commune tout entière. La mixité sociale doit être encouragée dans chaque arrondissement.",
    excerpt_truncated: true,
    url: null,
    dataset_reference: 'Group29_EDA_Report.zip / speech_examples.csv / id 160088',
    topic_ids: ['housing-access'],
    search_text: 'logement housing social habitat mixité sociale loi sru paris lyon marseille arrondissement',
  },
  {
    id: 'speech-609654',
    kind: 'speech',
    source: 'UK House of Commons',
    source_key: 'uk_commons',
    date: '2014',
    date_precision: 'year',
    excerpt: "The Secretary of State said that the cost of the public inquiry was £31 million, but that of course is not the total cost. Can he give us a figure for the total cost, including the costs before the public inquiry? Does this come out of the MOD's budget or the Ministry of Justice's budget?",
    excerpt_truncated: false,
    url: null,
    dataset_reference: 'Group29_EDA_Report.zip / speech_examples.csv / id 609654',
    topic_ids: ['public-spending'],
    search_text: 'public spending cost inquiry million budget ministry justice mod expenditure',
  },
  {
    id: 'speech-622892',
    kind: 'speech',
    source: 'UK House of Commons',
    source_key: 'uk_commons',
    date: '2016',
    date_precision: 'year',
    excerpt: 'I thank the Government for their movement on this issue already. In my short time as an MP, there has been a major change in VAT on sanitary products. VAT is still levied on incontinence products unless someone fits a very narrow definition under the law.',
    excerpt_truncated: true,
    url: null,
    dataset_reference: 'Group29_EDA_Report.zip / speech_examples.csv / id 622892',
    topic_ids: ['public-spending'],
    search_text: 'vat sanitary products tax public spending government law incontinence',
  },
  {
    id: 'speech-846700',
    kind: 'speech',
    source: 'US Congress',
    source_key: 'us_congress',
    date: '2019',
    date_precision: 'year',
    excerpt: 'To allow Federal agencies to begin the vital work that we are funding in this bill, we must reopen the Federal Government. This continuing resolution ensures the Federal Government is working for the American people and provides certainty for Federal employees.',
    excerpt_truncated: true,
    url: null,
    dataset_reference: 'Group29_EDA_Report.zip / speech_examples.csv / id 846700',
    topic_ids: ['public-spending'],
    search_text: 'federal government funding bill employees continuing resolution reopen public spending',
  },
]

// Explicit synthetic fixture for exercising retrieval, claim/framing separation,
// Bedrock synthesis and citation validation without presenting invented analysis as fact.
const syntheticTestRecords: EvidenceRecord[] = [
  {
    id: 'test-energy-001',
    kind: 'speech',
    source: 'Simulated civic record',
    source_key: 'assemblee',
    date: '2022-10-04',
    date_precision: 'day',
    excerpt: 'Households are being crushed by energy bills that rose 112% in two years, and the government must act before winter.',
    excerpt_truncated: false,
    url: null,
    dataset_reference: 'Demo data / energy-affordability-v1 / record 001',
    topic_ids: ['energy-affordability'],
    search_text: 'energy electricity bill bills affordability households government winter prices cost',
  },
  {
    id: 'test-energy-002',
    kind: 'speech',
    source: 'Simulated civic record',
    source_key: 'uk_commons',
    date: '2022-10-11',
    date_precision: 'day',
    excerpt: 'A temporary household support mechanism should be assessed against its cost, eligibility rules and effect on the next winter billing cycle.',
    excerpt_truncated: false,
    url: null,
    dataset_reference: 'Demo data / energy-affordability-v1 / record 002',
    topic_ids: ['energy-affordability'],
    search_text: 'energy household support affordability cost eligibility winter bills policy mechanism',
  },
]

const fixtureInstitutions = ['assemblee','senat','uk_commons','us_congress'] as const
for (const topic of civicDemoTopics) {
  for (const [index, point] of topic.series.entries()) {
    for (const [institutionIndex, institution] of fixtureInstitutions.entries()) {
      const quarter = index % 4
      const year = 2024 + Math.floor(index / 4)
      syntheticTestRecords.push({
        id: 'fixture-'+topic.id+'-'+index+'-'+institutionIndex,
        kind: 'speech',
        source: 'Simulated record / '+institution,
        source_key: institution,
        date: year+'-'+String(quarter*3+1).padStart(2,'0')+'-15',
        date_precision: 'day',
        excerpt: topic.statements[(index+institutionIndex)%topic.statements.length],
        excerpt_truncated: false,
        url: null,
        dataset_reference: 'Demo data / '+topic.id+' / '+point.period,
        topic_ids: [topic.id],
        search_text: topic.terms.join(' '),
      })
    }
  }
}

const topicTerms: Record<string, string[]> = {
  'sustainable-packaging': ['packaging','plastic waste','producer responsibility','ppwr','epr','emballage'],
  'ai-transparency': ['ai transparency','artificial intelligence','generative ai','deepfake','article 50','enterprise compliance','ai act','watermarking'],
  'building-energy': ['building','buildings','renovation','renovate','epbd','insulation'],
  ...Object.fromEntries(civicDemoTopics.map(topic => [topic.id, topic.terms])),
  'energy-affordability': ['energy','electricity','electric','affordability','énergie','electricite','électricité','facture','bill'],
  'housing-access': ['housing','house','rent','social housing','logement','habitat','loyer','sru','mixité'],
  'public-spending': ['public spending','budget','funding','tax','vat','government spending','dépense'],
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}
function tokens(value: string) {
  return normalize(value).match(/[a-z0-9£]+/g)?.filter(term => term.length > 2) ?? []
}
function detectTopic(query: string, mode: ExploreRequest['data_mode']) {
  const normalized = ' '+normalize(query).replace(/[^a-z0-9]+/g,' ')+' '
  const match = Object.entries(topicTerms).find(([,terms]) => terms.some(term => normalized.includes(' '+normalize(term).trim().replace(/[^a-z0-9]+/g,' ')+' ')))?.[0]
  if(mode === 'synthetic_test') {
    if(match === 'sustainable-packaging') return 'packaging'
    if(match === 'ai-transparency') return 'ai-work'
  }
  return match
}

export function searchEvidence(input: ExploreRequest): DemoEvidence[] {
  const queryTokens = [...new Set(tokens(input.query).filter(t=>!['the','what','are','how','and','for','about','should','being','which','does','this','that','with','from','have','can','will','concerns','public','parliamentary','attention','receive','limited'].includes(t)))]
  const detectedTopic = detectTopic(input.query, input.data_mode)
  const broadGap = input.data_mode === 'synthetic_test' && input.role === 'government' && /public concerns|failing to hear|emerging concerns|blind spots|limited parliamentary attention/i.test(input.query) && !detectedTopic
  const fromYear = input.from ? Number(input.from.slice(0, 4)) : Number.NEGATIVE_INFINITY
  const toYear = input.to ? Number(input.to.slice(0, 4)) : Number.POSITIVE_INFINITY

  const records = input.data_mode === 'synthetic_test' ? syntheticTestRecords : [...evidenceRecords, ...verifiedLegalEvidenceRecords]
  const filtered = records.filter((record) => {
    const year = Number(record.date.slice(0, 4))
    if (input.institutions.length && !input.institutions.includes(record.source_key as ExploreRequest['institutions'][number])) return false
    if (year < fromYear || year > toYear) return false
    if (detectedTopic && !record.topic_ids.includes(detectedTopic)) return false
    return true
  })

  return filtered
    .map((record) => {
      const haystack = tokens(`${record.search_text} ${record.excerpt}`)
      const matchedTerms = queryTokens.filter((term) => haystack.includes(term))
      const topicBoost = detectedTopic && record.topic_ids.includes(detectedTopic) ? 3 : broadGap && ['energy-affordability','housing-access','mental-health','rural-healthcare'].some(topic=>record.topic_ids.includes(topic)) ? 3 : 0
      const termScore = matchedTerms.reduce((score, term) => score + 1 / Math.max(1, haystack.filter((candidate) => candidate === term).length), 0)
      return { record, matchedTerms, score: topicBoost + termScore }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .filter(({record},index,all) => !broadGap || all.findIndex(x=>x.record.topic_ids[0]===record.topic_ids[0] && x.record.source_key===record.source_key)===index)
    .slice(0, 12)
    .map(({ record, matchedTerms }, index) => {
      const { search_text: _searchText, ...evidence } = record
      return {
        ...evidence,
        retrieval: {
          method: input.data_mode === 'synthetic_test'
            ? 'Lexical retrieval over explicitly labelled simulated data'
            : 'Deterministic lexical retrieval over separated verified legal records and approved Group 29 excerpts',
          rank: index + 1,
          matched_terms: matchedTerms,
        },
      }
    })
}

export function getEvidenceById(id: string) {
  const record = [...evidenceRecords, ...verifiedLegalEvidenceRecords, ...syntheticTestRecords].find((candidate) => candidate.id === id)
  if (!record) return null
  const { search_text: _searchText, ...evidence } = record
  return evidence
}

export function getEvidenceStoreSize(dataMode: ExploreRequest['data_mode'] = 'verified') {
  return dataMode === 'synthetic_test' ? syntheticTestRecords.length : evidenceRecords.length + verifiedLegalEvidenceRecords.length
}
