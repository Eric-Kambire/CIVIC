// Synthetic interface fixtures only. These values are not analytical results.
// The representative survey signal is the public-concern reference. Opt-in
// queries remain a separate, non-representative emerging-signal index.

export type DemocraticGapSeriesPoint = {
  period: string
  queries: number
  survey: number
  parliament: number
}

export type DemocraticGapTopic = {
  id: string
  label: string
  question: string
  sourceCoverage: string
  series: DemocraticGapSeriesPoint[]
}

export const democraticGapTopics: DemocraticGapTopic[] = [
  {
    id: 'energy-affordability',
    label: 'Energy affordability',
    question: 'Is sustained household concern reflected in parliamentary attention over the same period?',
    sourceCoverage: 'Survey schema + opt-in query schema + parliamentary corpus schema',
    series: [
      { period: 'Q3 24', queries: 46, survey: 58, parliament: 42 },
      { period: 'Q4 24', queries: 52, survey: 61, parliament: 39 },
      { period: 'Q1 25', queries: 61, survey: 64, parliament: 36 },
      { period: 'Q2 25', queries: 68, survey: 66, parliament: 34 },
      { period: 'Q3 25', queries: 73, survey: 69, parliament: 38 },
      { period: 'Q4 25', queries: 77, survey: 71, parliament: 41 },
      { period: 'Q1 26', queries: 81, survey: 72, parliament: 39 },
      { period: 'Q2 26', queries: 84, survey: 74, parliament: 42 },
    ],
  },
  {
    id: 'housing-access',
    label: 'Housing access',
    question: 'Does attention to housing access move with representative concern, not only with platform demand?',
    sourceCoverage: 'Survey schema + opt-in query schema + parliamentary corpus schema',
    series: [
      { period: 'Q3 24', queries: 39, survey: 51, parliament: 37 },
      { period: 'Q4 24', queries: 44, survey: 53, parliament: 40 },
      { period: 'Q1 25', queries: 51, survey: 56, parliament: 41 },
      { period: 'Q2 25', queries: 57, survey: 59, parliament: 39 },
      { period: 'Q3 25', queries: 63, survey: 62, parliament: 38 },
      { period: 'Q4 25', queries: 69, survey: 65, parliament: 40 },
      { period: 'Q1 26', queries: 75, survey: 67, parliament: 43 },
      { period: 'Q2 26', queries: 79, survey: 69, parliament: 45 },
    ],
  },
  {
    id: 'mental-health',
    label: 'Mental-health access',
    question: 'Is access to care emerging in opt-in queries before it appears in the parliamentary record?',
    sourceCoverage: 'Survey schema + opt-in query schema + parliamentary corpus schema',
    series: [
      { period: 'Q3 24', queries: 31, survey: 49, parliament: 30 },
      { period: 'Q4 24', queries: 35, survey: 50, parliament: 31 },
      { period: 'Q1 25', queries: 43, survey: 53, parliament: 29 },
      { period: 'Q2 25', queries: 49, survey: 55, parliament: 32 },
      { period: 'Q3 25', queries: 58, survey: 57, parliament: 34 },
      { period: 'Q4 25', queries: 65, survey: 60, parliament: 35 },
      { period: 'Q1 26', queries: 72, survey: 62, parliament: 37 },
      { period: 'Q2 26', queries: 78, survey: 64, parliament: 39 },
    ],
  },
  {
    id: 'ai-work',
    label: 'AI and work',
    question: 'Are employment concerns developing alongside institutional attention to AI regulation?',
    sourceCoverage: 'Survey schema + opt-in query schema + parliamentary corpus schema',
    series: [
      { period: 'Q3 24', queries: 24, survey: 36, parliament: 61 },
      { period: 'Q4 24', queries: 29, survey: 38, parliament: 67 },
      { period: 'Q1 25', queries: 36, survey: 41, parliament: 63 },
      { period: 'Q2 25', queries: 44, survey: 45, parliament: 58 },
      { period: 'Q3 25', queries: 51, survey: 49, parliament: 54 },
      { period: 'Q4 25', queries: 58, survey: 52, parliament: 51 },
      { period: 'Q1 26', queries: 64, survey: 55, parliament: 49 },
      { period: 'Q2 26', queries: 69, survey: 58, parliament: 47 },
    ],
  },
  {
    id: 'rural-healthcare',
    label: 'Rural healthcare',
    question: 'Does geographically concentrated concern remain visible after national aggregation?',
    sourceCoverage: 'Regional survey schema + opt-in query schema + parliamentary corpus schema',
    series: [
      { period: 'Q3 24', queries: 38, survey: 55, parliament: 32 },
      { period: 'Q4 24', queries: 42, survey: 56, parliament: 30 },
      { period: 'Q1 25', queries: 48, survey: 58, parliament: 33 },
      { period: 'Q2 25', queries: 54, survey: 60, parliament: 35 },
      { period: 'Q3 25', queries: 59, survey: 62, parliament: 36 },
      { period: 'Q4 25', queries: 63, survey: 63, parliament: 38 },
      { period: 'Q1 26', queries: 67, survey: 65, parliament: 40 },
      { period: 'Q2 26', queries: 71, survey: 66, parliament: 41 },
    ],
  },
]

export const democraticGapSources = [
  {
    label: 'Opt-in citizen queries',
    scope: 'Anonymized, explicit consent; deduplicated within the selected period',
    use: 'Emerging-signal index only',
    caveat: 'Not representative polling',
  },
  {
    label: 'Representative public opinion',
    scope: 'Probability or quota sample with published weights, fieldwork dates and denominator',
    use: 'Public-concern reference',
    caveat: 'Required for a gap assessment',
  },
  {
    label: 'Parliamentary attention',
    scope: 'Questions, debates, bills and committee records across the same geography and period',
    use: 'Institutional-attention index',
    caveat: 'Corpus completeness must be audited',
  },
] as const
