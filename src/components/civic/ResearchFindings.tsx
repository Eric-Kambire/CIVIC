import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Expand, ExternalLink, X } from 'lucide-react'
import { SectionLabel } from '@/components/civic/SectionLabel'
import { researchInsights, type ResearchFigure } from '@/data/researchFindings'
import { cn } from '@/lib/utils'

const researchLinks = [
  ['Scientific paper · 2 pages', '/research/civic-twin-scientific-paper.pdf'],
  ['White Book · 1 page', '/research/civic-twin-white-book.pdf'],
  ['Arousal report · 7 pages', '/research/arousal-report.pdf'],
  ['GitHub', 'https://github.com/Eric-Kambire/CIVIC'],
] as const

// Keep the full empirical collection in researchFindings.ts; curate only the homepage.
const featuredFindings = [
  {
    ...researchInsights[1]!,
    shortTitle: 'Punctuation needs a passport',
    title: 'Apparently, even punctuation needs a passport.',
    finding: 'Among 16–30-word speeches, exclamations appear in 12.79% at the French Senate, 9.54% at the French Assembly and only 0.12% at UK Commons. The US Congress value rounds to zero.',
    matters: 'Political language needs institutional context. Punctuation alone is not a universal measure of emotion.',
  },
  {
    ...researchInsights[2]!,
    shortTitle: 'Same speech, different signal',
    title: 'Same speech. Different signal.',
    finding: 'Native-language and English positive-framing indicators overlap by only 7.3% in the French Assembly, compared with 77.7% in US Congress. This measures indicator agreement, not translation accuracy.',
    matters: 'Preserve the original evidence when comparing political information across languages.',
  },
  {
    ...researchInsights[4]!,
    shortTitle: 'A sudden silence',
    title: 'Did parliament suddenly become quieter?',
    finding: 'Detected audience reactions in the French Assembly fell from 5.98% in 2012 to 0.22% in 2014. The cause is unknown; a recording or extraction change is possible.',
    matters: 'A change in the recorded signal is not proof of a change in political behaviour.',
  },
] as const

export function ResearchFindings() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [zoomedFigure, setZoomedFigure] = useState<ResearchFigure | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const reducedMotion = useReducedMotion()
  const selected = featuredFindings[selectedIndex]

  useEffect(() => {
    if (!zoomedFigure) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setZoomedFigure(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [zoomedFigure])

  const choose = (index: number, focus = false) => {
    const nextIndex = (index + featuredFindings.length) % featuredFindings.length
    setSelectedIndex(nextIndex)
    if (focus) window.requestAnimationFrame(() => tabRefs.current[nextIndex]?.focus())
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = index + 1
    if (event.key === 'ArrowLeft') nextIndex = index - 1
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = featuredFindings.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    choose(nextIndex, true)
  }

  return (
    <section id="research-findings" className="research-presentation border-t border-border bg-card py-5 lg:py-3">
      <div className="research-layout flex w-full flex-col px-6">
        <SectionLabel index="R/03">Research findings</SectionLabel>

        <div className="mt-3 grid shrink-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.65fr)] lg:items-end">
          <div>
            <h2 className="max-w-4xl text-2xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-[clamp(1.45rem,3.8vh,2.5rem)]">
              What parliamentary data taught us about measuring emotion.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-5 text-muted-foreground">
              869,896 development speeches · 372,812 test speeches · Four institutions. Three findings shaped our approach.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-3 gap-y-2 lg:justify-end" aria-label="Research documents">
            {researchLinks.map(([label, href]) => (
              <a
                key={href}
                href={href}
                target={href.startsWith('http') || href.endsWith('.pdf') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noreferrer' : undefined}
                className="eyebrow inline-flex items-center gap-1.5 border-b border-border pb-1 text-muted-foreground transition-colors hover:border-signal hover:text-signal"
              >
                {label}<ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="research-content mt-3 min-h-0 border-y border-border lg:grid lg:flex-1 lg:grid-cols-[190px_minmax(0,1fr)]">
          <div
            className="flex snap-x gap-px overflow-x-auto border-b border-border bg-border lg:block lg:overflow-visible lg:border-b-0 lg:border-r"
            role="tablist"
            aria-label="Three featured empirical research findings"
          >
            {featuredFindings.map((insight, index) => (
              <button
                key={insight.number}
                ref={(node) => { tabRefs.current[index] = node }}
                id={`research-tab-${insight.number}`}
                role="tab"
                aria-selected={selectedIndex === index}
                aria-controls={`research-panel-${insight.number}`}
                tabIndex={selectedIndex === index ? 0 : -1}
                onClick={() => choose(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  'group flex min-w-44 snap-start items-center gap-2 bg-card px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal lg:min-w-0 lg:w-full lg:border-b lg:border-border',
                  selectedIndex === index ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span className={cn('eyebrow tabular', selectedIndex === index ? 'text-signal' : 'text-muted-foreground')}>{String(index + 1).padStart(2, '0')}</span>
                <span className="text-sm font-medium tracking-tight">{insight.shortTitle}</span>
                <span className={cn('ml-auto h-px w-4 transition-all', selectedIndex === index ? 'w-8 bg-signal' : 'bg-border group-hover:bg-foreground')} aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="min-h-0 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={selected.number}
                id={`research-panel-${selected.number}`}
                role="tabpanel"
                aria-labelledby={`research-tab-${selected.number}`}
                initial={reducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: -8 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="research-panel grid min-h-0 min-w-0 gap-4 px-0 py-3 lg:h-full lg:grid-cols-[minmax(220px,0.7fr)_minmax(0,1.3fr)] lg:px-5"
              >
                <div className="flex min-h-0 min-w-0 flex-col">
                  <div className="flex items-center justify-between gap-5">
                    <span className="eyebrow text-signal">Finding {String(selectedIndex + 1).padStart(2, '0')}</span>
                    <span className="eyebrow tabular text-muted-foreground">{String(selectedIndex + 1).padStart(2, '0')}/03</span>
                  </div>
                  <h3 className="mt-2 text-[clamp(1.1rem,3.1vh,1.9rem)] font-semibold leading-[1.08] tracking-[-0.035em]">{selected.title}</h3>
                  <p className="tabular mt-2 text-[clamp(1.5rem,5vh,2.9rem)] font-semibold tracking-[-0.045em] text-signal">{selected.metric}</p>
                  <p className="mt-2 text-[clamp(0.78rem,1.8vh,0.95rem)] leading-[1.4] text-muted-foreground">{selected.finding}</p>

                  <div className="mt-3 border-y border-border py-2">
                    <p className="eyebrow text-muted-foreground">Why it matters</p>
                    <p className="mt-1 text-[clamp(0.78rem,1.8vh,0.95rem)] font-medium leading-[1.4]">{selected.matters}</p>
                  </div>


                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => choose(selectedIndex - 1)}
                      className="eyebrow inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                      aria-label="Previous research finding"
                    >
                      <ChevronLeft className="size-4" /> Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => choose(selectedIndex + 1)}
                      className="eyebrow inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                      aria-label="Next research finding"
                    >
                      Next <ChevronRight className="size-4" />
                    </button>
                  </div>
                </div>

                <div className={cn('research-figures grid min-h-0 min-w-0 gap-3', selected.figures.length > 1 && 'xl:grid-cols-2')}>
                  {selected.figures.map((figure) => (
                    <figure key={figure.src} className="research-figure flex min-h-0 min-w-0 flex-col">
                      <button
                        type="button"
                        onClick={() => setZoomedFigure(figure)}
                        className="group relative block min-h-0 w-full flex-1 overflow-hidden bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                        aria-label={`Enlarge figure: ${figure.alt}`}
                      >
                        <img
                          src={figure.src}
                          alt={figure.alt}
                          className={cn('research-image max-h-[360px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.01]', selected.figures.length > 1 && 'max-h-[330px]')}
                          loading="lazy"
                        />
                        <span className="absolute right-3 top-3 grid size-8 place-items-center bg-card/90 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
                          <Expand className="size-4" />
                        </span>
                      </button>
                      <figcaption className="mt-2 shrink-0 font-mono text-[9px] leading-3 tracking-[0.04em] text-muted-foreground">
                        ※ {figure.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 flex shrink-0 flex-col justify-between gap-2 border-t border-border pt-2 sm:flex-row sm:items-center">
          <p className="max-w-3xl text-xs leading-4 text-muted-foreground">
            These findings shaped Civic Twin: preserve the evidence, understand the context and distinguish recorded signals from real-world change.
          </p>
          <a href="/demo" className="eyebrow inline-flex shrink-0 items-center gap-2 text-signal hover:text-foreground">
            Explore an issue <ChevronRight className="size-4" />
          </a>
        </div>
      </div>

      {typeof document !== 'undefined' && zoomedFigure && createPortal((
        <div
          className="fixed inset-0 z-[400] grid place-items-center bg-foreground/90 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded research figure"
          onMouseDown={(event) => { if (event.currentTarget === event.target) setZoomedFigure(null) }}
        >
          <div className="relative flex max-h-full w-full max-w-6xl flex-col bg-card p-4 sm:p-6">
            <button
              type="button"
              onClick={() => setZoomedFigure(null)}
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center bg-card text-foreground focus-visible:outline-2 focus-visible:outline-signal"
              aria-label="Close enlarged figure"
              autoFocus
            >
              <X className="size-5" />
            </button>
            <img src={zoomedFigure.src} alt={zoomedFigure.alt} className="max-h-[calc(100svh-9rem)] w-full object-contain" />
            <p className="mt-3 pr-12 font-mono text-[9px] leading-4 tracking-[0.06em] text-muted-foreground">※ {zoomedFigure.caption}</p>
          </div>
        </div>
      ), document.body)}
    </section>
  )
}
