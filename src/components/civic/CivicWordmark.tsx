import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const TIMELINE = {
  duration: 2.9,
  times: [0, 0.34, 0.52, 0.74, 1],
  ease: 'easeInOut' as const,
  repeat: Infinity,
  repeatDelay: 4.2,
}

type WordmarkStroke = { id: string; d: string; delay: number; shift?: number[]; fade?: number[] }

const STROKES: WordmarkStroke[] = [
  { id: 'c1', d: 'M42 14C26 14 16 22 16 31C16 40 26 48 42 48', delay: 0, shift: [0, 0, -7, -7, 0], fade: [1, 1, 0.16, 0.16, 1] },
  { id: 'i1', d: 'M64 14V48', delay: 0.07, shift: [0, 0, 14, 14, 0] },
  { id: 'v', d: 'M78 14L96 48L114 14', delay: 0.14 },
  { id: 'i2', d: 'M128 14V48', delay: 0.21, shift: [0, 0, -14, -14, 0] },
  { id: 'c2', d: 'M176 14C160 14 150 22 150 31C150 40 160 48 176 48', delay: 0.28, shift: [0, 0, 7, 7, 0], fade: [1, 1, 0.16, 0.16, 1] },
]

export function CivicWordmark({ className, height = 26, tagline = false }: { className?: string; height?: number; tagline?: boolean }) {
  const reducedMotion = useReducedMotion()
  return (
    <span className={cn('inline-flex items-center gap-3 [perspective:600px]', className)} role="img" aria-label="Civic — communicate to citizens">
      <motion.span
        className="block"
        style={{ transformStyle: 'preserve-3d' }}
        initial={{ rotateY: 0, rotateX: 0 }}
        animate={reducedMotion ? undefined : { rotateY: [0, 0, -16, -16, 0], rotateX: [0, 0, 7, 7, 0] }}
        transition={TIMELINE}
      >
        <svg viewBox="0 0 192 62" style={{ height }} className="w-auto" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
          {STROKES.map((stroke) => (
            <motion.g
              key={stroke.id}
              animate={!reducedMotion && stroke.shift ? { x: stroke.shift, opacity: stroke.fade ?? 1 } : undefined}
              transition={TIMELINE}
            >
              <motion.path
                d={stroke.d}
                initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0 : 0.55, delay: reducedMotion ? 0 : stroke.delay, ease: 'easeInOut' }}
              />
            </motion.g>
          ))}
        </svg>
      </motion.span>
      {tagline && <span className="hidden font-mono text-[8px] uppercase leading-3 tracking-[0.15em] text-muted-foreground lg:block">Communicate<br />to citizens</span>}
    </span>
  )
}
