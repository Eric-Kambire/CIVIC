import { useState, type CSSProperties } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AnimatedUnderline, PresentationControls, Reveal, useDirectionalNavigation } from '@/components/presentation/ConclusionPresentation'

export const Route = createFileRoute('/conclusion_/end')({
  head: () => ({
    meta: [
      { title: 'Beyond the leaderboard — Group 29' },
      { name: 'description', content: 'The final reflection from Group 29: systems thinking, collective intelligence and meaningful action.' },
    ],
  }),
  component: BeyondLeaderboard,
})

function BeyondLeaderboard() {
  const [paused, setPaused] = useState(false)
  useDirectionalNavigation({ previous: '/conclusion' })
  const motionStyle = { '--conclusion-motion-state': paused ? 'paused' : 'running' } as CSSProperties

  return (
    <main className="min-h-svh bg-background text-foreground lg:h-svh lg:overflow-hidden" style={motionStyle}>
      <div className="mx-auto flex min-h-svh max-w-[1320px] flex-col px-6 pb-20 pt-6 sm:px-10 lg:h-svh lg:px-14">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <span className="text-lg font-semibold tracking-[-0.04em]">CIVIC</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 02 / 02</span>
        </header>

        <article className="flex flex-1 flex-col justify-center py-6 lg:py-5">
          <Reveal>
            <p className="eyebrow text-signal">Group 29 · Final reflection</p>
            <h1 className="mt-3 text-5xl font-semibold leading-[0.96] tracking-[-0.055em] sm:text-6xl lg:text-[62px]">Beyond the leaderboard.</h1>
          </Reveal>

          <div className="mt-6 max-w-[1120px] space-y-3 text-[clamp(1rem,1.25vw,1.35rem)] leading-[1.3] tracking-[-0.015em] lg:mt-5">
            <Reveal delay={0.12}><p>We enjoyed the challenge. We learned a lot from one another.</p></Reveal>
            <Reveal delay={0.28}><p>We also realized that AI could potentially do our job better by simply annotating data or reverse-engineering the leaderboard with three submissions.</p></Reveal>
            <Reveal delay={0.46}><p className="border-l border-signal pl-5 text-[clamp(1.25rem,1.7vw,1.8rem)] font-semibold leading-[1.18] tracking-[-0.03em]">But we decided to <AnimatedUnderline delay={0.3}>understand the problem</AnimatedUnderline>, rather than simply optimize the score.</p></Reveal>
            <Reveal delay={0.68}><p className="pt-1 font-semibold">Dear fellow competitors,</p></Reveal>
            <Reveal delay={0.84}><p>No matter what you do today, remember that in one or two years, anyone in the world with a <AnimatedUnderline delay={0.65}>$20 AI subscription</AnimatedUnderline> may be able to do the same thing.</p></Reveal>
          </div>

          <Reveal delay={1.15} className="mt-6 border-y border-border py-5 lg:mt-5 lg:py-4">
            <p className="max-w-[1180px] text-3xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-4xl lg:text-[44px]">What matters is our ability to understand complex systems, <AnimatedUnderline delay={1.2}>think together</AnimatedUnderline> and act on what we learn.</p>
          </Reveal>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mt-4">
            <Reveal delay={1.45}><p className="text-[clamp(1.1rem,1.45vw,1.55rem)] font-semibold"><AnimatedUnderline delay={1.6}>Systems thinking.</AnimatedUnderline> Collective intelligence. <AnimatedUnderline delay={2.05}>Meaningful action.</AnimatedUnderline></p></Reveal>
            <Reveal delay={1.65}><p className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl lg:text-[54px]">Thank you.</p></Reveal>
          </div>
        </article>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} />
    </main>
  )
}
