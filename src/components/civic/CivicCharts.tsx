import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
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
      <div className="h-[330px] w-full" aria-label="Illustrative issue attention over time">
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
      <FigureNote>Illustrative normalized signals (0–100), designed to show changes in relative attention rather than real-world measurements.</FigureNote>
    </figure>
  )
}

function BlindSpotTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: (typeof blindSpots)[number] }> }) {
  if (!active || !payload?.[0]) return null
  const point = payload[0].payload

  return (
    <div style={tooltipStyle} className="px-3 py-2">
      <p className="font-medium text-foreground">{point.issue}</p>
      <p className="mt-1 text-muted-foreground">Concern growth: {point.concern}</p>
      <p className="text-muted-foreground">Parliamentary attention: {point.attention}</p>
    </div>
  )
}

export function BlindSpotsChart() {
  return (
    <figure>
      <div className="h-[390px] w-full" aria-label="Illustrative public concern and parliamentary attention comparison">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 16, right: 12, left: -20, bottom: 8 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="2 4" />
            <XAxis type="number" dataKey="concern" name="Concern growth" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} axisLine={false} tickLine={false} tick={tickStyle} dy={8} />
            <YAxis type="number" dataKey="attention" name="Parliamentary attention" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} axisLine={false} tickLine={false} tick={tickStyle} />
            <ReferenceLine x={50} stroke="var(--border)" strokeDasharray="3 3" />
            <ReferenceLine y={50} stroke="var(--border)" strokeDasharray="3 3" />
            <Tooltip content={<BlindSpotTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
            <Scatter data={blindSpots} fill="var(--chart-1)" isAnimationActive={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
        <span className="eyebrow text-muted-foreground">Public concern growth →</span>
        <span className="eyebrow text-signal">Low attention / high concern = inspect</span>
      </div>
      <FigureNote>Illustrative comparison only. A mismatch is flagged for investigation; it is not a judgment of intent or institutional performance.</FigureNote>
    </figure>
  )
}
