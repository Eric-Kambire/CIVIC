import { useState, type CSSProperties } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { AnimatedUnderline, PresentationControls, Reveal, useDirectionalNavigation } from '@/components/presentation/ConclusionPresentation'

export const Route = createFileRoute('/conclusion')({
  head: () => ({
    meta: [
      { title: 'Civic Twin — Product conclusion' },
      { name: 'description', content: 'Civic Twin turns public information into evidence that citizens, governments and companies can inspect.' },
    ],
  }),
  component: ProductConclusion,
})

const audiences = [
  ['Citizens', 'Is my voice being heard?', 'voice'],
  ['Governments', 'What are we failing to hear?', 'hear'],
  ['Companies', 'What is changing around my business?', 'changing'],
] as const

const capabilities = [
  ['01', 'Topic tracking', 'Follow how public concerns, parliamentary attention and policy responses change over time.'],
  ['02', 'Democratic Gap Analysis', 'Compare representative concern with institutional attention and flag differences for investigation.'],
  ['03', 'Civic Proof', 'An independent enterprise opportunity for traceability, provenance and audit of AI-generated content.'],
] as const

function ProductConclusion() {
  const [paused, setPaused] = useState(false)
  useDirectionalNavigation({ previous: '/demo', next: '/conclusion/end' })
  const motionStyle = { '--conclusion-motion-state': paused ? 'paused' : 'running' } as CSSProperties

  return (
    <main className="h-svh overflow-hidden bg-background text-foreground" style={motionStyle}>
      <div className="mx-auto flex h-svh max-w-[1320px] flex-col px-4 pb-14 pt-3 sm:px-8 sm:pt-4 lg:px-12">
        <header className="flex shrink-0 items-center justify-between border-b border-border pb-2.5">
          <Link to="/" className="text-xl font-semibold tracking-[-0.04em]">CIVIC</Link>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 01 / 02</span>
        </header>

        <section className="flex min-h-0 flex-1 flex-col justify-center py-2.5 sm:py-3">
          <Reveal>
            <div className="grid gap-2 border-b border-border pb-3 sm:grid-cols-[1fr_0.72fr] sm:items-end sm:gap-5">
              <div>
                <p className="eyebrow text-signal">Civic Twin · Product conclusion</p>
                <h1 className="mt-2 max-w-3xl text-[clamp(2rem,6.2vh,4.25rem)] font-semibold leading-[0.94] tracking-[-0.055em]">Public information, made <AnimatedUnderline>legible</AnimatedUnderline>.</h1>
              </div>
              <p className="max-w-xl text-[clamp(0.72rem,1.7vh,1rem)] leading-[1.45] text-muted-foreground sm:pb-0.5">Civic Twin separates signal from noise, aligns evidence across time and makes every interpretation inspectable.</p>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="mt-3 sm:mt-4">
              <p className="eyebrow text-muted-foreground">Three questions</p>
              <div className="mt-1.5 divide-y divide-border border-y border-border">
                {audiences.map(([audience, question, emphasis], index) => {
                  const [before, after = ''] = question.split(emphasis)
                  return (
                    <div key={audience} className="grid grid-cols-[72px_1fr] items-baseline gap-2 py-[clamp(0.3rem,0.75vh,0.7rem)] sm:grid-cols-[120px_1fr]">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">{audience}</span>
                      <p className="text-[clamp(0.9rem,2.7vh,1.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{before}<AnimatedUnderline delay={index * 0.55}>{emphasis}</AnimatedUnderline>{after}</p>
                    </div>
                  )
                })}
              </div>
          </Reveal>

          <Reveal delay={0.22} className="mt-3 sm:mt-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-border py-2 font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground sm:gap-x-3 sm:text-[9px]">
              <span className="mr-2 text-foreground">Information-denoising pipeline</span>
              {['Collect', 'Denoise', 'Align', 'Compare', 'Cite'].map((step, index) => (
                <span key={step} className="flex items-center gap-3"><span className={index === 4 ? 'text-signal' : ''}>{step}</span>{index < 4 && <span className="h-px w-5 bg-border" />}</span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.3} className="mt-3 sm:mt-4">
            <div className="flex items-end justify-between gap-5">
              <p className="eyebrow text-muted-foreground">What the product makes possible</p>
              <Link to="/conclusion/end" className="group hidden items-center gap-5 text-xs font-semibold sm:flex">End presentation <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
              <div className="mt-1.5 grid grid-cols-3 gap-px bg-border sm:mt-2">
                {capabilities.map(([number, title, body]) => (
                  <article key={title} className="bg-background px-2 py-2 sm:px-3 sm:py-3">
                    <span className="font-mono text-[9px] text-signal">{number}</span>
                    <h2 className="mt-1 text-[clamp(0.68rem,1.65vh,1rem)] font-semibold leading-tight tracking-tight">{title}</h2>
                    <p className="mt-1 text-[clamp(0.55rem,1.25vh,0.75rem)] leading-[1.35] text-muted-foreground">{body}</p>
                  </article>
                ))}
              </div>
          </Reveal>
        </section>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} backHref="/" backLabel="Back to research" />
    </main>
  )
}
