import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Expand, Grid2X2, Minimize2, Pause, Play, X } from 'lucide-react'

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

type PresentationPath = '/' | '/demo' | '/conclusion' | '/conclusion/end'

export function useDirectionalNavigation({ previous, next }: { previous?: PresentationPath; next?: PresentationPath }) {
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (target?.matches('input, textarea, select, [contenteditable="true"]')) return
      const destination = event.key === 'ArrowLeft' ? previous : event.key === 'ArrowRight' ? next : undefined
      if (!destination) return
      event.preventDefault()
      void navigate({ to: destination })
    }
    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true })
  }, [navigate, next, previous])
}

export function PresentationControls({
  paused,
  onPausedChange,
  backHref = '/conclusion',
  backLabel = 'Back to conclusion',
  nextHref,
  nextLabel = 'Final page',
}: {
  paused: boolean
  onPausedChange: (paused: boolean) => void
  backHref?: '/conclusion' | '/'
  backLabel?: string
  nextHref?: '/conclusion/end'
  nextLabel?: string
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
    <footer className="fixed inset-x-0 bottom-0 z-[70] h-[calc(3.5rem+env(safe-area-inset-bottom))] border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center px-3 sm:px-6 lg:px-14">
        <Link to={backHref} className="flex h-full items-center gap-2 border-r border-border px-3 font-mono text-[9px] uppercase tracking-[0.1em] hover:bg-background sm:px-4">
          <ArrowLeft className="size-3.5" /> <span className="hidden sm:inline">{backLabel}</span>
        </Link>
        <div className="relative h-full">
        {overviewOpen && (
          <nav className="absolute bottom-16 left-0 w-56 border border-border bg-card/95 p-2 shadow-md backdrop-blur-md" aria-label="Presentation overview">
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
          <button type="button" aria-expanded={overviewOpen} onClick={() => setOverviewOpen((open) => !open)} className="flex h-full items-center gap-2 border-r border-border px-3 font-mono text-[9px] uppercase tracking-[0.1em] hover:bg-background sm:px-4">
            {overviewOpen ? <X className="size-3.5" /> : <Grid2X2 className="size-3.5" />} <span className="hidden sm:inline">Overview</span>
          </button>
        </div>
        <button type="button" aria-pressed={paused} onClick={() => onPausedChange(!paused)} className="flex h-full items-center gap-2 border-r border-border px-3 font-mono text-[9px] uppercase tracking-[0.1em] hover:bg-background sm:px-4">
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />} <span className="hidden sm:inline">{paused ? 'Resume animation' : 'Pause animation'}</span>
        </button>
        <button type="button" onClick={() => void toggleFullscreen()} className="flex h-full items-center gap-2 border-r border-border px-3 font-mono text-[9px] uppercase tracking-[0.1em] hover:bg-background sm:px-4">
          {fullscreen ? <Minimize2 className="size-3.5" /> : <Expand className="size-3.5" />} <span className="hidden sm:inline">{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span>
        </button>
        <span className={`${nextHref ? 'hidden' : 'ml-auto hidden md:block'} font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground`}>← previous · next →</span>
        {nextHref && (
          <Link to={nextHref} className="ml-auto flex h-full items-center gap-3 bg-foreground px-4 font-mono text-[9px] uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-signal sm:px-6">
            {nextLabel} <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
    </footer>
  )
}
