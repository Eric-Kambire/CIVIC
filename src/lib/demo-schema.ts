import { z } from 'zod'

export const demoRoleSchema = z.enum(['citizen', 'government', 'industry'])
export type DemoRole = z.infer<typeof demoRoleSchema>

export const exploreRequestSchema = z.object({
  query: z.string().trim().min(3).max(500),
  role: demoRoleSchema,
  institutions: z.array(z.enum(['assemblee', 'senat', 'uk_commons', 'us_congress', 'eu_official', 'uk_legislation'])).max(6).default([]),
  from: z.string().regex(/^\d{4}(?:-\d{2}-\d{2})?$/).optional(),
  to: z.string().regex(/^\d{4}(?:-\d{2}-\d{2})?$/).optional(),
  locale: z.enum(['en', 'fr']).default('en'),
  data_mode: z.enum(['verified', 'synthetic_test']).default('verified'),
})

export type ExploreRequest = z.infer<typeof exploreRequestSchema>

export const reframeRequestSchema = z.object({
  request_id: z.string().min(1).max(100),
  role: demoRoleSchema,
})

export const evidenceSchema = z.object({
  id: z.string(),
  kind: z.enum(['speech', 'survey', 'bill', 'regulation', 'procedure', 'aggregate']),
  source: z.string(),
  source_key: z.string(),
  date: z.string(),
  date_precision: z.enum(['day', 'month', 'year']),
  excerpt: z.string(),
  excerpt_truncated: z.boolean(),
  url: z.string().url().nullable(),
  dataset_reference: z.string(),
  topic_ids: z.array(z.string()),
  retrieval: z.object({
    method: z.string(),
    rank: z.number().int().positive(),
    matched_terms: z.array(z.string()),
  }),
})

export type DemoEvidence = z.infer<typeof evidenceSchema>

export const metricSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string(),
  unit: z.string(),
  value: z.number().nullable(),
  n: z.number().int().nonnegative(),
  denominator: z.number().int().nonnegative().nullable(),
  method: z.string(),
  evidence_ids: z.array(z.string()),
  aggregate_source: z.string().nullable(),
  model_version: z.string().nullable(),
})

export type DemoMetric = z.infer<typeof metricSchema>

export const briefSchema = z.object({
  summary: z.string(),
  findings: z.array(z.object({
    claim: z.string(),
    evidence_ids: z.array(z.string()),
    kind: z.enum(['observed', 'interpretation', 'unknown']),
  })),
  next_steps: z.array(z.string()),
  limitations: z.array(z.string()),
})

export type DemoBrief = z.infer<typeof briefSchema>

export const legislativeStageSchema = z.object({
  id: z.enum(['proposal', 'discussion', 'amendments', 'adoption', 'entry_into_force', 'application']),
  label: z.string(),
  status: z.enum(['completed', 'current', 'pending', 'unknown', 'rejected', 'withdrawn', 'not_applicable']),
  date: z.string().nullable(),
  document_id: z.string().nullable(),
  source_url: z.string().url().nullable(),
})

export const legislativeProcedureSchema = z.object({
  jurisdiction: z.string(),
  procedure_type: z.string(),
  current_stage: z.string(),
  note: z.string(),
  stages: z.array(legislativeStageSchema),
})

export const legislativeComparisonSchema = z.object({
  jurisdiction: z.string(),
  status: z.string(),
  identifier: z.string(),
  relevant_date: z.string(),
  documented_obligations: z.array(z.string()),
  source_url: z.string().url(),
  last_verified: z.string(),
})

export const topicTrackingSchema = z.object({
  normalized_topic: z.string(),
  title: z.string(),
  status: z.string(),
  selected_jurisdictions: z.array(z.string()),
  legislative_identifiers: z.array(z.string()),
  last_verified: z.string(),
  currently_discussed: z.array(z.string()),
  officially_proposed_or_adopted: z.array(z.string()),
  procedures: z.array(legislativeProcedureSchema),
  comparison: z.array(legislativeComparisonSchema),
  perspective: z.string(),
  interpretation_label: z.string(),
})

export type TopicTracking = z.infer<typeof topicTrackingSchema>

export const exploreResponseSchema = z.object({
  request_id: z.string(),
  data_version: z.string(),
  data_mode: z.enum(['verified', 'synthetic_test']),
  query: z.string(),
  role: demoRoleSchema,
  coverage: z.object({
    from: z.string().nullable(),
    to: z.string().nullable(),
    institutions: z.array(z.string()),
    scope: z.string(),
  }),
  metrics: z.array(metricSchema),
  evidence: z.array(evidenceSchema),
  brief: briefSchema,
  topic_tracking: topicTrackingSchema.nullable(),
  unavailable: z.array(z.string()),
  synthesis: z.enum(['bedrock', 'deterministic']),
  status: z.enum(['ok', 'empty']),
})

export type ExploreResponse = z.infer<typeof exploreResponseSchema>

export const topicSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  examples: z.array(z.string()),
  evidence_status: z.enum(['available', 'partial', 'unavailable']),
})

export type DemoTopic = z.infer<typeof topicSchema>
