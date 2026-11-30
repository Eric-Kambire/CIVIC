import { useState, type CSSProperties } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { AnimatedUnderline, PresentationControls, Reveal } from '@/components/presentation/ConclusionPresentation'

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
  const motionStyle = { '--conclusion-motion-state': paused ? 'paused' : 'running' } as CSSProperties

  return (
    <main className="min-h-svh bg-background text-foreground" style={motionStyle}>
      <div className="mx-auto flex min-h-svh max-w-[1440px] flex-col px-6 pb-24 pt-7 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between border-b border-border pb-5">
          <Link to="/" className="text-xl font-semibold tracking-[-0.04em]">CIVIC</Link>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 01 / 02</span>
        </header>

        <section className="grid flex-1 content-center gap-9 py-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-10">
          <div className="flex flex-col justify-between gap-8">
            <Reveal>
              <p className="eyebrow text-signal">Civic Twin · Product conclusion</p>
              <h1 className="mt-5 max-w-xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">Public information, made <AnimatedUnderline>legible</AnimatedUnderline>.</h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground">Civic Twin separates signal from noise, aligns evidence across time and makes every interpretation inspectable.</p>
            </Reveal>

            <Reveal delay={0.18} className="border-y border-border">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                {['Collect', 'Denoise', 'Align', 'Compare', 'Cite'].map((step, index) => (
                  <span key={step} className="flex items-center gap-3"><span className={index === 4 ? 'text-signal' : ''}>{step}</span>{index < 4 && <span className="h-px w-5 bg-border" />}</span>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="min-w-0">
            <Reveal delay={0.1}>
              <p className="eyebrow text-muted-foreground">Three questions</p>
              <div className="mt-4 divide-y divide-border border-y border-border">
                {audiences.map(([audience, question, emphasis], index) => {
                  const [before, after = ''] = question.split(emphasis)
                  return (
                    <div key={audience} className="grid gap-2 py-4 sm:grid-cols-[110px_1fr] sm:items-baseline">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">{audience}</span>
                      <p className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{before}<AnimatedUnderline delay={index * 0.55}>{emphasis}</AnimatedUnderline>{after}</p>
                    </div>
                  )
                })}
              </div>
            </Reveal>

            <Reveal delay={0.3} className="mt-7">
              <p className="eyebrow text-muted-foreground">What the product makes possible</p>
              <div className="mt-4 grid gap-px bg-border lg:grid-cols-3">
                {capabilities.map(([number, title, body]) => (
                  <article key={title} className="bg-background px-4 py-5">
                    <span className="font-mono text-[9px] text-signal">{number}</span>
                    <h2 className="mt-3 text-base font-semibold tracking-tight">{title}</h2>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">{body}</p>
                  </article>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.45} className="mt-7 flex justify-end">
              <Link to="/conclusion/end" className="group flex h-12 items-center gap-8 bg-foreground px-5 text-sm font-semibold text-primary-foreground">
                End presentation <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </section>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} backHref="/" backLabel="Back to research" />
    </main>
  )
}
