import { useState, type CSSProperties } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AnimatedUnderline, PresentationControls, Reveal } from '@/components/presentation/ConclusionPresentation'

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
  const motionStyle = { '--conclusion-motion-state': paused ? 'paused' : 'running' } as CSSProperties

  return (
    <main className="min-h-svh bg-background text-foreground lg:h-svh lg:overflow-hidden" style={motionStyle}>
      <div className="mx-auto flex min-h-svh max-w-[1440px] flex-col px-6 pb-24 pt-6 sm:px-10 lg:h-svh lg:px-14 lg:pb-20">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <span className="text-lg font-semibold tracking-[-0.04em]">CIVIC</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 02 / 02</span>
        </header>

        <article className="grid flex-1 content-center gap-x-14 gap-y-5 py-6 lg:grid-cols-[0.72fr_1.28fr] lg:py-5">
          <div className="flex flex-col justify-between gap-8 lg:py-2">
            <Reveal>
              <p className="eyebrow text-signal">Group 29 · Final reflection</p>
              <h1 className="mt-4 text-5xl font-semibold leading-[0.96] tracking-[-0.055em] sm:text-6xl lg:text-[64px]">Beyond the leaderboard.</h1>
            </Reveal>
            <Reveal delay={1.35}>
              <p className="text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl lg:text-[48px] lg:leading-[1.03]">What matters is our ability to understand complex systems, <AnimatedUnderline delay={1.2}>think together</AnimatedUnderline> and act on what we learn.</p>
            </Reveal>
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <div className="space-y-4 text-[clamp(1.05rem,1.35vw,1.55rem)] leading-[1.32] tracking-[-0.018em]">
              <Reveal delay={0.12}><p>We enjoyed the challenge. We learned a lot from one another.</p></Reveal>
              <Reveal delay={0.28}><p>We also realized that AI could potentially do our job better by simply annotating data or reverse-engineering the leaderboard with three submissions.</p></Reveal>
              <Reveal delay={0.46}><p className="border-l border-signal pl-5 text-[clamp(1.35rem,1.9vw,2.1rem)] font-semibold leading-[1.2] tracking-[-0.035em]">But we decided to <AnimatedUnderline delay={0.3}>understand the problem</AnimatedUnderline>, rather than simply optimize the score.</p></Reveal>
              <Reveal delay={0.68}><p className="pt-1 font-semibold">Dear fellow competitors,</p></Reveal>
              <Reveal delay={0.84}><p>No matter what you do today, remember that in one or two years, anyone in the world with a <AnimatedUnderline delay={0.65}>$20 AI subscription</AnimatedUnderline> may be able to do the same thing.</p></Reveal>
              <Reveal delay={1.55}>
                <p className="border-t border-border pt-4 text-[clamp(1.15rem,1.55vw,1.8rem)] font-semibold leading-tight"><AnimatedUnderline delay={1.6}>Systems thinking.</AnimatedUnderline> Collective intelligence. <AnimatedUnderline delay={2.05}>Meaningful action.</AnimatedUnderline></p>
              </Reveal>
              <Reveal delay={1.75}><p className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl lg:text-[56px]">Thank you.</p></Reveal>
            </div>
          </div>
        </article>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} />
    </main>
  )
}
