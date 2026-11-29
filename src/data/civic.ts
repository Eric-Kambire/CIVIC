// Illustrative data only — not computed from real records.
export const perspectives = [
  {
    id: 'citizen',
    label: 'Citizen',
    question: 'Is my voice being heard?',
    tagline: 'Be heard.',
    concern: 'I can no longer afford my electricity bill.',
    steps: [
      ['Understand the debate', 'What are representatives saying about energy prices?'],
      ['Discover the solutions', 'Where do political proposals agree and disagree?'],
      ['Track decisions', 'Which proposals have become actual policies?'],
      ['Participate', 'What legitimate civic participation mechanisms are available?'],
    ],
    kpis: [
      ['Mentions in parliament', '1,284', '+38%'],
      ['Proposals tracked', '47', '+9'],
      ['Adopted measures', '6', '+2'],
    ],
  },
  {
    id: 'government',
    label: 'Government',
    question: 'What are we failing to hear?',
    tagline: 'Listen better.',
    concern: 'Are affordability concerns adequately addressed?',
    steps: [
      ['Blind spot detection', 'Which societal issues may be overlooked?'],
      ['Common Ground Engine', 'Where could competing policy proposals converge?'],
      ['Democratic Twin', 'How has institutional attention responded to previous crises?'],
      ['Policy Diffusion Atlas', 'What solutions have other countries introduced?'],
      ['Civic information audit', 'Are public AI services providing consistent information?'],
    ],
    kpis: [
      ['Flagged discrepancies', '12', '+4'],
      ['Countries compared', '27', 'EU'],
      ['Convergence zones', '5', '+1'],
    ],
  },
  {
    id: 'industry',
    label: 'Industry',
    question: 'How is society changing, and what does that mean for our future?',
    tagline: 'Adapt responsibly.',
    concern: 'How should we adapt our energy investments?',
    steps: [
      ['Regulatory radar', 'Emerging policy developments'],
      ['Societal intelligence', 'Changing public expectations'],
      ['Policy diffusion', 'International regulatory trajectories'],
    ],
    kpis: [
      ['Regulatory signals', '312', '+21%'],
      ['Markets monitored', '18', '+3'],
      ['Risk horizon', '5 yrs', ''],
    ],
  },
] as const

export type PerspectiveId = (typeof perspectives)[number]['id']

// x = public concern growth, y = parliamentary attention (0-100)
export const blindSpots = [
  { issue: 'Energy affordability', concern: 82, attention: 34 },
  { issue: 'Housing shortage', concern: 74, attention: 41 },
  { issue: 'Mental health', concern: 66, attention: 22 },
  { issue: 'AI & employment', concern: 58, attention: 30 },
  { issue: 'Migration', concern: 61, attention: 79 },
  { issue: 'Defence', concern: 44, attention: 72 },
  { issue: 'Public debt', concern: 32, attention: 63 },
  { issue: 'Water scarcity', concern: 49, attention: 18 },
  { issue: 'Rural healthcare', concern: 55, attention: 27 },
  { issue: 'Digital sovereignty', concern: 28, attention: 46 },
]

export const trends = ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'].map((year, i) => ({
  year,
  transition: [62, 58, 66, 54, 50, 47, 45, 44][i] ?? 0,
  affordability: [12, 14, 22, 71, 64, 58, 61, 66][i] ?? 0,
  regulatory: [30, 28, 35, 52, 57, 60, 63, 67][i] ?? 0,
}))

export const stages = ['Discussion', 'Proposal', 'Legislation', 'Adoption'] as const
export const atlas = [
  { country: 'France', stage: 3, year: 2021 },
  { country: 'Germany', stage: 3, year: 2022 },
  { country: 'Netherlands', stage: 2, year: 2023 },
  { country: 'Spain', stage: 2, year: 2024 },
  { country: 'Italy', stage: 1, year: 2024 },
  { country: 'Poland', stage: 0, year: 2025 },
  { country: 'Belgium', stage: 1, year: 2025 },
  { country: 'Sweden', stage: 3, year: 2020 },
]

export const sectors = [
  { company: 'TotalEnergies', theme: 'Energy transition intelligence', topics: ['Affordability', 'Fossil fuels', 'Energy security'] },
  { company: 'Schneider Electric', theme: 'Electrification & efficiency', topics: ['Smart grids', 'Buildings', 'Data centres'] },
  { company: 'VINCI', theme: 'Infrastructure & public investment', topics: ['Housing', 'Transport', 'Climate adaptation'] },
  { company: "L'Oréal", theme: 'Consumer expectations & sustainability', topics: ['Packaging', 'Water', 'Chemical safety'] },
  { company: 'Capgemini', theme: 'AI governance & public sector', topics: ['AI law', 'Sovereignty', 'Cybersecurity'] },
]

export const offerings = [
  ['Civic Twin Public', 'Citizens', 'Free access'],
  ['Civic Twin Institutional', 'Governments and public bodies', 'Institutional licensing'],
  ['Civic Twin Enterprise', 'Companies', 'Professional subscription'],
  ['Civic Twin Intelligence API', 'Researchers, consulting firms, media', 'API licensing'],
  ['Civic Twin Research', 'Universities', 'Research partnerships'],
] as const

export const demo = [
  ['Can I afford energy?', 'Are affordability concerns adequately addressed?', 'How should we adapt our energy investments?'],
  ['What solutions exist?', 'What policies have other countries tried?', 'Which regulatory changes should we prepare for?'],
  ['How can I participate?', 'Where is there political common ground?', 'What societal needs remain unmet?'],
] as const
