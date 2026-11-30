import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CircleAlert, Database, FileSearch, ShieldCheck } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  democraticGapSources,
  democraticGapTopics,
  type DemocraticGapSeriesPoint,
} from '@/data/democraticGap'

type WindowId = '6m' | '12m' | '24m'

const windows: Array<{ id: WindowId; label: string; points: number }> = [
  { id: '6m', label: '6 months', points: 2 },
  { id: '12m', label: '12 months', points: 4 },
  { id: '24m', label: '24 months', points: 8 },
]

const signalMeta = [
  { key: 'queries' as const, label: 'Opt-in queries', detail: 'Non-representative signal', color: 'var(--chart-3)' },
  { key: 'survey' as const, label: 'Representative survey', detail: 'Public-concern reference', color: 'var(--signal)' },
  { key: 'parliament' as const, label: 'Parliamentary attention', detail: 'Aligned-period record', color: 'var(--foreground)' },
]

function GapTooltip({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ dataKey?: string; value?: number }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="border border-border bg-card px-3 py-3 shadow-sm">
      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <div className="mt-2 space-y-1.5">
        {signalMeta.map((signal) => {
          const item = payload.find((entry) => entry.dataKey === signal.key)
          return <p key={signal.key} className="flex min-w-44 justify-between gap-5 text-xs"><span>{signal.label}</span><span className="tabular font-mono">{item?.value ?? '—'}</span></p>
        })}
      </div>
    </div>
  )
}

export function DemocraticGapAnalysis({query = ''}: {query?: string}) {
  const [topicId, setTopicId] = useState(democraticGapTopics.find(item => query.toLowerCase().includes(item.label.toLowerCase()) || item.id.split('-').some(word => word.length > 3 && query.toLowerCase().includes(word)))?.id ?? democraticGapTopics[0].id)
  const [windowId, setWindowId] = useState<WindowId>('12m')
  const topic = democraticGapTopics.find((item) => item.id === topicId) ?? democraticGapTopics[0]
  const window = windows.find((item) => item.id === windowId) ?? windows[1]
  const series = topic.series.slice(-window.points)
  const latest = series.at(-1) ?? topic.series.at(-1) as DemocraticGapSeriesPoint
  const first = series[0] ?? latest
  const possibleGap = latest.survey - latest.parliament
  const queryChange = latest.queries - first.queries

  const rankedTopics = useMemo(() => democraticGapTopics
    .map((item) => {
      const point = item.series.at(-1) as DemocraticGapSeriesPoint
      return { ...item, possibleGap: point.survey - point.parliament, querySignal: point.queries }
    })
    .sort((a, b) => b.possibleGap - a.possibleGap), [])

  return (
    <motion.section
      className="mt-14 border-y border-border"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      aria-labelledby="democratic-gap-title"
    >
      <header className="grid gap-6 border-b border-border bg-card px-5 py-7 sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <p className="eyebrow text-signal">Government workspace · Democratic Gap Analysis</p>
          <h2 id="democratic-gap-title" className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">What are we failing to hear?</h2>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground">Compare anonymized, opt-in citizen queries and representative surveys with parliamentary attention over aligned periods. Identify potential gaps requiring investigation.</p>
        </div>
        <div className="flex flex-wrap gap-px bg-border" aria-label="Analysis period">
          {windows.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={windowId === item.id}
              onClick={() => setWindowId(item.id)}
              className={`h-9 px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${windowId === item.id ? 'bg-foreground text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid min-w-0 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav className="border-b border-border bg-background lg:border-b-0 lg:border-r" aria-label="Concern topics">
          <div className="px-5 py-5"><p className="eyebrow text-muted-foreground">Potential attention gaps</p></div>
          <div className="divide-y divide-border border-t border-border">
            {rankedTopics.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopicId(item.id)}
                aria-current={topicId === item.id ? 'true' : undefined}
                className={`group grid w-full grid-cols-[28px_1fr_auto] items-center gap-2 px-5 py-4 text-left transition-colors ${topicId === item.id ? 'bg-card' : 'hover:bg-card/70'}`}
              >
                <span className={`font-mono text-[9px] ${topicId === item.id ? 'text-signal' : 'text-muted-foreground'}`}>{String(index + 1).padStart(2, '0')}</span>
                <span className="text-xs font-semibold leading-4">{item.label}</span>
                <span className="tabular font-mono text-[10px] text-muted-foreground">{item.possibleGap > 0 ? `+${item.possibleGap}` : item.possibleGap}</span>
              </button>
            ))}
          </div>
          <p className="px-5 py-5 text-[11px] leading-5 text-muted-foreground">Ranked by survey index minus parliamentary-attention index. Query volume does not determine the ranking.</p>
        </nav>

        <div className="min-w-0 bg-card">
          <div className="grid gap-px bg-border sm:grid-cols-3">
            {signalMeta.map((signal) => (
              <div key={signal.key} className="bg-card px-5 py-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="size-2" style={{ backgroundColor: signal.color }} />
                  <span className="tabular font-mono text-xl font-medium">{latest[signal.key]}</span>
                </div>
                <p className="mt-4 text-xs font-semibold">{signal.label}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">{signal.detail}</p>
              </div>
            ))}
          </div>

          <div className="px-5 py-7 sm:px-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="eyebrow text-muted-foreground">Selected concern</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">{topic.label}</h3>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{topic.question}</p>
              </div>
              <div className="border-l border-signal pl-4 sm:max-w-44">
                <p className="tabular text-3xl font-semibold tracking-tight">{possibleGap > 0 ? `+${possibleGap}` : possibleGap}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">Possible attention gap</p>
              </div>
            </div>

            <div className="mt-7 h-72 w-full" aria-label={`${topic.label} signal comparison chart`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid vertical={false} stroke="var(--grid)" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono', fontSize: 10 }} />
                  <Tooltip content={<GapTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
                  <Line type="monotone" dataKey="queries" stroke="var(--chart-3)" strokeWidth={2} strokeDasharray="4 4" dot={false} activeDot={{ r: 3 }} isAnimationActive />
                  <Line type="monotone" dataKey="survey" stroke="var(--signal)" strokeWidth={2} dot={false} activeDot={{ r: 3 }} isAnimationActive />
                  <Line type="monotone" dataKey="parliament" stroke="var(--foreground)" strokeWidth={2} dot={false} activeDot={{ r: 3 }} isAnimationActive />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid gap-px bg-border sm:grid-cols-2">
              <div className="bg-background px-4 py-4">
                <p className="eyebrow text-muted-foreground">Emerging signal</p>
                <p className="mt-2 text-sm font-semibold">Opt-in query index {queryChange >= 0 ? `rose ${queryChange}` : `fell ${Math.abs(queryChange)}`} points in this view.</p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">This can trigger research, but cannot estimate population prevalence.</p>
              </div>
              <div className="bg-background px-4 py-4">
                <p className="eyebrow text-muted-foreground">Investigation rule</p>
                <p className="mt-2 text-sm font-semibold">Verify survey design, geography, dates and corpus completeness.</p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">Only then assess whether the difference persists across sources.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-background px-5 py-7 sm:px-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-muted-foreground">Source coverage</p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight">Three signals, three different claims.</h3>
          </div>
          <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-signal"><FileSearch className="size-3.5" /> Coverage must be audited</span>
        </div>
        <div className="mt-5 divide-y divide-border border-y border-border">
          {democraticGapSources.map((source, index) => (
            <div key={source.label} className="grid gap-3 py-5 md:grid-cols-[28px_180px_minmax(0,1fr)_180px] md:items-start">
              <span className="font-mono text-[9px] text-signal">0{index + 1}</span>
              <div><p className="text-sm font-semibold">{source.label}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">{source.use}</p></div>
              <p className="text-xs leading-5 text-muted-foreground">{source.scope}</p>
              <p className="flex items-center gap-2 text-xs font-medium"><ShieldCheck className="size-3.5 text-signal" />{source.caveat}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 border-l border-signal pl-4 sm:grid-cols-[auto_1fr] sm:items-start">
          <CircleAlert className="size-4 text-signal" />
          <div>
            <p className="text-sm font-semibold">Interface fixture — not an analytical result.</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">The values demonstrate the comparison workflow only. Platform queries are opt-in and non-representative. A difference is a signal for investigation, never a judgment about government performance, intention or legitimacy.</p>
          </div>
        </div>
        <p className="mt-5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground"><Database className="size-3.5" /> {topic.sourceCoverage}</p>
      </div>
    </motion.section>
  )
}
