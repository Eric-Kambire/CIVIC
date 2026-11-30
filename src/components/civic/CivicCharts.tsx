import { useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { blindSpots, trends } from '@/data/civic'
import { FigureNote } from './FigureNote'

const tooltipStyle = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: '2px',
  boxShadow: 'none',
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: '10px',
}

const tickStyle = {
  fill: 'var(--muted-foreground)',
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: 10,
}

export function TrendChart() {
  return (
    <figure>
      <div className="h-[330px] w-full" aria-label="Issue attention over time">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trends} margin={{ top: 18, right: 8, left: -26, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4" />
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={tickStyle} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={tickStyle} domain={[0, 80]} ticks={[0, 20, 40, 60, 80]} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="transition" name="Energy transition" stroke="var(--chart-3)" strokeWidth={1.2} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="regulatory" name="Regulatory attention" stroke="var(--chart-2)" strokeWidth={1.2} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="affordability" name="Affordability" stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-4">
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="h-px w-5 bg-signal" /> Affordability</span>
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="h-px w-5 bg-chart-2" /> Regulatory</span>
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="h-px w-5 bg-chart-3" /> Transition</span>
      </div>
      <FigureNote>Synthetic illustration only: normalized signals (0–100), not observed trends.</FigureNote>
    </figure>
  )
}

const blindSpotThreshold = 50
const isFlagged = (point: (typeof blindSpots)[number]) =>
  point.concern >= blindSpotThreshold && point.attention < blindSpotThreshold

export function BlindSpotsChart() {
  const [selectedIssue, setSelectedIssue] = useState('Energy affordability')
  const selected = blindSpots.find(point => point.issue === selectedIssue) ?? blindSpots[0]!
  const flagged = blindSpots.filter(isFlagged).sort((a,b) => b.concern - a.concern)
  const remaining = blindSpots.filter(point => !isFlagged(point))
  const left = 55, right = 625, top = 40, bottom = 350
  const x = (value: number) => left + value / 100 * (right - left)
  const y = (value: number) => bottom - value / 100 * (bottom - top)
  const ticks = [0,25,50,75,100]
  return (
    <figure className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
        <div><p className="eyebrow text-muted-foreground">Democratic gap analysis</p><p className="mt-1 text-sm font-medium">Explore issue-level attention</p></div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Illustrative indices · {flagged.length} of {blindSpots.length} flagged</span>
      </div>
      <svg viewBox="0 0 660 410" className="mt-4 h-auto w-full" aria-label="Interactive scatter plot of illustrative public concern growth versus parliamentary attention">
        <rect x={x(50)} y={y(50)} width={x(100)-x(50)} height={y(0)-y(50)} fill="var(--signal)" opacity={0.075} />
        {ticks.map(t=><g key={t} fontFamily="JetBrains Mono, monospace" fontSize="10" fill="var(--muted-foreground)">
          <line x1={x(t)} y1={top} x2={x(t)} y2={bottom} stroke="var(--border)" strokeDasharray={t===50?'4 4':'2 5'} />
          <line x1={left} y1={y(t)} x2={right} y2={y(t)} stroke="var(--border)" strokeDasharray={t===50?'4 4':'2 5'} />
          <text x={x(t)} y={bottom+18} textAnchor="middle">{t}</text><text x={left-12} y={y(t)+3} textAnchor="end">{t}</text>
        </g>)}
        <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke="var(--foreground)" opacity=".55"/>
        <g fontSize="10" fontFamily="JetBrains Mono, monospace" fill="var(--muted-foreground)">
          <text x={left+8} y={top+14}>LOWER CONCERN / HIGHER ATTENTION</text>
          <text x={right-8} y={top+14} textAnchor="end">HIGH CONCERN / HIGH ATTENTION</text>
          <text x={left+8} y={bottom-10}>LOW CONCERN / LOW ATTENTION</text>
          <text x={right-8} y={bottom-10} textAnchor="end" fill="var(--signal)">POTENTIAL BLIND SPOTS</text>
          <text x={(left+right)/2} y={397} textAnchor="middle" fill="var(--foreground)">PUBLIC CONCERN GROWTH →</text>
          <text transform="translate(12 195) rotate(-90)" textAnchor="middle" fill="var(--foreground)">PARLIAMENTARY ATTENTION →</text>
        </g>
        {blindSpots.map(point=>{
          const active=point.issue===selected.issue
          const color=isFlagged(point)?'var(--signal)':'var(--muted-foreground)'
          return <g key={point.issue} role="button" tabIndex={0} aria-label={point.issue+': concern '+point.concern+', attention '+point.attention} aria-pressed={active} onClick={()=>setSelectedIssue(point.issue)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setSelectedIssue(point.issue)}}} className="cursor-pointer outline-none focus-visible:opacity-70">
            <title>{point.issue} · Concern {point.concern} · Attention {point.attention}</title>
            {active&&<circle cx={x(point.concern)} cy={y(point.attention)} r={13} fill="none" stroke={color} strokeWidth={1.4}/>}
            <circle cx={x(point.concern)} cy={y(point.attention)} r={active?6.5:5} fill={color} stroke="var(--background)" strokeWidth={1.5}/>
          </g>
        })}
      </svg>
      <div className="grid gap-px border-y border-border bg-border sm:grid-cols-[1fr_auto_auto]">
        <div className="bg-background px-3 py-3"><p className="eyebrow text-muted-foreground">{isFlagged(selected)?'Flagged for review':'Selected topic'}</p><p className="mt-1 text-base font-semibold">{selected.issue}</p></div>
        <div className="bg-background px-3 py-3"><p className="eyebrow text-muted-foreground">Concern growth</p><p className="mt-1 tabular text-2xl font-semibold">{selected.concern}<span className="text-xs font-normal text-muted-foreground"> / 100</span></p></div>
        <div className="bg-background px-3 py-3"><p className="eyebrow text-muted-foreground">Attention</p><p className="mt-1 tabular text-2xl font-semibold">{selected.attention}<span className="text-xs font-normal text-muted-foreground"> / 100</span></p></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Select topic">
        {[...flagged,...remaining].map(point=><button type="button" key={point.issue} aria-pressed={selected.issue===point.issue} onClick={()=>setSelectedIssue(point.issue)} className={`border px-2.5 py-1.5 text-xs transition-colors ${selected.issue===point.issue?'border-foreground text-foreground':'border-border text-muted-foreground hover:border-foreground'}`}><span className={`mr-1.5 inline-block size-1.5 rounded-full ${isFlagged(point)?'bg-signal':'bg-muted-foreground'}`}/>{point.issue}</button>)}
      </div>
      <FigureNote>Demo data · Flags use illustrative thresholds: concern ≥ 50 and attention &lt; 50. Investigate with representative and aligned source data before drawing conclusions.</FigureNote>
    </figure>
  )
}
