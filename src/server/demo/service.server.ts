import { randomUUID } from 'node:crypto'
import {
  type DemoBrief,
  type DemoEvidence,
  type DemoMetric,
  type DemoRole,
  type ExploreRequest,
  type ExploreResponse,
} from '@/lib/demo-schema'
import { getTopicTracking } from '@/data/legislativeTracking'
import { getDemoServerConfig } from './config.server'
import { getEvidenceStoreSize, searchEvidence } from './evidence.server'
import { BedrockConverseProvider } from './provider.server'

const sessions = new Map<string, ExploreResponse>()

const roleSteps: Record<DemoRole, string[]> = {
  citizen: [
    'Inspect the original records and their dataset references.',
    'Request an approved population attention export before drawing conclusions about how visible this concern is.',
    'Use verified official participation links only when they are added to the evidence pack.',
  ],
  government: [
    'Review which institutions and years are absent from this limited evidence pack.',
    'Add a representative survey with matching geography, time period and denominator before assessing a blind spot.',
    'Separate documented policy actions from parliamentary discussion.',
  ],
  industry: [
    'Treat the retrieved speeches as research leads, not regulatory forecasts or legal advice.',
    'Add verified legislative status and effective-date records before assessing regulatory maturity.',
    'Compare societal needs only when representative public-concern evidence is available.',
  ],
}

function buildMetrics(evidenceIds: string[], sources: string[], input: ExploreRequest): DemoMetric[] {
  const isTest = input.data_mode === 'synthetic_test'
  return [
    {
      id: 'retrieved-approved-excerpts',
      type: 'retrieval_count',
      label: isTest ? 'Retrieved demo records' : 'Retrieved verified records',
      unit: 'records',
      value: evidenceIds.length,
      n: evidenceIds.length,
      denominator: getEvidenceStoreSize(input.data_mode),
      method: isTest
        ? 'Retrieval over explicitly labelled simulated data; not a real-world measure.'
        : 'Deterministic lexical retrieval over separated verified legal records and approved Group 29 diagnostic excerpts; not a corpus attention measure.',
      evidence_ids: evidenceIds,
      aggregate_source: isTest ? 'Demo dataset' : 'Group29_EDA_Report.zip / speech_examples.csv',
      model_version: null,
    },
    {
      id: 'represented-institutions',
      type: 'coverage_count',
      label: 'Sources represented in matches',
      unit: 'sources',
      value: sources.length,
      n: evidenceIds.length,
      denominator: null,
      method: isTest ? 'Distinct simulated sources.' : 'Distinct sources among retrieved records.',
      evidence_ids: evidenceIds,
      aggregate_source: isTest ? 'Demo dataset' : 'Group29_EDA_Report.zip / speech_examples.csv',
      model_version: null,
    },
  ]
}

function deterministicBrief(input: ExploreRequest, evidence: DemoEvidence[], sources: string[]): DemoBrief {
  const evidenceIds = evidence.map((item) => item.id)
  if (!evidenceIds.length) {
    return {
      summary: 'No matching record was found in the currently approved demonstration excerpt pack. This does not mean the issue was absent from parliament; the required topic-level evidence export has not been loaded.',
      findings: [{
        claim: 'The current approved demonstration pack contains no evidence that can answer this query.',
        evidence_ids: [],
        kind: 'unknown',
      }],
      next_steps: roleSteps[input.role],
      limitations: [
        'The demonstration store contains four diagnostic excerpts, not the complete parliamentary corpus.',
        'Population attention, survey, legislative and policy-diffusion records are not yet available.',
        'Absence from this retrieval result is not evidence of absence from parliamentary debate.',
      ],
    }
  }

  if (input.data_mode === 'synthetic_test') {
    const summaries: Record<DemoRole, string> = {
      citizen: `Found ${evidenceIds.length} demo records for this exploration. Inspect their wording and compare the demonstration trends; these records do not establish actual parliamentary action.`,
      government: `Found ${evidenceIds.length} demo records. The separate simulated gap analysis illustrates how concern and institutional attention might be compared.`,
      industry: `Found ${evidenceIds.length} demo records. These illustrate topic retrieval only, not market or regulatory evidence.`,
    }
    return {
      summary: summaries[input.role],
      findings: [{
        claim: `${evidenceIds.length} simulated record${evidenceIds.length === 1 ? '' : 's'} passed retrieval and citation validation.`,
        evidence_ids: evidenceIds,
        kind: 'observed',
      }],
      next_steps: roleSteps[input.role],
      limitations: [
        'Demo records are simulated, not parliamentary statements.',
        'The claim/framing split is authored test metadata, not a measured emotionality result.',
        'A real blind-spot assessment requires representative public-concern and institutional-attention datasets.',
      ],
    }
  }

  const legalEvidence = evidence.filter((item) => item.kind === 'regulation' || item.kind === 'procedure')
  if (legalEvidence.length) {
    const summaries: Record<DemoRole, string> = {
      citizen: `I found ${legalEvidence.length} verified official legal record${legalEvidence.length === 1 ? '' : 's'}. The dates and formal status below come from the linked source documents; the citizen explanation changes, but the underlying legal record does not.`,
      government: `The result contains ${legalEvidence.length} verified legal record${legalEvidence.length === 1 ? '' : 's'}. These establish documented institutional action. They remain separate from the synthetic Democratic Gap signals and do not show whether public concerns are representative or fully addressed.`,
      industry: `The result contains ${legalEvidence.length} verified legal record${legalEvidence.length === 1 ? '' : 's'} with identifiers, dates and source links. The business implications are an AI-generated research aid and must be validated against the applicable text and professional advice.`,
    }
    return {
      summary: summaries[input.role],
      findings: legalEvidence.map((item) => ({ claim: item.excerpt, evidence_ids: [item.id], kind: 'observed' as const })),
      next_steps: input.role === 'industry'
        ? ['Map the verified jurisdiction and date to affected activities.', 'Open each official source and confirm provision-level applicability.', 'Record the compliance owner, evidence and review deadline.']
        : roleSteps[input.role],
      limitations: [
        'The tracker reports only the official records loaded into this demonstration.',
        'Business implications are interpretations, not legal advice.',
        'A missing jurisdiction or stage is shown as unavailable or unknown; it is never inferred.',
      ],
    }
  }

  const summaries: Record<DemoRole, string> = {
    citizen: `I found ${evidenceIds.length} matching approved excerpt${evidenceIds.length === 1 ? '' : 's'} across ${sources.length} institution${sources.length === 1 ? '' : 's'}. The records show where this concern appears in the supplied material, but this small diagnostic sample cannot tell us how prominent it is across parliament. Open the citations below to inspect the exact wording and context.`,
    government: `The approved pack contains ${evidenceIds.length} matching excerpt${evidenceIds.length === 1 ? '' : 's'} across ${sources.length} institution${sources.length === 1 ? '' : 's'}. This supports a coverage review, not a conclusion about institutional attention. A democratic blind spot should be flagged for investigation only after representative public-concern evidence is compared with a complete parliamentary corpus.`,
    industry: `The approved pack contains ${evidenceIds.length} relevant excerpt${evidenceIds.length === 1 ? '' : 's'} across ${sources.length} institution${sources.length === 1 ? '' : 's'}. Treat them as research leads: they do not establish regulatory direction, market demand or implementation timing without verified legislative-status and representative public-concern data.`,
  }

  return {
    summary: summaries[input.role],
    findings: [{
      claim: `${evidenceIds.length} approved excerpt${evidenceIds.length === 1 ? ' matches' : 's match'} the validated query and filters.`,
      evidence_ids: evidenceIds,
      kind: 'observed',
    }],
    next_steps: roleSteps[input.role],
    limitations: [
      'The current evidence pack is a diagnostic sample and cannot support prevalence or trend claims.',
      'No representative public-opinion survey or verified legislative-status dataset is loaded.',
      'HACE and HACE-Deep outputs are shown only when verified record-level model exports are supplied.',
    ],
  }
}

export async function explore(input: ExploreRequest): Promise<ExploreResponse> {
  const config = getDemoServerConfig()
  const topicTracking = input.data_mode === 'verified' ? getTopicTracking(input.query, input.role) : null
  const evidence = searchEvidence(input)
  const evidenceIds = evidence.map((item) => item.id)
  const sources = [...new Set(evidence.map((item) => item.source))]
  const years = evidence.map((item) => item.date).sort()
  const metrics = buildMetrics(evidenceIds, sources, input)
  const coverage = {
    from: years[0] ?? null,
    to: years.at(-1) ?? null,
    institutions: sources,
    scope: input.data_mode === 'synthetic_test'
      ? 'Demo data · simulated; not a real parliamentary corpus'
      : topicTracking
        ? 'Verified official legal records; role-specific implications are labelled interpretations'
        : 'Approved Group 29 diagnostic excerpt pack; not the full parliamentary corpus',
  }

  let brief = deterministicBrief(input, evidence, sources)
  let synthesis: ExploreResponse['synthesis'] = 'deterministic'
  const unavailable = topicTracking
    ? ['population_attention', 'public_concerns', 'verified_emotionality']
    : ['population_attention', 'public_concerns', 'legislative_records', 'policy_diffusion', 'verified_emotionality']

  if (evidence.length && config.provider === 'bedrock' && config.bedrockToken) {
    const provider = new BedrockConverseProvider(config)
    const result = await provider.synthesize({ query: input.query, role: input.role, evidence, metrics, coverage, dataMode: input.data_mode })
    if (result.ok) {
      brief = result.brief
      synthesis = 'bedrock'
    } else {
      unavailable.push('ai_synthesis')
    }
  } else {
    unavailable.push('ai_synthesis')
  }

  const response: ExploreResponse = {
    request_id: randomUUID(),
    data_version: config.dataVersion,
    data_mode: input.data_mode,
    query: input.query,
    role: input.role,
    coverage,
    metrics,
    evidence,
    brief,
    topic_tracking: topicTracking,
    unavailable,
    synthesis,
    status: evidence.length ? 'ok' : 'empty',
  }

  sessions.set(response.request_id, response)
  if (sessions.size > 100) sessions.delete(sessions.keys().next().value as string)
  return response
}

export async function reframe(requestId: string, role: DemoRole): Promise<ExploreResponse | null> {
  const existing = sessions.get(requestId)
  if (!existing) return null

  const config = getDemoServerConfig()
  const evidenceIds = existing.evidence.map((item) => item.id)
  const sources = [...new Set(existing.evidence.map((item) => item.source))]
  const input: ExploreRequest = {
    query: existing.query,
    role,
    institutions: [],
    locale: 'en',
    data_mode: existing.data_mode,
  }
  let brief = deterministicBrief(input, existing.evidence, sources)
  let synthesis: ExploreResponse['synthesis'] = 'deterministic'
  const unavailable = existing.unavailable.filter((item) => item !== 'ai_synthesis')

  if (existing.evidence.length && config.provider === 'bedrock' && config.bedrockToken) {
    const provider = new BedrockConverseProvider(config)
    const result = await provider.synthesize({
      query: existing.query,
      role,
      evidence: existing.evidence,
      metrics: existing.metrics,
      coverage: existing.coverage,
      dataMode: existing.data_mode,
    })
    if (result.ok) {
      brief = result.brief
      synthesis = 'bedrock'
    } else {
      unavailable.push('ai_synthesis')
    }
  } else {
    unavailable.push('ai_synthesis')
  }

  // Reframing changes organization and next steps only; evidence and metrics stay byte-for-byte stable.
  const reframed: ExploreResponse = {
    ...existing,
    role,
    brief,
    topic_tracking: existing.data_mode === 'verified' ? getTopicTracking(existing.query, role) : null,
    synthesis,
    unavailable,
  }
  sessions.set(requestId, reframed)
  return reframed
}

export function getSession(requestId: string) {
  return sessions.get(requestId) ?? null
}
