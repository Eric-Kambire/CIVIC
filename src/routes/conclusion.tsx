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
    <main className="min-h-svh bg-background text-foreground" style={motionStyle}>
      <div className="mx-auto flex min-h-svh max-w-[1320px] flex-col px-6 pb-20 pt-6 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <Link to="/" className="text-xl font-semibold tracking-[-0.04em]">CIVIC</Link>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 01 / 02</span>
        </header>

        <section className="flex flex-1 flex-col justify-center py-7 lg:py-8">
          <Reveal>
            <div className="grid gap-5 border-b border-border pb-6 lg:grid-cols-[1fr_0.72fr] lg:items-end">
              <div>
                <p className="eyebrow text-signal">Civic Twin · Product conclusion</p>
                <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-[68px]">Public information, made <AnimatedUnderline>legible</AnimatedUnderline>.</h1>
              </div>
              <p className="max-w-xl text-base leading-7 text-muted-foreground lg:pb-1">Civic Twin separates signal from noise, aligns evidence across time and makes every interpretation inspectable.</p>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="mt-6">
              <p className="eyebrow text-muted-foreground">Three questions</p>
              <div className="mt-3 divide-y divide-border border-y border-border">
                {audiences.map(([audience, question, emphasis], index) => {
                  const [before, after = ''] = question.split(emphasis)
                  return (
                    <div key={audience} className="grid gap-2 py-3 sm:grid-cols-[120px_1fr] sm:items-baseline">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">{audience}</span>
                      <p className="text-xl font-semibold tracking-[-0.035em] sm:text-2xl lg:text-[28px]">{before}<AnimatedUnderline delay={index * 0.55}>{emphasis}</AnimatedUnderline>{after}</p>
                    </div>
                  )
                })}
              </div>
          </Reveal>

          <Reveal delay={0.22} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-border py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
              <span className="mr-2 text-foreground">Information-denoising pipeline</span>
              {['Collect', 'Denoise', 'Align', 'Compare', 'Cite'].map((step, index) => (
                <span key={step} className="flex items-center gap-3"><span className={index === 4 ? 'text-signal' : ''}>{step}</span>{index < 4 && <span className="h-px w-5 bg-border" />}</span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.3} className="mt-6">
            <div className="flex items-end justify-between gap-5">
              <p className="eyebrow text-muted-foreground">What the product makes possible</p>
              <Link to="/conclusion/end" className="group hidden items-center gap-5 text-xs font-semibold sm:flex">End presentation <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
              <div className="mt-3 grid gap-px bg-border lg:grid-cols-3">
                {capabilities.map(([number, title, body]) => (
                  <article key={title} className="bg-background px-4 py-4">
                    <span className="font-mono text-[9px] text-signal">{number}</span>
                    <h2 className="mt-3 text-base font-semibold tracking-tight">{title}</h2>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{body}</p>
                  </article>
                ))}
              </div>
            <Link to="/conclusion/end" className="mt-5 flex h-11 items-center justify-between bg-foreground px-4 text-sm font-semibold text-primary-foreground sm:hidden">End presentation <ArrowRight className="size-4" /></Link>
          </Reveal>
        </section>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} backHref="/" backLabel="Back to research" />
    </main>
  )
}
