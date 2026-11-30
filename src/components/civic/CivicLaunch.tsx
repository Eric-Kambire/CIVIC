import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from '@tanstack/react-router'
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
  const navigate = useNavigate()

  const enterDemo = useCallback(() => {
    void navigate({ to: '/demo', replace: true }).catch(() => {
      window.location.replace('/demo')
    })
    window.setTimeout(() => {
      if (window.location.pathname !== '/demo') window.location.replace('/demo')
    }, 700)
  }, [navigate])

  useEffect(() => {
    if (!launching) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(enterDemo, 6_650)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previousOverflow
    }
  }, [enterDemo, launching])

  const launch = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (reducedMotion) {
      enterDemo()
      return
    }
    setLaunching(true)
  }

  return (
    <>
      <a href="/demo" onClick={launch} className={cn('inline-flex items-center', className)} aria-label="Launch Civic Twin demo">
        {children ?? <CivicWordmark height={25} tagline />}
      </a>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {launching && <CivicLaunchScreen inverse={inverse} />}
        </AnimatePresence>,
        document.body,
      )}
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

        <div className="mt-12 grid w-full max-w-4xl grid-cols-3 gap-2 sm:gap-8" aria-label="Communicate, measure, contribute">
          {[
            ['C', 'ommunicate'],
            ['M', 'easure'],
            ['C', 'ontribute'],
          ].map(([initial, remainder], index) => (
            <motion.div
              key={remainder}
              className="flex min-w-0 items-baseline justify-center whitespace-nowrap"
              initial={{ opacity: 0, y: 20, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1.25 + index * 0.34, duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                className="text-4xl font-semibold tracking-[-0.07em] text-signal sm:text-6xl"
                initial={{ color: 'var(--foreground)' }}
                animate={{ color: 'var(--signal)' }}
                transition={{ delay: 1.7 + index * 0.34, duration: 0.75 }}
              >
                {initial}
              </motion.span>
              <span className="text-[11px] font-medium tracking-[-0.02em] min-[430px]:text-sm sm:text-xl">{remainder}</span>
            </motion.div>
          ))}
        </div>

        <motion.div className="mt-10 flex items-center gap-4 font-mono text-[9px] uppercase tracking-[0.14em] opacity-65" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 0.65, y: 0 }} transition={{ delay: 2.45, duration: 0.7 }}>
          <span>Lin’s CCC</span><motion.span className="h-px w-9 origin-left bg-current/40" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 2.7, duration: 0.8 }} /><span>Concordance = agreement + precision</span>
        </motion.div>

        <div className="relative mt-12 h-14 w-full max-w-2xl">
          {audiences.map(([audience, promise], index) => (
            <motion.p
              key={audience}
              className="absolute inset-0 text-lg font-medium tracking-tight sm:text-2xl"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -10] }}
              transition={{ delay: 2.95 + index * 1.12, duration: 1.55, times: [0, 0.22, 0.75, 1] }}
            >
              <span className="text-signal">{audience}:</span> {promise}
            </motion.p>
          ))}
        </div>

        <motion.a
          href="/demo"
          className="eyebrow mt-7 border-b border-current/25 pb-1 text-muted-foreground transition-colors hover:border-signal hover:text-signal"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 5.8, duration: 0.45 }}
        >
          Enter workspace →
        </motion.a>
      </div>

      <div className="h-1 bg-current/10"><motion.div className="h-full origin-left bg-signal" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 6.65, ease: 'linear' }} /></div>
    </motion.div>
  )
}
