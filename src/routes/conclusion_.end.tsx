import { useState, type CSSProperties } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { CivicWordmark } from '@/components/civic/CivicWordmark'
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
    <main className="h-dvh overflow-hidden overscroll-none bg-background text-foreground" style={motionStyle}>
      <div className="flex h-dvh w-full flex-col px-4 pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-3 sm:px-8 sm:pt-4 lg:px-12">
        <header className="flex shrink-0 items-center justify-between border-b border-border pb-2.5">
          <Link to="/" aria-label="Civic Twin — Home" className="inline-flex items-center"><CivicWordmark height={25} /></Link>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Conclusion · 02 / 02</span>
        </header>

        <article className="flex min-h-0 flex-1 flex-col justify-center py-2.5 sm:py-3">
          <Reveal>
            <p className="eyebrow text-signal">Group 29 · Final reflection</p>
            <h1 className="mt-1.5 text-[clamp(2.25rem,6vh,3.875rem)] font-semibold leading-[0.94] tracking-[-0.055em]">Beyond the leaderboard.</h1>
          </Reveal>

          <div className="mt-[clamp(0.75rem,1.8vh,1.35rem)] max-w-[1080px] space-y-[clamp(0.65rem,1.35vh,1rem)] text-[clamp(0.75rem,1.85vh,1.25rem)] leading-[1.35] tracking-[-0.015em]">
            <Reveal delay={0.12}><p>We enjoyed the challenge. We learned a lot from one another.</p></Reveal>
            <Reveal delay={0.28}>
              <p>We also realized that AI could potentially do our job better by <AnimatedUnderline delay={0.15}>simply annotating data</AnimatedUnderline> or <AnimatedUnderline delay={0.55}>reverse-engineering the leaderboard</AnimatedUnderline> with three submissions.</p>
            </Reveal>
            <Reveal delay={0.46}><p className="border-l border-signal pl-3 text-[clamp(0.95rem,2.3vh,1.8rem)] font-semibold leading-[1.22] tracking-[-0.03em] sm:pl-5">But we decided to <AnimatedUnderline delay={0.3}>understand the problem</AnimatedUnderline>, rather than simply optimize the score.</p></Reveal>
            <Reveal delay={0.68}><p className="pt-[clamp(0.15rem,0.45vh,0.35rem)] font-semibold">Dear fellow competitors,</p></Reveal>
            <Reveal delay={0.84}>
              <p className="border-l border-signal pl-3 text-[clamp(0.95rem,2.3vh,1.8rem)] font-semibold leading-[1.22] tracking-[-0.03em] sm:pl-5">
                “No matter what you do today, remember that in two to five years at most, anyone in the world with a <span className="text-signal"><AnimatedUnderline delay={0.65}>$20 AI subscription</AnimatedUnderline></span> may be able to do the same thing.”
              </p>
            </Reveal>
          </div>

          <Reveal delay={1.15} className="mt-[clamp(0.75rem,2vh,1.5rem)] border-y border-border py-[clamp(0.65rem,1.5vh,1.2rem)]">
            <p className="max-w-[1280px] text-[clamp(1.25rem,4vh,2.75rem)] font-semibold leading-[1.08] tracking-[-0.04em]">When intelligence becomes accessible, <AnimatedUnderline delay={1.2}>what traits make us valuable?</AnimatedUnderline></p>
          </Reveal>

          <div className="mt-[clamp(0.75rem,1.75vh,1.25rem)] flex flex-row items-end justify-between gap-3">
            <Reveal delay={1.45}><p className="text-[clamp(0.75rem,1.85vh,1.5rem)] font-semibold leading-[1.3]"><AnimatedUnderline delay={1.6}>Systems thinking.</AnimatedUnderline> Collective intelligence. <AnimatedUnderline delay={2.05}>Meaningful action.</AnimatedUnderline></p></Reveal>
            <Reveal delay={1.65}><p className="whitespace-nowrap text-[clamp(1.5rem,5vh,3.375rem)] font-semibold leading-none tracking-[-0.05em]">Thank you.</p></Reveal>
          </div>
        </article>
      </div>
      <PresentationControls paused={paused} onPausedChange={setPaused} />
    </main>
  )
}
