import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Building2,
  Check,
  Copy,
  Database,
  FileText,
  FlaskConical,
  History as HistoryIcon,
  Landmark,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { ExplorationSequence } from '@/components/demo/ExplorationSequence'
import { CitizenCharts } from '@/components/demo/CitizenCharts'
import { IndustryCharts } from '@/components/demo/IndustryCharts'
import { TopicTracker, TrackTopicButton } from '@/components/demo/TopicTracker'
import { WatchlistDrawer } from '@/components/demo/WatchlistDrawer'
import { DemocraticGapAnalysis } from '@/components/demo/DemocraticGapAnalysis'
import { CivicLaunchLink } from '@/components/civic/CivicLaunch'
import {
  exploreResponseSchema,
  type DemoEvidence,
  type DemoRole,
  type ExploreResponse,
} from '@/lib/demo-schema'
import { loadWatchlist, WATCHLIST_CHANGED_EVENT, type TrackedTopic } from '@/lib/watchlist'

export const Route = createFileRoute('/demo')({
  head: () => ({
    meta: [
      { title: 'Civic Twin — Evidence workspace' },
      { name: 'description', content: 'Explore approved parliamentary evidence through Citizen, Government and Industry perspectives.' },
    ],
  }),
  component: DemoPage,
})

const roleMeta: Record<DemoRole, {
  label: string
  promise: string
  question: string
  icon: typeof UserRound
  text: string
  border: string
  background: string
}> = {
  citizen: {
    label: 'Citizen',
    promise: 'Be heard.',
    question: 'Is my concern discussed?',
    icon: UserRound,
    text: 'text-citizen',
    border: 'border-citizen',
    background: 'bg-citizen',
  },
  government: {
    label: 'Government',
    promise: 'Listen better.',
    question: 'What might we be failing to hear?',
    icon: Landmark,
    text: 'text-government',
    border: 'border-government',
    background: 'bg-government',
  },
  industry: {
    label: 'Industry',
    promise: 'Adapt responsibly.',
    question: 'What is changing around the business?',
    icon: Building2,
    text: 'text-industry',
    border: 'border-industry',
    background: 'bg-industry',
  },
}

const institutionOptions = [
  ['assemblee', 'French Assembly'],
  ['senat', 'French Senate'],
  ['uk_commons', 'UK Commons'],
  ['us_congress', 'US Congress'],
] as const

const presets = [
  { label: 'Packaging rules', query: 'What packaging and recycling regulations should I track?', status: 'Official legal snapshot', mode: 'verified' as const },
  { label: 'AI transparency', query: 'What AI transparency and watermarking rules should I track?', status: 'Official legal snapshot', mode: 'verified' as const },
  { label: 'Building energy', query: 'What building energy and renovation policies should I track?', status: 'Official legal snapshot', mode: 'verified' as const },
  {
    label: 'Energy affordability',
    query: 'My electricity bill is becoming too expensive. What is being done about it?',
    status: 'Demo data',
    mode: 'synthetic_test' as const,
  },
  {
    label: 'Housing access',
    query: 'How is social housing access discussed in parliament?',
    status: 'Approved excerpt available',
    mode: 'verified' as const,
  },
  {
    label: 'Public spending',
    query: 'What concerns are raised about public spending and government funding?',
    status: 'Approved excerpts available',
    mode: 'verified' as const,
  },
]

const governmentPresets = [
 {label:'Emerging concerns',query:'Which public concerns receive limited parliamentary attention?',status:'Demo data',mode:'synthetic_test' as const},
 {label:'Housing gap',query:'Are housing access concerns reflected in parliamentary attention?',status:'Demo data',mode:'synthetic_test' as const},
 {label:'Healthcare gap',query:'Are rural healthcare concerns being addressed?',status:'Demo data',mode:'synthetic_test' as const},
]
const industryPresets = [
 {label:'Packaging',query:'What packaging and recycling regulations should my company track?',status:'Official legal snapshot',mode:'verified' as const},
 {label:'AI transparency',query:'What AI transparency rules affect my company?',status:'Official legal snapshot',mode:'verified' as const},
 {label:'Energy investment',query:'What energy and building renovation policies should my business track?',status:'Official legal snapshot',mode:'verified' as const},
]
type HistoryEntry = {
  id: string
  query: string
  role: DemoRole
  createdAt: number
  dataMode?: 'verified' | 'synthetic_test'
}

function DemoPage() {
  const requestSequence = useRef(0)
  const [role, setRole] = useState<DemoRole>('citizen')
  const [query, setQuery] = useState('')
  const [institutions, setInstitutions] = useState<string[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState<ExploreResponse | null>(null)
  const [selectedEvidence, setSelectedEvidence] = useState<DemoEvidence | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [watchlistOpen, setWatchlistOpen] = useState(false)
  const [watchlistCount, setWatchlistCount] = useState(0)
  const [dataMode, setDataMode] = useState<'verified' | 'synthetic_test'>('verified')

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem('civic-twin-query-history') || '[]') as unknown
      if (!Array.isArray(stored)) return
      setHistory(stored.slice(0, 8).map((item, index) => typeof item === 'string'
        ? { id: `legacy-${index}`, query: item, role: 'citizen' as const, createdAt: Date.now() - index * 60_000 }
        : item as HistoryEntry))
    } catch {
      setHistory([])
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const incoming = params.get('role')
    if (incoming === 'citizen' || incoming === 'government' || incoming === 'industry') setRole(incoming)
    const initialQuery = params.get('query')
    if (initialQuery) setQuery(initialQuery.slice(0, 500))
  }, [])

  useEffect(() => {
    const update = () => setWatchlistCount(loadWatchlist().length)
    update()
    window.addEventListener(WATCHLIST_CHANGED_EVENT, update)
    return () => window.removeEventListener(WATCHLIST_CHANGED_EVENT, update)
  }, [])

  const currentRole = roleMeta[role]

  const rememberQuery = (value: string, targetRole: DemoRole, targetMode: 'verified' | 'synthetic_test') => {
    const entry: HistoryEntry = { id: crypto.randomUUID(), query: value, role: targetRole, createdAt: Date.now(), dataMode: targetMode }
    const next = [entry, ...history.filter((item) => !(item.query === value && item.role === targetRole))].slice(0, 8)
    setHistory(next)
    sessionStorage.setItem('civic-twin-query-history', JSON.stringify(next))
  }

  const runExplore = async (
    overrideQuery?: string,
    overrideRole: DemoRole = role,
    overrideMode: 'verified' | 'synthetic_test' = dataMode,
    clearScope = false,
  ) => {
    const nextQuery = (overrideQuery ?? query).trim()
    if (nextQuery.length < 3) {
      setError('Enter a question or choose a demonstration preset.')
      return
    }

    const requestId = ++requestSequence.current
    setQuery(nextQuery)
    setRole(overrideRole)
    setDataMode(overrideMode)
    setLoading(true)
    setError('')
    setSelectedEvidence(null)

    try {
      const minimumDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 15_200
      const [response] = await Promise.all([
        fetch('/api/explore', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            query: nextQuery,
            role: overrideRole,
            institutions: clearScope ? [] : institutions,
            from: clearScope ? undefined : from || undefined,
            to: clearScope ? undefined : to || undefined,
            locale: 'en',
            data_mode: overrideMode,
          }),
        }),
        new Promise((resolve) => window.setTimeout(resolve, minimumDuration)),
      ])

      const payload: unknown = await response.json()
      if (requestId !== requestSequence.current) return
      if (!response.ok) {
        const message = typeof payload === 'object' && payload && 'error' in payload ? String(payload.error) : 'The evidence request failed.'
        throw new Error(message)
      }
      const parsed = exploreResponseSchema.safeParse(payload)
      if (!parsed.success) throw new Error('The server returned an invalid evidence response.')
      setResult(parsed.data)
      setSelectedEvidence(parsed.data.evidence[0] ?? null)
      rememberQuery(nextQuery, overrideRole, overrideMode)
    } catch (requestError) {
      if (requestId === requestSequence.current) setError(requestError instanceof Error ? requestError.message : 'The evidence request failed.')
    } finally {
      if (requestId === requestSequence.current) setLoading(false)
    }
  }

  const switchRole = (nextRole: DemoRole) => {
    if (nextRole === role) return
    ++requestSequence.current
    setRole(nextRole)
    setQuery('')
    setResult(null)
    setSelectedEvidence(null)
    setInstitutions([])
    setFrom('')
    setTo('')
    setDataMode('verified')
    setError('')
    setLoading(false)
    setHistoryOpen(false)
  }

  const toggleInstitution = (value: string) => {
    setInstitutions((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  }

  const restoreHistory = (entry: HistoryEntry) => {
    ++requestSequence.current
    setLoading(false)
    setInstitutions([])
    setFrom('')
    setTo('')
    setRole(entry.role)
    setQuery(entry.query)
    setDataMode(entry.dataMode ?? 'verified')
    setResult(null)
    setSelectedEvidence(null)
    setError('')
    setHistoryOpen(false)
  }

  const openTrackedTopic = (topic: TrackedTopic) => {
    setInstitutions([])
    setFrom('')
    setTo('')
    setResult(null)
    setSelectedEvidence(null)
    setWatchlistOpen(false)
    void runExplore(topic.query, topic.role, 'verified', true)
  }

  return (
    <main className="demo-shell min-h-svh bg-background text-foreground">
      <DemoHeader
        result={result}
        historyCount={history.length}
        watchlistCount={watchlistCount}
        onHistory={() => { setWatchlistOpen(false); setHistoryOpen(true) }}
        onWatchlist={() => { setHistoryOpen(false); setWatchlistOpen(true) }}
      />
      <ConversationHistory open={historyOpen} entries={history} onClose={() => setHistoryOpen(false)} onSelect={restoreHistory} />
      <WatchlistDrawer open={watchlistOpen} onClose={() => setWatchlistOpen(false)} onOpenTopic={openTrackedTopic} />
      <ExplorationSequence visible={loading && !result} query={query} role={role} />
      {result ? (
        <Workspace
          result={result}
          role={role}
          query={query}
          setQuery={setQuery}
          institutions={institutions}
          toggleInstitution={toggleInstitution}
          from={from}
          to={to}
          setFrom={setFrom}
          setTo={setTo}
          selectedEvidence={selectedEvidence}
          setSelectedEvidence={setSelectedEvidence}
          loading={loading}
          error={error}
          switchRole={switchRole}
          runExplore={(nextQuery) => { if (nextQuery && role === 'industry') void runExplore(nextQuery, role, 'verified', true); else void runExplore(nextQuery) }}
          reset={() => { ++requestSequence.current; setLoading(false); setQuery(''); setResult(null); setSelectedEvidence(null); setError('') }}
        />
      ) : (
        <EntryScreen
          role={role}
          setRole={switchRole}
          query={query}
          setQuery={setQuery}
          institutions={institutions}
          toggleInstitution={toggleInstitution}
          from={from}
          to={to}
          setFrom={setFrom}
          setTo={setTo}
          loading={loading}
          error={error}
          runExplore={runExplore}
          currentRole={currentRole}
          dataMode={dataMode}
          setDataMode={setDataMode}
        />
      )}
    </main>
  )
}

function DemoHeader({ result, historyCount, watchlistCount, onHistory, onWatchlist }: { result: ExploreResponse | null; historyCount: number; watchlistCount: number; onHistory: () => void; onWatchlist: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-5 sm:px-7">
        <div className="flex items-center gap-4">
          <CivicLaunchLink className="flex items-center gap-3" />
          <span className="hidden h-4 w-px bg-border sm:block" />
          <span className="eyebrow hidden text-muted-foreground sm:block">Evidence workspace</span>
        </div>
        <div className="flex items-center gap-4">
          {result && <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground md:block">Data / {result.data_version}</span>}
          <button type="button" onClick={onHistory} className="eyebrow flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"><HistoryIcon className="size-3.5" /> <span className="hidden sm:inline">History</span> <span className="tabular text-foreground">{historyCount}</span></button>
          <button type="button" onClick={onWatchlist} className="eyebrow flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"><BookmarkCheck className="size-3.5" /> <span className="hidden sm:inline">Watchlist</span> <span className="tabular text-foreground">{watchlistCount}</span></button>
          <Link to="/conclusion" className="eyebrow flex items-center gap-2 border-b border-foreground pb-1 text-foreground transition-colors hover:border-signal hover:text-signal">Conclusion <ArrowRight className="size-3.5" /></Link>
          <Link to="/" aria-label="Back to research" className="eyebrow flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-3.5" /> <span className="hidden md:inline">Back to research</span></Link>
        </div>
      </div>
    </header>
  )
}

type EntryProps = {
  role: DemoRole
  setRole: (role: DemoRole) => void
  query: string
  setQuery: (query: string) => void
  institutions: string[]
  toggleInstitution: (value: string) => void
  from: string
  to: string
  setFrom: (value: string) => void
  setTo: (value: string) => void
  loading: boolean
  error: string
  runExplore: (query?: string) => void
  currentRole: (typeof roleMeta)[DemoRole]
  dataMode: 'verified' | 'synthetic_test'
  setDataMode: (mode: 'verified' | 'synthetic_test') => void
}

function EntryScreen(props: EntryProps) {
  return (
    <section className="min-h-[calc(100svh-4rem)] px-5 py-12 sm:px-8 lg:py-16">
      <div className="mx-auto w-full max-w-5xl">
        <div className="text-center">
          <p className="eyebrow text-muted-foreground">Shared evidence · Different perspectives</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">What matters to you?</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground">Ask one question. We find the available parliamentary evidence and explain what is known, what is missing and where each claim comes from.</p>
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          <p className="eyebrow mb-3 text-muted-foreground">1 · Choose your perspective</p>
          <RoleTabs role={props.role} onChange={props.setRole} />
        </div>

        <form className="mx-auto mt-9 max-w-3xl" onSubmit={(event) => { event.preventDefault(); props.runExplore() }}>
          <label htmlFor="civic-question" className="eyebrow text-muted-foreground">2 · Ask your question</label>
          <div className={`mt-3 border bg-card px-5 transition-colors ${props.currentRole.border}`}>
            <textarea
              id="civic-question"
              value={props.query}
              onChange={(event) => props.setQuery(event.target.value)}
              placeholder={props.role === 'government' ? 'Example: Which public concerns receive limited parliamentary attention?' : props.role === 'industry' ? 'Example: What packaging regulations should my company monitor?' : 'Example: What is being done about expensive electricity bills?'}
              className="min-h-28 w-full resize-none bg-transparent py-5 text-xl font-medium leading-8 tracking-tight outline-none placeholder:text-muted-foreground/45 sm:text-2xl"
              maxLength={500}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(props.role === 'government' ? governmentPresets : props.role === 'industry' ? industryPresets : presets).map((preset) => (
              <button key={preset.label} type="button" onClick={() => { props.setQuery(preset.query); props.setDataMode(preset.mode) }} className={`border px-3 py-2 text-left text-xs transition-colors ${props.query === preset.query ? `${props.currentRole.border} ${props.currentRole.text}` : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'}`} title={preset.status}>
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-px border-y border-border bg-border sm:grid-cols-2" aria-label="Data mode">
            <button type="button" onClick={() => props.setDataMode('verified')} className={`flex items-center justify-between gap-4 px-4 py-4 text-left ${props.dataMode === 'verified' ? 'bg-foreground text-primary-foreground' : 'bg-background'}`}>
              <span><span className="block text-sm font-semibold">Verified evidence</span><span className={`mt-1 block text-xs ${props.dataMode === 'verified' ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>Approved Group 29 excerpts</span></span>
              <ShieldCheck className="size-4" />
            </button>
            <button type="button" onClick={() => props.setDataMode('synthetic_test')} className={`flex items-center justify-between gap-4 px-4 py-4 text-left ${props.dataMode === 'synthetic_test' ? 'bg-signal text-white' : 'bg-background'}`}>
              <span><span className="block text-sm font-semibold">Demo data</span><span className={`mt-1 block text-xs ${props.dataMode === 'synthetic_test' ? 'text-white/65' : 'text-muted-foreground'}`}>Explore simulated records</span></span>
              <FlaskConical className="size-4" />
            </button>
          </div>
          {props.dataMode === 'synthetic_test' && <p className="mt-3 font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-signal">Simulated data.</p>}

          <details className="mt-6 border-y border-border py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
              Optional filters
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Institution · Year</span>
            </summary>
            <div className="mt-6 grid gap-8 border-t border-border pt-6 md:grid-cols-2">
              <InstitutionFilter selected={props.institutions} toggle={props.toggleInstitution} />
              <DateFilter from={props.from} to={props.to} setFrom={props.setFrom} setTo={props.setTo} />
            </div>
          </details>

          {props.error && <p className="mt-5 border-l-2 border-destructive pl-4 text-sm text-destructive" role="alert">{props.error}</p>}

          <button type="submit" disabled={props.loading} className={`mt-6 flex h-12 w-full items-center justify-center gap-6 px-6 text-sm font-semibold text-white transition-opacity disabled:cursor-wait disabled:opacity-60 sm:w-auto ${props.currentRole.background}`}>
            {props.loading ? <><LoaderCircle className="size-4 animate-spin" /> Finding evidence</> : <>Explore evidence <ArrowRight className="size-4" /></>}
          </button>
        </form>

        <div className="mx-auto mt-14 max-w-3xl border-t border-border pt-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="eyebrow text-signal">Data currently loaded</p>
              <p className="mt-3 text-lg font-semibold">4 source excerpts · 398 demo records · official legal snapshot</p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Source excerpts and simulated records are kept separate.</p>
            </div>
            <span className="shrink-0 bg-muted px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Preview dataset</span>
          </div>
          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-semibold text-muted-foreground hover:text-foreground">How Civic Twin uses the data</summary>
            <div className="mt-5 grid gap-px bg-border sm:grid-cols-3">
              {[
                ['01', 'Retrieve', 'Find matching approved records.'],
                ['02', 'Measure', 'Compute metrics on the server.'],
                ['03', 'Explain', 'Bedrock summarizes only cited evidence.'],
              ].map(([number, title, text]) => (
                <div key={number} className="bg-background px-4 py-5"><span className="eyebrow text-signal">{number}</span><p className="mt-4 text-sm font-semibold">{title}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{text}</p></div>
              ))}
            </div>
          </details>
        </div>
      </div>
    </section>
  )
}

function EvidenceProjection({ query }: { query: string }) {
  const words = useMemo(() => {
    const selected = query
      .replace(/[^a-zA-ZÀ-ÿ0-9'’-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 3)
      .slice(0, 6)
    return selected.length ? selected : ['electricity', 'bill', 'affordability', 'policy', 'response']
  }, [query])

  return (
    <figure className="projection-stage mx-auto mt-14 max-w-4xl overflow-hidden bg-foreground text-primary-foreground" aria-labelledby="projection-title projection-caption">
      <div className="flex flex-col justify-between gap-3 border-b border-white/15 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">Live analytical separation</p>
          <h2 id="projection-title" className="mt-2 text-lg font-semibold tracking-tight">Language enters one space. Facts and emotion leave separately.</h2>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-signal">No inference becomes a fact</span>
      </div>

      <div className="projection-grid relative grid gap-10 px-5 py-10 md:grid-cols-[1fr_150px_1.15fr] md:items-center md:px-8 md:py-12">
        <svg viewBox="0 0 820 260" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full md:block" aria-hidden="true">
          <path className="projection-route" d="M220 130 H400" fill="none" stroke="var(--chart-4)" strokeWidth="1" />
          <path className="projection-route projection-route-delay" d="M470 130 C560 130 555 68 650 68 H790" fill="none" stroke="var(--card)" strokeOpacity="0.55" strokeWidth="1" />
          <path className="projection-route projection-route-delay" d="M470 130 C560 130 555 198 650 198 H790" fill="none" stroke="var(--signal)" strokeOpacity="0.9" strokeWidth="1" />
        </svg>

        <div className="relative z-10">
          <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/40">01 · Printed tokens</p>
          <div className="mt-5 flex min-h-24 flex-wrap content-start gap-2">
            {words.map((word, index) => (
              <span key={`${word}-${index}`} className="projection-token border border-white/20 bg-white/[0.04] px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.08em]" style={{ animationDelay: `${index * 0.22}s` }}>
                {word}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-white/40">The question is used for retrieval. It is never treated as evidence.</p>
        </div>

        <div className="projection-core relative z-10 mx-auto flex size-32 items-center justify-center rounded-full border border-signal/70 text-center">
          <span className="absolute inset-3 rounded-full border border-dashed border-white/20" />
          <span className="absolute left-4 top-6 size-1.5 rounded-full bg-signal" />
          <span className="absolute bottom-6 right-5 size-1 rounded-full bg-white/60" />
          <span className="font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-white/65">Shared<br />semantic<br />space</span>
        </div>

        <div className="relative z-10 space-y-3">
          <div className="projection-output projection-fact border border-white/20 bg-white/[0.04] px-4 py-4">
            <div className="flex items-center justify-between gap-4"><span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">02A · Documented facts</span><Database className="size-4 text-white/60" /></div>
            <p className="mt-3 text-sm font-semibold">Source · date · record · measured count</p>
            <p className="mt-2 text-xs leading-5 text-white/45">These come only from approved documents and deterministic computation.</p>
          </div>
          <div className="projection-output projection-emotion border border-signal/60 bg-signal/[0.08] px-4 py-4">
            <div className="flex items-center justify-between gap-4"><span className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">02B · Emotional framing</span><span className="size-2 rounded-full bg-signal" /></div>
            <p className="mt-3 text-sm font-semibold">Valence · arousal · model version</p>
            <p className="mt-2 text-xs leading-5 text-white/45">Shown separately—and only when verified HACE outputs exist for the record.</p>
          </div>
        </div>
      </div>

      <figcaption id="projection-caption" className="border-t border-white/15 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">The explanation may adapt to a role. The factual layer does not.</figcaption>
    </figure>
  )
}

function ConversationHistory({ open, entries, onClose, onSelect }: { open: boolean; entries: HistoryEntry[]; onClose: () => void; onSelect: (entry: HistoryEntry) => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close conversation history"
            className="fixed inset-0 z-50 bg-foreground/15 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Conversation history"
            className="fixed bottom-0 left-0 top-0 z-[60] flex w-[min(390px,92vw)] flex-col border-r border-border bg-card shadow-2xl"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <div className="flex items-center gap-3"><HistoryIcon className="size-4 text-signal" /><span className="text-sm font-semibold">Conversation history</span></div>
              <button type="button" onClick={onClose} aria-label="Retract conversation history" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <p className="eyebrow text-muted-foreground">Saved only in this browser session</p>
              {entries.length ? (
                <div className="mt-5 divide-y divide-border border-y border-border">
                  {entries.map((entry, index) => {
                    const meta = roleMeta[entry.role]
                    return (
                      <button key={entry.id} type="button" onClick={() => onSelect(entry)} className="group w-full py-5 text-left">
                        <div className="flex items-center justify-between gap-4">
                          <span className={`eyebrow ${meta.text}`}>{meta.label}</span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">{new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="mt-3 line-clamp-3 text-sm font-medium leading-6">{entry.query}</p>
                        <span className="mt-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors group-hover:text-foreground">Open as new exploration <ArrowRight className="size-3" /></span>
                        {index === 0 && <span className="sr-only">Most recent</span>}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-12 border-y border-border py-8">
                  <p className="text-base font-semibold">No questions yet.</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">Your explorations will appear here after the first search.</p>
                </div>
              )}
            </div>
            <div className="border-t border-border px-5 py-4 font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-muted-foreground">Queries stay local · no political profile is created</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function EvidencePipeline({ role }: { role: DemoRole }) {
  const meta = roleMeta[role]
  return (
    <div className="lg:sticky lg:top-28">
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="eyebrow text-muted-foreground">Evidence path</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Our models are the analytical backbone.</h2>
        </div>
        <Database className={`size-7 ${meta.text}`} strokeWidth={1.25} />
      </div>
      <svg viewBox="0 0 560 360" className="mt-10 w-full" role="img" aria-labelledby="pipeline-title pipeline-desc">
        <title id="pipeline-title">Civic Twin evidence architecture</title>
        <desc id="pipeline-desc">A question passes through approved evidence retrieval and deterministic metrics. Verified Group 29 model outputs enrich the evidence when present. Bedrock produces an optional grounded explanation which is citation validated before display.</desc>
        <g fill="none" stroke="var(--border)" strokeWidth="1">
          <path d="M72 68H236" /><path d="M324 68H488" /><path d="M280 112V200" /><path d="M280 246V302" />
        </g>
        <g fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.1">
          <rect x="18" y="38" width="108" height="60" fill="var(--background)" stroke="var(--foreground)" />
          <text x="72" y="64" textAnchor="middle" fill="var(--muted-foreground)">QUESTION</text><text x="72" y="80" textAnchor="middle" fill="var(--foreground)">{meta.label.toUpperCase()}</text>
          <rect x="226" y="24" width="108" height="88" fill="var(--foreground)" />
          <text x="280" y="56" textAnchor="middle" fill="var(--primary-foreground)">RETRIEVAL</text><text x="280" y="74" textAnchor="middle" fill="var(--primary-foreground)">+ METRICS</text><text x="280" y="92" textAnchor="middle" fill="var(--chart-4)">DETERMINISTIC</text>
          <rect x="434" y="38" width="108" height="60" fill="var(--background)" stroke="var(--foreground)" />
          <text x="488" y="64" textAnchor="middle" fill="var(--muted-foreground)">APPROVED</text><text x="488" y="80" textAnchor="middle" fill="var(--foreground)">EVIDENCE</text>
          <rect x="208" y="200" width="144" height="46" fill="var(--background)" stroke="var(--signal)" />
          <text x="280" y="219" textAnchor="middle" fill="var(--signal)">HACE / HACE-DEEP</text><text x="280" y="235" textAnchor="middle" fill="var(--muted-foreground)">WHEN VERIFIED</text>
          <rect x="197" y="302" width="166" height="46" fill="var(--background)" stroke="var(--foreground)" />
          <text x="280" y="321" textAnchor="middle" fill="var(--foreground)">BEDROCK SYNTHESIS</text><text x="280" y="337" textAnchor="middle" fill="var(--muted-foreground)">CITATION VALIDATED</text>
        </g>
      </svg>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {[
          ['01', 'Shared factual core', 'Evidence IDs and computed metrics remain identical across roles.'],
          ['02', 'Verified model layer', 'Valence and arousal appear only when supplied model outputs are attached to records.'],
          ['03', 'Grounded explanation', 'Bedrock organizes retrieved evidence; it does not create chart values or policy facts.'],
        ].map(([number, title, text]) => (
          <div key={number} className="grid gap-3 py-5 sm:grid-cols-[38px_150px_1fr] lg:grid-cols-[38px_1fr] xl:grid-cols-[38px_150px_1fr]">
            <span className={`eyebrow ${meta.text}`}>{number}</span>
            <span className="text-sm font-semibold">{title}</span>
            <span className="text-sm leading-6 text-muted-foreground">{text}</span>
          </div>
        ))}
      </div>
      <p className="mt-6 font-mono text-[10px] leading-5 tracking-[0.06em] text-muted-foreground">Current preview coverage: four approved diagnostic excerpts. Absence from the preview is not evidence of absence from parliament.</p>
    </div>
  )
}

type WorkspaceProps = {
  result: ExploreResponse
  role: DemoRole
  query: string
  setQuery: (query: string) => void
  institutions: string[]
  toggleInstitution: (value: string) => void
  from: string
  to: string
  setFrom: (value: string) => void
  setTo: (value: string) => void
  selectedEvidence: DemoEvidence | null
  setSelectedEvidence: (evidence: DemoEvidence | null) => void
  loading: boolean
  error: string
  switchRole: (role: DemoRole) => void
  runExplore: (query?: string) => void
  reset: () => void
}

function Workspace(props: WorkspaceProps) {
  const meta = roleMeta[props.role]
  const [drawerOpen, setDrawerOpen] = useState(true)
  const selectEvidence = (evidence: DemoEvidence | null) => { props.setSelectedEvidence(evidence); setDrawerOpen(true) }
  return (
    <div>
      <div className="border-b border-border bg-card px-5 py-5 sm:px-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`eyebrow ${meta.text}`}>{meta.label} workspace</span>
              <span className="h-3 w-px bg-border" />
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{props.result.coverage.scope}</span>
            </div>
            <p className="mt-2 truncate text-lg font-semibold tracking-tight">{props.result.query}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <TrackTopicButton topic={props.result.topic_tracking} query={props.result.query} role={props.role} />
            <RoleTabs role={props.role} onChange={props.switchRole} compact />
          </div>
        </div>
      </div>

      {props.error && <div className="border-b border-destructive/30 bg-destructive/5 px-5 py-3 text-sm text-destructive sm:px-7" role="alert">{props.error}</div>}
      {props.loading && <div className="border-b border-border px-5 py-3 sm:px-7" aria-live="polite"><span className="eyebrow flex items-center gap-2 text-muted-foreground"><LoaderCircle className="size-3.5 animate-spin" /> Updating evidence view</span></div>}

      <div className={`grid min-h-[calc(100svh-8rem)] ${drawerOpen ? 'xl:grid-cols-[270px_minmax(0,1fr)_340px]' : 'xl:grid-cols-[270px_minmax(0,1fr)_44px]'}`}>
        <aside className="border-b border-border bg-background px-5 py-7 sm:px-7 xl:border-b-0 xl:border-r">
          <div className="xl:sticky xl:top-24">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-muted-foreground">Scope and filters</p>
              <button type="button" onClick={props.reset} className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground">New question</button>
            </div>
            <textarea value={props.query} onChange={(event) => props.setQuery(event.target.value)} className="mt-5 min-h-28 w-full resize-none border-b border-foreground bg-transparent pb-3 text-base font-medium leading-6 outline-none" />
            <div className="mt-7"><InstitutionFilter selected={props.institutions} toggle={props.toggleInstitution} /></div>
            <div className="mt-7"><DateFilter from={props.from} to={props.to} setFrom={props.setFrom} setTo={props.setTo} /></div>
            <button type="button" onClick={() => props.runExplore()} disabled={props.loading} className={`mt-7 flex h-10 w-full items-center justify-between px-4 text-sm font-semibold text-white disabled:opacity-60 ${meta.background}`}>Apply scope <Search className="size-4" /></button>
          </div>
        </aside>

        <section className="min-w-0 px-5 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-5">
            <StatusItem label="Evidence" value={`${props.result.evidence.length} records`} />
            <StatusItem label="Coverage" value={props.result.coverage.from ? `${props.result.coverage.from}–${props.result.coverage.to}` : 'Not available'} />
            <StatusItem label="Synthesis" value={props.result.synthesis === 'bedrock' ? 'Bedrock / grounded' : 'Deterministic fallback'} />
            <StatusItem label="Mode" value={props.result.data_mode === 'synthetic_test' ? 'Demo data (simulated)' : 'Verified records'} />
          </div>

          <article className="mt-10">
            <p className={`eyebrow ${meta.text}`}>{props.role === 'citizen' ? 'Answer for citizens' : `Brief for ${meta.label.toLowerCase()}`}</p>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-4xl">{props.result.brief.summary}</h1>
            <div className="mt-7 flex items-start gap-3 border-l border-border pl-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-signal" />
              <p className="text-sm leading-6 text-muted-foreground">Each perspective starts a separate exploration. Facts remain source-bound.</p>
            </div>
          </article>

          {props.role !== 'government' && <ClaimFramingSplit result={props.result} />}

          <section className="mt-14">
            <p className="eyebrow text-muted-foreground">What the loaded data shows</p>
            <div className="mt-5 grid gap-px border-y border-border bg-border sm:grid-cols-2">
              {props.result.metrics.map((metric) => (
                <div key={metric.id} className="bg-background px-5 py-6">
                  <p className="tabular text-4xl font-semibold tracking-[-0.045em]">{metric.value ?? '—'}</p>
                  <p className="mt-4 text-sm font-semibold">{metric.label}</p>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{metric.method}</p>
                </div>
              ))}
            </div>
          </section>

          {props.role === 'citizen' && <CitizenCharts result={props.result} />}
          {props.role === 'industry' && <IndustryCharts query={props.result.query} synthetic={props.result.data_mode === 'synthetic_test'} onExplore={props.runExplore} />}
          <TopicTracker query={props.result.query} role={props.role} synthetic={props.result.data_mode === 'synthetic_test'} tracking={props.result.topic_tracking} />
          {props.role === 'government' && <DemocraticGapAnalysis key={props.result.request_id} query={props.result.query} />}

          <UnavailablePanel unavailable={props.result.unavailable} />

          <section className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <div><p className="eyebrow text-muted-foreground">Original evidence</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">Inspect every citation.</h2></div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Rank is retrieval metadata</span>
            </div>
            {props.result.evidence.length ? (
              <div className="mt-6 divide-y divide-border border-y border-border">
                {props.result.evidence.map((evidence) => (
                  <button key={evidence.id} type="button" onClick={() => selectEvidence(evidence)} className="group grid w-full gap-4 py-6 text-left sm:grid-cols-[78px_1fr_auto]">
                    <div><span className="eyebrow text-signal">#{String(evidence.retrieval.rank).padStart(2, '0')}</span><p className="mt-2 font-mono text-[10px] text-muted-foreground">{evidence.date}</p></div>
                    <div><p className="text-sm font-semibold">{evidence.source}</p><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{evidence.excerpt}{evidence.excerpt_truncated ? '…' : ''}</p></div>
                    <ArrowRight className="mt-1 size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-6 border-y border-border py-10">
                <p className="max-w-xl text-base font-medium">No approved evidence records match this query.</p>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">This empty state reflects the limited demonstration pack. It is not an analytical result about parliamentary attention.</p>
              </div>
            )}
          </section>

          <section className="mt-14">
            <p className={`eyebrow ${meta.text}`}>Role-specific next steps</p>
            <ol className="mt-5 divide-y divide-border border-y border-border">
              {props.result.brief.next_steps.map((step, index) => (
                <li key={step} className="grid gap-3 py-5 sm:grid-cols-[44px_1fr]"><span className={`eyebrow ${meta.text}`}>0{index + 1}</span><span className="text-sm leading-6">{step}</span></li>
              ))}
            </ol>
          </section>

          <section className="mt-14 border-t border-border pt-7">
            <p className="eyebrow text-muted-foreground">Limitations</p>
            <ul className="mt-4 space-y-3">{props.result.brief.limitations.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground"><span className="text-signal">※</span>{item}</li>)}</ul>
          </section>
        </section>

        {drawerOpen ? <EvidenceDrawer evidence={props.selectedEvidence} onClose={() => setDrawerOpen(false)} /> : (
          <aside className="border-t border-border bg-card xl:border-l xl:border-t-0" aria-label="Collapsed evidence drawer">
            <div className="xl:sticky xl:top-24">
              <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Expand evidence drawer" title="Expand evidence drawer" aria-expanded={false} className="flex w-full items-center justify-center gap-2 px-3 py-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:flex-col xl:px-1 xl:py-4">
                <FileText className="size-4 shrink-0" />
                <span className="text-xs font-medium xl:[writing-mode:vertical-rl]">Evidence</span>
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

function ClaimFramingSplit({ result }: { result: ExploreResponse }) {
  const evidence = result.evidence[0]
  if (!evidence) return null
  const isTest = result.data_mode === 'synthetic_test'
  const hasAnnotation = isTest && evidence.id === 'test-energy-001'
  const segments: Array<{ text: string; kind: 'claim' | 'framing' }> = hasAnnotation
    ? [
        { text: 'Households ', kind: 'claim' },
        { text: 'are being crushed by ', kind: 'framing' },
        { text: 'energy bills that rose 112% in two years, ', kind: 'claim' },
        { text: 'and the government must act before winter.', kind: 'framing' },
      ]
    : [{ text: evidence.excerpt, kind: 'claim' }]

  return (
    <motion.section className="mt-14 border-y border-border" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.7 }} aria-labelledby="claim-framing-title">
      <div className="flex flex-col justify-between gap-4 border-b border-border bg-muted/45 px-5 py-5 sm:flex-row sm:items-center">
        <div><p className="eyebrow text-muted-foreground">As delivered</p><h2 id="claim-framing-title" className="sr-only">Recorded claim and emotional framing</h2></div>
        <span className={`font-mono text-[9px] uppercase tracking-[0.12em] ${isTest ? 'text-signal' : 'text-muted-foreground'}`}>{isTest ? `Demo record · ${evidence.date}` : `${evidence.source} · ${evidence.date}`}</span>
      </div>
      <motion.blockquote className="bg-card px-5 py-7 text-xl font-medium leading-8 tracking-tight sm:px-7 sm:text-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.75 }}>
        “<LayeredSentence segments={segments} focus="all" />”
      </motion.blockquote>
      <div className="grid gap-px bg-border md:grid-cols-2">
        <motion.div className="border-l-2 border-foreground bg-background px-5 py-7 sm:px-7" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.62, duration: 0.7 }}>
          <p className="eyebrow text-muted-foreground">First ink · recorded claim</p>
          <p className="mt-5 text-lg font-semibold leading-8"><LayeredSentence segments={segments} focus="claim" delay={0.9} /></p>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">A statement found in the record. It remains a source-attributed claim unless independently verified.</p>
        </motion.div>
        <motion.div className="border-l-2 border-signal bg-background px-5 py-7 sm:px-7" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.82, duration: 0.7 }}>
          <p className="eyebrow text-signal">Second ink · emotional framing</p>
          <p className="mt-5 text-lg font-semibold leading-8"><LayeredSentence segments={segments} focus={hasAnnotation ? 'framing' : 'none'} delay={1.08} /></p>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{hasAnnotation ? 'Illustrative annotation · not a model score.' : 'Civic Twin does not infer this layer when verified HACE output is absent.'}</p>
        </motion.div>
      </div>
    </motion.section>
  )
}

function LayeredSentence({ segments, focus, delay = 0 }: { segments: Array<{ text: string; kind: 'claim' | 'framing' }>; focus: 'all' | 'claim' | 'framing' | 'none'; delay?: number }) {
  return <>{segments.map((segment, index) => {
    const active = focus === 'all' || focus === segment.kind
    const color = focus === 'all'
      ? segment.kind === 'framing' ? 'text-signal' : 'text-foreground'
      : active
        ? segment.kind === 'framing' ? 'text-signal' : 'text-foreground'
        : 'text-muted-foreground'
    return (
      <motion.span
        key={`${segment.kind}-${index}`}
        className={color}
        initial={{ opacity: 0.08, filter: 'blur(3px)' }}
        animate={{ opacity: active ? 1 : 0.14, filter: 'blur(0px)' }}
        transition={{ delay: delay + index * 0.16, duration: 0.7 }}
      >
        {segment.text}
      </motion.span>
    )
  })}</>
}

function EvidenceDrawer({ evidence, onClose }: { evidence: DemoEvidence | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => setCopied(false), [evidence?.id])

  const citation = useMemo(() => evidence ? `${evidence.source} (${evidence.date}), record ${evidence.id}. ${evidence.dataset_reference}` : '', [evidence])

  return (
    <aside className="border-t border-border bg-card px-5 py-8 sm:px-7 xl:border-l xl:border-t-0">
      <div className="xl:sticky xl:top-24">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow text-muted-foreground">Evidence drawer</p>
          <button type="button" onClick={onClose} aria-label="Retract evidence drawer" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        {evidence ? (
          <div className="mt-7">
            <div className="flex items-center gap-3"><FileText className="size-5 text-signal" /><span className="eyebrow text-signal">{evidence.id}</span></div>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight">{evidence.source}</h2>
            <dl className="mt-7 divide-y divide-border border-y border-border">
              <DrawerRow label="Date" value={`${evidence.date} (${evidence.date_precision} precision)`} />
              <DrawerRow label="Type" value={evidence.kind} />
              <DrawerRow label="Rank" value={`#${evidence.retrieval.rank}`} />
              <DrawerRow label="Source URL" value={evidence.url ?? 'Not available in supplied artifact'} />
            </dl>
            <div className="mt-7"><p className="eyebrow text-muted-foreground">Original excerpt</p><blockquote className="mt-4 border-l border-signal pl-4 text-sm leading-7">“{evidence.excerpt}{evidence.excerpt_truncated ? '…' : ''}”</blockquote></div>
            <div className="mt-7"><p className="eyebrow text-muted-foreground">How it was selected</p><p className="mt-3 text-sm leading-6 text-muted-foreground">{evidence.retrieval.method}. Matched terms: {evidence.retrieval.matched_terms.join(', ') || 'topic dictionary match'}.</p></div>
            <div className="mt-7"><p className="eyebrow text-muted-foreground">Dataset reference</p><p className="mt-3 break-words font-mono text-[10px] leading-5 text-muted-foreground">{evidence.dataset_reference}</p></div>
            <button type="button" onClick={async () => { await navigator.clipboard.writeText(citation); setCopied(true) }} className="mt-8 flex h-10 w-full items-center justify-between border border-foreground px-4 text-sm font-semibold transition-colors hover:bg-foreground hover:text-primary-foreground">
              {copied ? <>Citation copied <Check className="size-4" /></> : <>Copy citation <Copy className="size-4" /></>}
            </button>
          </div>
        ) : (
          <div className="mt-12"><FileText className="size-7 text-muted-foreground" strokeWidth={1.2} /><p className="mt-5 text-lg font-semibold">Select an evidence record.</p><p className="mt-3 text-sm leading-6 text-muted-foreground">The original record, retrieval metadata and dataset reference will appear here.</p></div>
        )}
      </div>
    </aside>
  )
}

function DrawerRow({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[90px_1fr] gap-3 py-4"><dt className="eyebrow text-muted-foreground">{label}</dt><dd className="text-right text-xs leading-5">{value}</dd></div>
}

function RoleTabs({ role, onChange, compact = false, className = '' }: { role: DemoRole; onChange: (role: DemoRole) => void; compact?: boolean; className?: string }) {
  return (
    <div className={`grid gap-px border-y border-border bg-border ${compact ? 'w-full grid-cols-3 sm:w-auto sm:min-w-[420px]' : 'max-w-2xl sm:grid-cols-3'} ${className}`} role="tablist" aria-label="Civic perspective">
      {(Object.keys(roleMeta) as DemoRole[]).map((key) => {
        const item = roleMeta[key]
        const Icon = item.icon
        const active = role === key
        return (
          <button key={key} type="button" role="tab" aria-selected={active} onClick={() => onChange(key)} className={`flex items-center gap-3 bg-background px-4 ${compact ? 'h-11' : 'py-5'} text-left transition-colors hover:bg-muted`}>
            <Icon className={`size-4 ${active ? item.text : 'text-muted-foreground'}`} strokeWidth={1.5} />
            <span><span className={`block text-sm font-semibold ${active ? item.text : ''}`}>{item.label}</span>{!compact && <span className="mt-1 block text-xs text-muted-foreground">{item.promise}</span>}</span>
          </button>
        )
      })}
    </div>
  )
}

function InstitutionFilter({ selected, toggle }: { selected: string[]; toggle: (value: string) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow text-muted-foreground">Institutions</legend>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {institutionOptions.map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-2 text-xs leading-5">
            <input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(value)} className="size-3 accent-signal" />
            {label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-4 text-muted-foreground">No selection searches every available source.</p>
    </fieldset>
  )
}

function DateFilter({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (value: string) => void; setTo: (value: string) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow text-muted-foreground">Historical year range</legend>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="text-xs text-muted-foreground">From<input type="number" min="1900" max="2026" placeholder="1990" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 h-9 w-full border-b border-border bg-transparent text-sm text-foreground outline-none focus:border-signal" /></label>
        <label className="text-xs text-muted-foreground">To<input type="number" min="1900" max="2026" placeholder="2026" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 h-9 w-full border-b border-border bg-transparent text-sm text-foreground outline-none focus:border-signal" /></label>
      </div>
    </fieldset>
  )
}

function StatusItem({ label, value }: { label: string; value: string }) {
  return <span className="flex items-center gap-2"><span className="eyebrow text-muted-foreground">{label}</span><span className="text-xs font-medium">{value}</span></span>
}

function UnavailablePanel({ unavailable }: { unavailable: string[] }) {
  if (!unavailable.length) return null
  const labels: Record<string, string> = {
    population_attention: 'Population attention chart',
    public_concerns: 'Representative public concern comparison',
    legislative_records: 'Verified legislative progress',
    policy_diffusion: 'Cross-country policy diffusion',
    verified_emotionality: 'Verified HACE / HACE-Deep emotional framing',
    ai_synthesis: 'Bedrock synthesis',
  }
  return (
    <details className="mt-10 border-y border-border py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
        <span className="flex items-center gap-3 text-sm font-semibold"><Database className="size-4 text-muted-foreground" strokeWidth={1.4} /> What is not available yet?</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{unavailable.length} data capabilities</span>
      </summary>
      <div className="mt-5 border-t border-border pt-5">
        <p className="text-sm leading-6 text-muted-foreground">Additional data required.</p>
        <div className="mt-4 flex flex-wrap gap-2">{unavailable.map((item) => <span key={item} className="bg-muted px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{labels[item] ?? item}</span>)}</div>
      </div>
    </details>
  )
}
