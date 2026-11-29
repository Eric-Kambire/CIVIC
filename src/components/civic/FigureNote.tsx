export function FigureNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 max-w-2xl font-mono text-[10px] leading-5 tracking-[0.06em] text-muted-foreground">
      <span className="mr-2 text-signal">※</span>
      {children}
    </p>
  )
}
