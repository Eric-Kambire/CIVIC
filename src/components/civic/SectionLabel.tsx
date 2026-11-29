type SectionLabelProps = {
  index: string
  children: React.ReactNode
  inverse?: boolean
}

export function SectionLabel({ index, children, inverse = false }: SectionLabelProps) {
  return (
    <div className="eyebrow flex items-center gap-3" aria-label={`Section ${index}: ${String(children)}`}>
      <span className="text-signal">{index}</span>
      <span className={`h-px w-8 ${inverse ? 'bg-white/30' : 'bg-border'}`} />
      <span className={inverse ? 'text-white/60' : 'text-muted-foreground'}>{children}</span>
    </div>
  )
}
