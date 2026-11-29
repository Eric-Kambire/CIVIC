import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CivicWordmark } from '@/components/civic/CivicWordmark'
import { cn } from '@/lib/utils'

const audiences = [
  ['For citizens', 'A way to be civic: understand, verify and participate.'],
  ['For governments', 'Listen better and investigate what may be missed.'],
  ['For companies', 'Understand change and contribute responsibly to society.'],
] as const

export function CivicLaunchLink({
  className,
  inverse = false,
  children,
}: {
  className?: string
  inverse?: boolean
  children?: ReactNode
}) {
  const [launching, setLaunching] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!launching) return
    const timer = window.setTimeout(() => window.location.assign('/demo'), 5_800)
    return () => window.clearTimeout(timer)
  }, [launching])

  const launch = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (reducedMotion) {
      window.location.assign('/demo')
      return
    }
    setLaunching(true)
  }

  return (
    <>
      <a href="/demo" onClick={launch} className={cn('inline-flex items-center', className)} aria-label="Launch Civic Twin demo">
        {children ?? <CivicWordmark height={25} tagline />}
      </a>
      <AnimatePresence>
        {launching && <CivicLaunchScreen inverse={inverse} />}
      </AnimatePresence>
    </>
  )
}

function CivicLaunchScreen({ inverse }: { inverse: boolean }) {
  return (
    <motion.div
      className={`fixed inset-0 z-[300] flex min-h-svh flex-col overflow-hidden ${inverse ? 'bg-foreground text-primary-foreground' : 'bg-background text-foreground'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      role="status"
      aria-label="Launching Civic Twin"
    >
      <div className="flex h-16 items-center justify-between border-b border-current/10 px-6">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] opacity-45">Civic Twin</span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] opacity-45">Entering evidence workspace</span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
          <CivicWordmark height={88} className="text-current" />
        </motion.div>
        <motion.p className="mt-3 font-mono text-[10px] uppercase tracking-[0.34em] opacity-55" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 0.55, y: 0 }} transition={{ delay: 0.55 }}>
          Communicate to citizens
        </motion.p>

        <div className="mt-12 flex items-start justify-center gap-7 sm:gap-12" aria-label="Communicate, measure, contribute">
          {[
            ['C', 'Communicate'],
            ['M', 'Measure'],
            ['C', 'Contribute'],
          ].map(([letter, label], index) => (
            <motion.div key={label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 + index * 0.18, duration: 0.55 }}>
              <motion.span className="block text-5xl font-semibold tracking-[-0.07em] text-signal sm:text-7xl" animate={{ opacity: [0.25, 1, 0.55] }} transition={{ delay: 1.35 + index * 0.3, duration: 1.25 }}>{letter}</motion.span>
              <span className="mt-3 block font-mono text-[8px] uppercase tracking-[0.14em] opacity-50">{label}</span>
            </motion.div>
          ))}
        </div>

        <motion.div className="mt-9 flex items-center gap-4 font-mono text-[9px] uppercase tracking-[0.14em] opacity-45" initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} transition={{ delay: 1.85 }}>
          <span>Lin’s CCC</span><span className="h-px w-8 bg-current/30" /><span>Concordance = agreement + precision</span>
        </motion.div>

        <motion.p className="mt-3 max-w-lg font-mono text-[8px] uppercase leading-4 tracking-[0.1em] opacity-30" initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} transition={{ delay: 2.05 }}>
          C–M–C is a brand metaphor inspired by concordance—not a computed model score.
        </motion.p>

        <div className="relative mt-12 h-14 w-full max-w-2xl">
          {audiences.map(([audience, promise], index) => (
            <motion.p
              key={audience}
              className="absolute inset-0 text-lg font-medium tracking-tight sm:text-2xl"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -10] }}
              transition={{ delay: 2.15 + index * 1.05, duration: 1.35, times: [0, 0.2, 0.74, 1] }}
            >
              <span className="text-signal">{audience}:</span> {promise}
            </motion.p>
          ))}
        </div>
      </div>

      <div className="h-1 bg-current/10"><motion.div className="h-full origin-left bg-signal" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.65, ease: 'linear' }} /></div>
    </motion.div>
  )
}
