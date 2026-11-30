import { useState } from 'react'
import { perspectives, type PerspectiveId } from '@/data/civic'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { FigureNote } from './FigureNote'

export function PerspectiveExplorer() {
  const [selected, setSelected] = useState<PerspectiveId>('citizen')
  const perspective = perspectives.find((item) => item.id === selected) ?? perspectives[0]

  return (
    <div className="mt-14">
      <RadioGroup
        value={selected}
        onValueChange={(value) => setSelected(value as PerspectiveId)}
        className="grid gap-px border-y border-border bg-border sm:grid-cols-3"
        aria-label="Choose a Civic Twin perspective"
      >
        {perspectives.map((item, index) => (
          <Label
            key={item.id}
            htmlFor={`perspective-${item.id}`}
            className={`group flex cursor-pointer items-center gap-4 bg-card px-5 py-5 transition-colors hover:bg-muted ${selected === item.id ? 'text-signal' : ''}`}
          >
            <RadioGroupItem id={`perspective-${item.id}`} value={item.id} className="sr-only" />
            <span className="eyebrow tabular text-muted-foreground">0{index + 1}</span>
            <span className="text-base font-semibold tracking-tight">{item.label}</span>
            <span className={`ml-auto h-px w-8 transition-colors ${selected === item.id ? 'bg-signal' : 'bg-border group-hover:bg-foreground'}`} />
          </Label>
        ))}
      </RadioGroup>

      <div className="grid border-b border-border lg:grid-cols-[1fr_1.2fr]">
        <div className="border-b border-border py-10 lg:border-b-0 lg:border-r lg:pr-12">
          <p className="eyebrow text-signal">{perspective.tagline}</p>
          <h3 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">
            {perspective.question}
          </h3>
          <div className="mt-10 border-l border-signal pl-5">
            <p className="eyebrow text-muted-foreground">Starting concern</p>
            <p className="mt-3 max-w-md text-lg leading-7">“{perspective.concern}”</p>
          </div>
        </div>

        <div className="py-10 lg:pl-12">
          <p className="eyebrow text-muted-foreground">A question becomes a traceable journey</p>
          <ol className="mt-6 divide-y divide-border border-y border-border">
            {perspective.steps.map(([title, detail], index) => (
              <li key={title} className="grid gap-2 py-5 sm:grid-cols-[44px_180px_1fr] sm:items-start">
                <span className="eyebrow tabular text-signal">0{index + 1}</span>
                <span className="text-sm font-semibold">{title}</span>
                <span className="text-sm leading-6 text-muted-foreground">{detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-3">
        {perspective.kpis.map(([label, value, change]) => (
          <div key={label} className="bg-card px-5 py-6">
            <div className="flex items-start justify-between gap-4">
              <span className="tabular text-3xl font-semibold tracking-[-0.04em]">{value}</span>
              {change && <span className="eyebrow text-signal">{change}</span>}
            </div>
            <p className="eyebrow mt-5 text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <FigureNote>Illustrative KPIs only. Select a perspective to inspect how the same public issue changes by audience.</FigureNote>
      <a href={'/demo?role='+selected} className="mt-5 inline-flex border border-border px-5 py-3 text-sm font-medium hover:border-signal">Launch {perspective.label} workspace →</a>
    </div>
  )
}
