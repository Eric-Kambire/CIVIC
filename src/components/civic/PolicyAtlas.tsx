import { atlas, stages } from '@/data/civic'
import { FigureNote } from './FigureNote'

export function PolicyAtlas() {
  return (
    <figure className="mt-14">
      <div className="overflow-x-auto border-y border-border">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[150px_repeat(4,minmax(100px,1fr))_70px] items-center border-b border-border py-4">
            <span className="eyebrow text-muted-foreground">Country</span>
            {stages.map((stage) => <span key={stage} className="eyebrow text-muted-foreground">{stage}</span>)}
            <span className="eyebrow text-right text-muted-foreground">Year</span>
          </div>
          <div className="divide-y divide-border">
            {atlas.map((item) => (
              <div key={item.country} className="grid grid-cols-[150px_repeat(4,minmax(100px,1fr))_70px] items-center py-4">
                <span className="text-sm font-medium">{item.country}</span>
                {stages.map((stage, index) => (
                  <div key={stage} className="pr-5">
                    <div
                      className={`h-2 ${index < item.stage ? 'bg-foreground' : index === item.stage ? 'bg-signal' : 'bg-grid'}`}
                      title={`${item.country}: ${stage}`}
                    />
                  </div>
                ))}
                <span className="tabular text-right font-mono text-[11px] text-muted-foreground">{item.year}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="size-2 bg-foreground" /> Completed</span>
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="size-2 bg-signal" /> Leading stage</span>
        <span className="eyebrow flex items-center gap-2 text-muted-foreground"><i className="size-2 bg-grid" /> Not reached</span>
      </div>
      <FigureNote>Illustrative diffusion sequence, not a current legal assessment. Dates and stages are demonstration data.</FigureNote>
    </figure>
  )
}
