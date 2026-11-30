import { useEffect, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Expand, Grid2X2, Minimize2, Pause, Play, X } from 'lucide-react'

export function AnimatedUnderline({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <span className="conclusion-underline" style={{ animationDelay: `${delay}s` }}>
      {children}
    </span>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={`conclusion-reveal ${className}`} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  )
}

export function PresentationControls({
  paused,
  onPausedChange,
  backHref = '/conclusion',
  backLabel = 'Back to conclusion',
}: {
  paused: boolean
  onPausedChange: (paused: boolean) => void
  backHref?: '/conclusion' | '/'
  backLabel?: string
}) {
  const [overviewOpen, setOverviewOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    update()
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }

  return (
    <div className="fixed bottom-4 left-4 z-[70] flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-px bg-border shadow-sm">
      <Link to={backHref} className="flex h-10 items-center gap-2 bg-card/95 px-3 font-mono text-[9px] uppercase tracking-[0.1em] backdrop-blur-md hover:bg-background">
        <ArrowLeft className="size-3.5" /> {backLabel}
      </Link>
      <div className="relative">
        {overviewOpen && (
          <nav className="absolute bottom-12 left-0 w-56 border border-border bg-card/95 p-2 shadow-md backdrop-blur-md" aria-label="Presentation overview">
            {[
              ['Research website', '/'],
              ['Scientific paper', '/paper'],
              ['Civic Twin demo', '/demo'],
              ['Product conclusion', '/conclusion'],
              ['Beyond the leaderboard', '/conclusion/end'],
            ].map(([label, href], index) => (
              <Link key={href} to={href} onClick={() => setOverviewOpen(false)} className="grid grid-cols-[24px_1fr] gap-2 border-b border-border px-2 py-3 text-xs last:border-b-0 hover:text-signal">
                <span className="font-mono text-[9px] text-muted-foreground">0{index + 1}</span>{label}
              </Link>
            ))}
          </nav>
        )}
        <button type="button" aria-expanded={overviewOpen} onClick={() => setOverviewOpen((open) => !open)} className="flex h-10 items-center gap-2 bg-card/95 px-3 font-mono text-[9px] uppercase tracking-[0.1em] backdrop-blur-md hover:bg-background">
          {overviewOpen ? <X className="size-3.5" /> : <Grid2X2 className="size-3.5" />} Overview
        </button>
      </div>
      <button type="button" aria-pressed={paused} onClick={() => onPausedChange(!paused)} className="flex h-10 items-center gap-2 bg-card/95 px-3 font-mono text-[9px] uppercase tracking-[0.1em] backdrop-blur-md hover:bg-background">
        {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />} {paused ? 'Resume animation' : 'Pause animation'}
      </button>
      <button type="button" onClick={() => void toggleFullscreen()} className="flex h-10 items-center gap-2 bg-card/95 px-3 font-mono text-[9px] uppercase tracking-[0.1em] backdrop-blur-md hover:bg-background">
        {fullscreen ? <Minimize2 className="size-3.5" /> : <Expand className="size-3.5" />} {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
      </button>
    </div>
  )
}
