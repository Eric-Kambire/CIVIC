import { z } from 'zod'

export const demoRoleSchema = z.enum(['citizen', 'government', 'industry'])
export type DemoRole = z.infer<typeof demoRoleSchema>

export const exploreRequestSchema = z.object({
  query: z.string().trim().min(3).max(500),
  role: demoRoleSchema,
  institutions: z.array(z.enum(['assemblee', 'senat', 'uk_commons', 'us_congress'])).max(4).default([]),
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
  kind: z.enum(['speech', 'survey', 'bill', 'aggregate']),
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
