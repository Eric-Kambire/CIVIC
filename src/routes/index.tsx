import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BlindSpotsChart, TrendChart } from '@/components/civic/CivicCharts'
import { FigureNote } from '@/components/civic/FigureNote'
import { PerspectiveExplorer } from '@/components/civic/PerspectiveExplorer'
import { PolicyAtlas } from '@/components/civic/PolicyAtlas'
import { CivicProof } from '@/components/civic/CivicProof'
import { ResearchFindings } from '@/components/civic/ResearchFindings'
import { SectionLabel } from '@/components/civic/SectionLabel'
import { TwinField } from '@/components/civic/TwinField'
import { CivicWordmark } from '@/components/civic/CivicWordmark'
import { CivicLaunchLink } from '@/components/civic/CivicLaunch'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { demo, offerings, sectors } from '@/data/civic'

export const Route = createFileRoute('/')({ component: Home })

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
      <path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

const openingLines = [
  "Hi, we're Team 29 from Hi!ckathon 7, on AI and Democracy.",
  "Ahead of the 2027 elections,",
  "parliamentary speeches are one of the main records",
  "of how public issues are debated.",
  "Emotional framing shapes how those issues are discussed.",
  "So our question was:",
  "Can we measure that emotion reliably?",
  "And can we follow how citizens' concerns",
  "become debates, proposals, and real decisions?",
  "One public debate. Three ways to see it.",
]

function OpeningSpeech() {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const final = step === openingLines.length - 1
  useEffect(() => {
    if (reduced || paused || final) return
    const timer = window.setTimeout(() => setStep(i => Math.min(i + 1, openingLines.length - 1)), 4000)
    return () => window.clearTimeout(timer)
  }, [step, reduced, paused, final])
  const headingClass = "text-[clamp(1.7rem,4.1vw,3.8rem)] font-semibold leading-[1.07] tracking-[-0.045em]"
  return <div className="max-w-[760px]">
    <div className="relative grid items-center">
      <div aria-hidden="true" className={'invisible grid select-none ' + headingClass}>
        {openingLines.map(line => <span key={line} className="col-start-1 row-start-1">{line}</span>)}
      </div>
      <div className={'absolute inset-0 flex items-center ' + headingClass}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1 key={step} initial={reduced ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -7 }} transition={{ duration: reduced ? 0 : .25, ease: 'easeInOut' }}>
            {final ? <>One public debate. <span className="text-signal">Three ways to see it.</span></> : openingLines[step]}
          </motion.h1>
        </AnimatePresence>
      </div>
    </div>
    <div className="mt-4 flex items-center gap-4 border-t border-border pt-2 text-xs text-muted-foreground" aria-label="Opening presentation controls">
      <button type="button" disabled={step===0} onClick={()=>setStep(i=>Math.max(0,i-1))} className="hover:text-signal disabled:opacity-30" aria-label="Previous opening phrase">←</button>
      <span className="font-mono tabular">{String(step+1).padStart(2,'0')} / {openingLines.length}</span>
      <button type="button" disabled={final} onClick={()=>setStep(i=>Math.min(openingLines.length-1,i+1))} className="hover:text-signal disabled:opacity-30" aria-label="Next opening phrase">→</button>
      {!reduced&&!final&&<button type="button" onClick={()=>setPaused(v=>!v)} className="hover:text-signal">{paused?'Resume':'Pause'}</button>}
      <button type="button" onClick={()=>{setStep(0);setPaused(false)}} className="hover:text-signal">Replay</button>
    </div>
  </div>
}

function Home() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main.home-snap')
    if (!main) return

    const sections = Array.from(main.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element.tagName === 'SECTION',
    )
    const header = main.querySelector<HTMLElement>(':scope > header')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scrollToSection = (index: number) => {
      const target = sections[Math.max(0, Math.min(index, sections.length - 1))]
      if (!target) return
      const headerHeight = header?.offsetHeight ?? 0
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.repeat ||
        (target instanceof HTMLElement &&
          (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)))
      ) return

      const supportedKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']
      if (!supportedKeys.includes(event.key)) return

      const headerHeight = header?.offsetHeight ?? 0
      let currentIndex = 0
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= headerHeight + 2) currentIndex = index
      })

      let nextIndex = currentIndex
      if (event.key === 'ArrowDown' || event.key === 'PageDown') nextIndex += 1
      if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        const currentTop = sections[currentIndex]?.getBoundingClientRect().top ?? headerHeight
        nextIndex = currentTop < headerHeight - 24 ? currentIndex : currentIndex - 1
      }
      if (event.key === 'Home') nextIndex = 0
      if (event.key === 'End') nextIndex = sections.length - 1

      event.preventDefault()
      scrollToSection(nextIndex)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <main className="home-snap">
      <header className="sticky inset-x-0 top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between px-6">
          <CivicLaunchLink className="flex items-center gap-3" />
          <NavigationMenu className="hidden md:flex" aria-label="Main navigation">
            <NavigationMenuList>
              {[
                ['Research', '#research-findings'],
                ['Perspectives', '#perspectives'],
                ['Blind spots', '#blind-spots'],
                ['Atlas', '#atlas'],
                ['Industry', '#industry'],
              ].map(([label, href]) => (
                <NavigationMenuItem key={href}>
                  <NavigationMenuLink asChild>
                    <a href={href} className={navigationMenuTriggerStyle()}>{label}</a>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <div className="flex items-center gap-5">
            <a href="/paper" className="eyebrow hidden text-muted-foreground transition-colors hover:text-foreground min-[460px]:inline-flex">
              Paper
            </a>
            <Link to="/conclusion" className="eyebrow text-muted-foreground transition-colors hover:text-foreground">
              Conclusion
            </Link>
            <CivicLaunchLink className="eyebrow group flex items-center gap-2 border-b border-foreground pb-1 text-foreground transition-colors hover:border-signal hover:text-signal">
              Launch demo <Arrow />
            </CivicLaunchLink>
          </div>
        </div>
      </header>

      <section id="top" className="hero-grid relative min-h-[calc(100svh-4rem)] border-b border-border">
        <div className="grid min-h-[calc(100svh-4rem)] w-full px-6 lg:grid-cols-[1.06fr_0.94fr]">
          <div className="flex flex-col justify-between gap-4 py-6 pr-0 lg:py-[clamp(1rem,3vh,2.5rem)] lg:pr-10">
            <div>
              <div className="eyebrow mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                <span className="size-1.5 animate-pulse bg-signal" />
                <span>Hi!ckathon #7 · Final 12 / 400 participants · One of 6 awarded finalists</span>
                <span className="text-signal">L'Oréal Best Business Award</span>
              </div>
              <OpeningSpeech />
              <div className="fade-up fade-up-delay-2 mt-4 flex flex-wrap items-center gap-4">
                <CivicLaunchLink className="group inline-flex h-11 items-center gap-6 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-signal">
                  Launch Civic Twin <Arrow />
                </CivicLaunchLink>
                <a href="#research-findings" className="eyebrow border-b border-border pb-1 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">
                  Explore the findings
                </a>
              </div>
            </div>

            <div className="fade-up fade-up-delay-3 mt-2 grid max-w-2xl grid-cols-3 gap-px border-y border-border bg-border">
              {[
                ['For citizens:', 'Be heard.'],
                ['For governments:', 'Listen better.'],
                ['For businesses:', 'Adapt responsibly.'],
              ].map(([audience, promise]) => (
                <div key={audience} className="group bg-background px-2 py-2 sm:px-4 sm:first:pl-0">
                  <p className="eyebrow text-muted-foreground">{audience}</p>
                  <p className="mt-1 text-sm font-semibold tracking-tight text-signal transition-colors group-hover:text-foreground">{promise}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="fade-up fade-up-delay-2 min-h-[280px] lg:min-h-0">
            <TwinField />
          </div>
        </div>
      </section>

      <ResearchFindings />
      <CivicProof />

      <section id="perspectives" className="scroll-mt-16 bg-card py-20">
        <div className="w-full px-6">
          <SectionLabel index="01">Perspectives</SectionLabel>
          <div className="mt-12 grid items-end gap-8 lg:grid-cols-2">
            <h2 className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">
              The same issue asks<br />different questions.
            </h2>
            <p className="max-w-lg text-base leading-7 text-muted-foreground lg:justify-self-end">
              Start with an audience, then follow the concern through debate, policy, and participation without losing its source trail.
            </p>
          </div>
          <PerspectiveExplorer />
        </div>
      </section>

      <section id="blind-spots" className="scroll-mt-16 border-t border-border bg-background py-20">
        <div className="w-full px-6">
          <SectionLabel index="02">Blind spots</SectionLabel>
          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <div>
              <h2 className="max-w-md text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">What are institutions failing to hear?</h2>
              <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
                Compare public concern growth with parliamentary attention. Select a topic to inspect possible gaps in attention.
              </p>
              <div className="mt-10 border-y border-border divide-y divide-border">
                {[
                  ['X axis', 'Growth in public concern'],
                  ['Y axis', 'Parliamentary attention'],
                  ['Signal', 'High concern / low attention'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-4">
                    <span className="eyebrow text-muted-foreground">{label}</span>
                    <span className="text-sm font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <BlindSpotsChart />
          </div>

        </div>
      </section>

      <section id="attention" className="border-t border-border bg-card py-20">
        <div className="w-full px-6">
          <SectionLabel index="02B">Attention timeline</SectionLabel>
          <div className="mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-muted-foreground">Issue signals / 2019–2026</p>
              <h2 className="mt-3 text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">Attention changes over time.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">A timeline helps distinguish a temporary spike from a persistent shift in public and regulatory focus.</p>
          </div>
          <div className="mt-12">
            <TrendChart />
          </div>
        </div>
      </section>

      <section id="atlas" className="scroll-mt-16 border-t border-border bg-card py-20">
        <div className="w-full px-6">
          <SectionLabel index="03">Policy diffusion atlas</SectionLabel>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <h2 className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">See how an idea travels from debate to adoption.</h2>
            <p className="max-w-lg text-base leading-7 text-muted-foreground lg:justify-self-end">Compare the leading stage of a policy across countries while keeping discussion, proposals, legislation, and adoption distinct.</p>
          </div>
          <PolicyAtlas />
        </div>
      </section>

      <section id="industry" className="scroll-mt-16 border-t border-border bg-background py-20">
        <div className="w-full px-6">
          <SectionLabel index="04">Responsible industry</SectionLabel>
          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-20">
            <div>
              <h2 className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">Societal intelligence without political profiling.</h2>
              <div className="mt-12 divide-y divide-border border-y border-border">
                {sectors.map((sector, index) => (
                  <article key={sector.company} className="grid gap-4 py-6 sm:grid-cols-[42px_170px_1fr]">
                    <span className="eyebrow tabular text-signal">0{index + 1}</span>
                    <div>
                      <h3 className="text-base font-semibold">{sector.company}</h3>
                      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.13em] text-muted-foreground">Proposed use case</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{sector.theme}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {sector.topics.map((topic) => <span key={topic} className="bg-secondary px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{topic}</span>)}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <FigureNote>Named companies illustrate potential sector applications only. They are not partners, clients, or endorsements.</FigureNote>
            </div>
            <aside className="border-t border-foreground pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="eyebrow text-signal">Non-negotiable</p>
              <p className="mt-5 text-2xl font-semibold leading-tight tracking-tight">Aggregate signals inform strategy. People never become political products.</p>
              <div className="mt-10 divide-y divide-border border-y border-border">
                {['No personal political profiles', 'No voter manipulation tools', 'No persuasion targeting', 'Visible provenance and uncertainty'].map((item, index) => (
                  <div key={item} className="flex gap-4 py-4">
                    <span className="eyebrow text-signal">0{index + 1}</span>
                    <span className="text-sm leading-5">{item}</span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section id="model" className="border-t border-border bg-card py-20">
        <div className="w-full px-6">
          <SectionLabel index="05">Access model</SectionLabel>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <h2 className="max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">One civic layer, different forms of access.</h2>
            <p className="max-w-lg text-base leading-7 text-muted-foreground lg:justify-self-end">Public value remains visible while institutions, researchers, and professional teams support deeper implementation.</p>
          </div>
          <div className="mt-14 grid gap-px border-y border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {offerings.map(([name, audience, model], index) => (
              <article key={name} className="flex min-h-60 flex-col bg-card px-5 py-6">
                <span className="eyebrow text-signal">0{index + 1}</span>
                <h3 className="mt-8 text-xl font-semibold leading-tight tracking-tight">{name}</h3>
                <p className="mt-4 text-sm leading-5 text-muted-foreground">{audience}</p>
                <p className="eyebrow mt-auto border-t border-border pt-4 text-muted-foreground">{model}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="demo" className="border-t border-border bg-background py-20">
        <div className="w-full px-6">
          <SectionLabel index="06">One issue, three interfaces</SectionLabel>
          <h2 className="mt-12 max-w-3xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">Energy affordability, translated by perspective.</h2>
          <div className="mt-14 overflow-x-auto border-y border-border">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-3 gap-px bg-border">
                {['Citizen', 'Government', 'Industry'].map((label, index) => (
                  <div key={label} className="bg-foreground px-5 py-4 text-primary-foreground">
                    <span className="eyebrow text-signal">0{index + 1}</span>
                    <span className="ml-4 text-sm font-semibold">{label}</span>
                  </div>
                ))}
                {demo.flatMap((row, rowIndex) => row.map((question, columnIndex) => (
                  <div key={`${rowIndex}-${columnIndex}`} className="min-h-32 bg-background px-5 py-6">
                    <p className="eyebrow text-muted-foreground">Prompt 0{rowIndex + 1}</p>
                    <p className="mt-5 text-base font-medium leading-6">{question}</p>
                  </div>
                )))}
              </div>
            </div>
          </div>
          <FigureNote>Example prompts demonstrate how Civic Twin reframes one issue without changing the underlying evidence.</FigureNote>
        </div>
      </section>

      <section id="briefing" className="border-t border-foreground/15 bg-foreground py-20 text-primary-foreground">
        <div className="w-full px-6">
          <SectionLabel index="07" inverse>Project briefing</SectionLabel>
          <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <h2 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl">Build democratic intelligence<br /><span className="text-signal">people can question.</span></h2>
              <p className="mt-7 max-w-lg text-base leading-7 text-white/55">Explore an evidence-first pilot for civic institutions, researchers, public-interest media, or responsible enterprise teams.</p>
            </div>
            <div className="lg:justify-self-end">
              <a href="mailto:briefing@civictwin.example?subject=Civic%20Twin%20briefing" className="group inline-flex h-12 items-center gap-10 rounded-sm bg-signal px-6 text-sm font-medium text-white transition-opacity hover:opacity-85">
                Request a briefing <Arrow />
              </a>
              <p className="mt-4 font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-white/35">Concept enquiry only<br />No implied partnership</p>
            </div>
          </div>
          <footer className="mt-20 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-4 sm:items-center">
            <Link to="/" hash="top" aria-label="Civic Twin — Home" className="inline-flex w-fit items-center text-white">
              <CivicWordmark height={25} />
            </Link>
            <a href="/paper" className="eyebrow text-white/35 transition-colors hover:text-white sm:text-center">Read the research paper</a>
            <Link to="/conclusion" className="eyebrow text-white/35 transition-colors hover:text-white sm:text-center">View conclusion →</Link>
            <p className="eyebrow text-white/35 sm:text-right">Evidence · context · accountability</p>
          </footer>
        </div>
      </section>
    </main>
  )
}
