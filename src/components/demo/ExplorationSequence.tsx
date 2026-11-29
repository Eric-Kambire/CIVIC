import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Database, ScanSearch, Sparkles } from 'lucide-react'
import { CivicWordmark } from '@/components/civic/CivicWordmark'
import type { DemoRole } from '@/lib/demo-schema'

type ExplorationSequenceProps = {
  visible: boolean
  query: string
  role: DemoRole
}

type SemanticPoint = {
  word: string
  x: number
  y: number
  z: number
  expressionSide: boolean
}

const roleLabels: Record<DemoRole, string> = {
  citizen: 'Citizen',
  government: 'Government',
  industry: 'Industry',
}

const phases = [
  ['Reading the concern', 'The submitted language leaves the sentence and becomes a spatial object.'],
  ['Semantic cloud', 'Related terms gather around the concern before any interpretation is made.'],
  ['3D vector space', 'Each token receives a synthetic position across three latent dimensions.'],
  ['PCA · dominant plane', 'The cloud pauses, then compresses toward its clearest two-dimensional projection.'],
  ['CCA · shared direction', 'Two views align around the structure they have in common.'],
  ['Separating interpretation', 'Expression signals and documentary facts move onto distinct planes.'],
  ['Grounding the answer', 'Only cited records and server-computed metrics enter the workspace.'],
] as const

const phaseTimes = [1_800, 4_000, 6_500, 9_000, 11_500, 13_500]

function hashWord(word: string, index: number) {
  let hash = 2166136261 + index * 101
  for (const char of word) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

function project3d(point: Pick<SemanticPoint, 'x' | 'y' | 'z'>, angle = 0.38) {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const rotatedX = point.x * cosine - point.z * sine
  const rotatedZ = point.x * sine + point.z * cosine
  const tiltedY = point.y * 0.86 - rotatedZ * 0.32
  const depth = 1 + (rotatedZ + 1.4) * 0.13
  return {
    x: 400 + (rotatedX * 205) / depth,
    y: 220 + (tiltedY * 142) / depth,
  }
}

function TokenCloud({ points }: { points: SemanticPoint[] }) {
  return (
    <motion.div className="absolute inset-0 z-10 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 0.7 }} aria-label="Synthetic semantic word cloud">
      <motion.div className="absolute left-1/2 top-1/2 size-[34rem] max-h-[80vw] max-w-[80vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/5 blur-3xl" animate={{ scale: [0.82, 1.08, 0.92], opacity: [0.35, 0.8, 0.45] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
      {points.map((point, index) => {
        const left = 50 + point.x * 32
        const top = 50 + point.y * 30
        const depth = Math.round((point.z + 1) * 3)
        return (
          <motion.span
            key={`${point.word}-${index}`}
            className={`absolute whitespace-nowrap font-mono uppercase tracking-[0.14em] ${point.expressionSide ? 'text-signal' : 'text-foreground'}`}
            style={{ fontSize: `${10 + depth * 1.7}px` }}
            initial={{ left: '50%', top: '50%', opacity: 0, scale: 0.25, filter: 'blur(9px)' }}
            animate={{ left: `${left}%`, top: `${top}%`, opacity: 0.35 + depth * 0.09, scale: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.15 + index * 0.07, duration: 1.05, type: 'spring', stiffness: 42, damping: 13 }}
          >
            {point.word}
          </motion.span>
        )
      })}
      <motion.span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal" animate={{ boxShadow: ['0 0 0 0 color-mix(in oklch, var(--signal) 30%, transparent)', '0 0 0 34px color-mix(in oklch, var(--signal) 0%, transparent)'] }} transition={{ duration: 2.1, repeat: Infinity }} />
      <p className="absolute bottom-6 left-7 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Token proximity is synthetic · cloud is explanatory</p>
    </motion.div>
  )
}

function VectorSpace({ points, flatten = false }: { points: SemanticPoint[]; flatten?: boolean }) {
  const cube = [
    { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 }, { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
    { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 }, { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
  ]
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
  const projectedCube = cube.map((point) => project3d(point))
  const plane = [
    project3d({ x: -1.25, y: -1.05, z: 0 }),
    project3d({ x: 1.25, y: -1.05, z: 0 }),
    project3d({ x: 1.25, y: 1.05, z: 0 }),
    project3d({ x: -1.25, y: 1.05, z: 0 }),
  ]

  return (
    <motion.svg
      viewBox="0 0 800 440"
      className="relative z-10 h-full w-full"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.65 }}
      aria-label={flatten ? 'Synthetic point cloud compressed onto a PCA plane' : 'Synthetic rotating three-dimensional token vector space'}
    >
      <defs>
        <filter id="point-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>

      {flatten && (
        <motion.polygon
          points={plane.map((point) => `${point.x},${point.y}`).join(' ')}
          fill="var(--signal)"
          stroke="var(--signal)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.075 }}
          transition={{ delay: 0.35, duration: 0.8 }}
        />
      )}

      {edges.map(([from, to], index) => (
        <motion.line
          key={`${from}-${to}`}
          x1={projectedCube[from].x}
          y1={projectedCube[from].y}
          x2={projectedCube[to].x}
          y2={projectedCube[to].y}
          stroke="var(--border)"
          strokeDasharray={index > 7 ? '4 7' : undefined}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: flatten ? 0.22 : 0.75 }}
          transition={{ delay: index * 0.025, duration: 0.8 }}
        />
      ))}

      {[
        { label: 'x', point: { x: 1.35, y: 0, z: 0 } },
        { label: 'y', point: { x: 0, y: -1.35, z: 0 } },
        { label: 'z', point: { x: 0, y: 0, z: 1.35 } },
      ].map((axis) => {
        const origin = project3d({ x: 0, y: 0, z: 0 })
        const end = project3d(axis.point)
        return <g key={axis.label}><line x1={origin.x} y1={origin.y} x2={end.x} y2={end.y} stroke="var(--foreground)" strokeOpacity="0.55" /><text x={end.x + 7} y={end.y - 5} fill="var(--foreground)" fontFamily="JetBrains Mono" fontSize="10">{flatten && axis.label !== 'z' ? `PC${axis.label === 'x' ? '1' : '2'}` : axis.label}</text></g>
      })}

      {points.map((point, index) => {
        const start = project3d(point)
        const middle = project3d(point, 0.83)
        const end = project3d({ ...point, z: 0 })
        return (
          <g key={`${point.word}-${index}`}>
            {flatten && <motion.line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="var(--signal)" strokeOpacity="0.16" strokeDasharray="2 5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.35 + index * 0.035, duration: 0.7 }} />}
            <motion.circle cx={start.x} cy={start.y} r="11" fill="var(--signal)" opacity="0.09" filter="url(#point-glow)" />
            <motion.circle
              cx={start.x}
              cy={start.y}
              r={point.expressionSide ? 4.5 : 3.5}
              fill={point.expressionSide ? 'var(--signal)' : 'var(--foreground)'}
              animate={flatten
                ? { x: end.x - start.x, y: end.y - start.y }
                : { x: [0, middle.x - start.x, 0], y: [0, middle.y - start.y, 0] }}
              transition={flatten ? { delay: 0.7 + index * 0.055, duration: 1.15, type: 'spring', stiffness: 44, damping: 12 } : { duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: index * 0.04 }}
            />
            <motion.text
              x={(flatten ? end.x : start.x) + 8}
              y={(flatten ? end.y : start.y) - 8}
              fill="var(--foreground)"
              fontFamily="JetBrains Mono"
              fontSize="9"
              opacity="0.68"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.68 }}
              transition={{ delay: flatten ? 1 + index * 0.045 : 0.35 + index * 0.035, duration: 0.45 }}
            >{point.word}</motion.text>
          </g>
        )
      })}

      <text x="24" y="410" fill="var(--muted-foreground)" fontFamily="JetBrains Mono" fontSize="9" letterSpacing="1.4">{flatten ? 'PCA ILLUSTRATION · z → 0' : 'SYNTHETIC 3D EMBEDDING · CAMERA ORBIT'}</text>
    </motion.svg>
  )
}

function CanonicalAlignment({ points }: { points: SemanticPoint[] }) {
  const samples = points.slice(0, 7)
  return (
    <motion.svg viewBox="0 0 800 440" className="relative z-10 h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} aria-label="Synthetic CCA alignment between expression and evidence views">
      <motion.path d="M90 315 L320 365 L320 115 L90 65 Z" fill="var(--signal)" fillOpacity="0.045" stroke="var(--signal)" strokeOpacity="0.45" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
      <motion.path d="M480 365 L710 315 L710 65 L480 115 Z" fill="var(--foreground)" fillOpacity="0.025" stroke="var(--foreground)" strokeOpacity="0.34" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
      <text x="92" y="48" fill="var(--signal)" fontFamily="JetBrains Mono" fontSize="10" letterSpacing="1.4">EXPRESSION VIEW</text>
      <text x="568" y="48" fill="var(--foreground)" fontFamily="JetBrains Mono" fontSize="10" letterSpacing="1.4">EVIDENCE VIEW</text>
      {samples.map((point, index) => {
        const leftX = 140 + ((point.x + 1) / 2) * 125
        const leftY = 125 + ((point.y + 1) / 2) * 180
        const rightX = 535 + ((point.x + 1) / 2) * 125
        const rightY = 125 + ((point.y + 1) / 2) * 180
        const alignedY = 145 + index * 23
        return (
          <g key={`${point.word}-${index}`}>
            <motion.line x1={leftX} y1={alignedY} x2={rightX} y2={alignedY} stroke="var(--border)" strokeDasharray="3 7" initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 1.45 + index * 0.07, duration: 0.55 }} />
            <motion.circle cx={leftX} cy={leftY} r="4" fill="var(--signal)" animate={{ y: alignedY - leftY }} transition={{ delay: 0.9 + index * 0.07, duration: 1.05, type: 'spring', stiffness: 54, damping: 14 }} />
            <motion.circle cx={rightX} cy={rightY} r="4" fill="var(--foreground)" animate={{ y: alignedY - rightY }} transition={{ delay: 0.9 + index * 0.07, duration: 1.05, type: 'spring', stiffness: 54, damping: 14 }} />
            <motion.text x={leftX + 8} y={leftY - 7} fill="var(--signal)" fontFamily="JetBrains Mono" fontSize="8" animate={{ y: alignedY - leftY }} transition={{ delay: 0.9 + index * 0.07, duration: 1.05 }}>{point.word}</motion.text>
          </g>
        )
      })}
      <motion.line x1="340" y1="235" x2="460" y2="235" stroke="var(--signal)" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.25, duration: 0.8 }} />
      <motion.path d="M452 228 L460 235 L452 242" fill="none" stroke="var(--signal)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} />
      <text x="361" y="218" fill="var(--muted-foreground)" fontFamily="JetBrains Mono" fontSize="9">shared axis</text>
      <text x="24" y="410" fill="var(--muted-foreground)" fontFamily="JetBrains Mono" fontSize="9" letterSpacing="1.4">CCA ILLUSTRATION · PAIRED VIEWS ALIGN</text>
    </motion.svg>
  )
}

function SeparationStage({ points }: { points: SemanticPoint[] }) {
  return (
    <motion.div className="absolute inset-0 z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <motion.div className="absolute inset-y-0 left-1/2 w-px bg-border" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8 }} />
      <div className="absolute left-5 top-5 sm:left-8"><div className="flex items-center gap-2"><Sparkles className="size-4 text-signal" /><span className="eyebrow text-signal">Expression plane</span></div><p className="mt-2 max-w-48 text-xs leading-5 text-muted-foreground">Interpretive signals stay provisional.</p></div>
      <div className="absolute right-5 top-5 text-right sm:right-8"><div className="flex items-center justify-end gap-2"><span className="eyebrow">Evidence plane</span><Database className="size-4" /></div><p className="mt-2 max-w-48 text-xs leading-5 text-muted-foreground">Records, dates and citations stay factual.</p></div>
      {points.map((point, index) => {
        const left = point.expressionSide ? 9 + ((point.x + 1) / 2) * 34 : 57 + ((point.x + 1) / 2) * 34
        const top = 34 + ((point.y + 1) / 2) * 46
        return <motion.span key={`${point.word}-${index}`} className={`absolute whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] sm:text-xs ${point.expressionSide ? 'text-signal' : 'text-foreground'}`} initial={{ left: '50%', top: '52%', opacity: 0 }} animate={{ left: `${left}%`, top: `${top}%`, opacity: 0.88 }} transition={{ delay: 0.28 + index * 0.065, duration: 0.9, type: 'spring', stiffness: 52, damping: 14 }}>{point.word}</motion.span>
      })}
    </motion.div>
  )
}

export function ExplorationSequence({ visible, query, role }: ExplorationSequenceProps) {
  const [phase, setPhase] = useState(0)
  const reducedMotion = useReducedMotion()
  const points = useMemo<SemanticPoint[]>(() => {
    const tokens = query.match(/[\p{L}\p{N}'’-]+/gu)?.slice(0, 14) ?? ['question']
    return tokens.map((word, index) => {
      const hash = hashWord(word, index)
      return {
        word,
        x: ((hash % 200) - 100) / 100,
        y: ((Math.floor(hash / 97) % 200) - 100) / 100,
        z: ((Math.floor(hash / 7_919) % 200) - 100) / 100,
        expressionSide: hash % 3 !== 0,
      }
    })
  }, [query])

  useEffect(() => {
    if (!visible) return
    if (reducedMotion) {
      setPhase(6)
      return
    }
    setPhase(0)
    const timers = phaseTimes.map((time, index) => window.setTimeout(() => setPhase(index + 1), time))
    return () => timers.forEach(window.clearTimeout)
  }, [visible, query, reducedMotion])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="fixed inset-0 z-[100] overflow-hidden bg-background" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.35 }} aria-live="polite" aria-label={`${phases[phase][0]}. ${phases[phase][1]}`}>
          <div className="flex h-16 items-center justify-between border-b border-border px-5 sm:px-8">
            <CivicWordmark height={25} tagline />
            <span className="eyebrow text-muted-foreground">{roleLabels[role]} perspective</span>
          </div>

          <div className="flex h-[calc(100svh-4rem)] w-full flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <AnimatePresence mode="wait">
                <motion.div key={phase} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5 }}>
                  <p className="eyebrow text-signal">0{phase + 1} / 07</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{phases[phase][0]}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{phases[phase][1]}</p>
                </motion.div>
              </AnimatePresence>
              <div className="flex gap-1" aria-hidden="true">{phases.map((_, index) => <motion.span key={index} className="h-1 w-8 sm:w-10" animate={{ backgroundColor: index <= phase ? 'var(--signal)' : 'var(--grid)' }} transition={{ duration: 0.45 }} />)}</div>
            </div>

            <div className="relative mt-6 min-h-0 flex-1 overflow-hidden border-y border-border bg-card">
              <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              <AnimatePresence mode="wait">
                {phase === 0 && <motion.div key="query" className="absolute inset-0 z-10 flex items-center justify-center px-8" initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: 0.88, filter: 'blur(6px)' }} transition={{ duration: 0.8 }}><p className="max-w-4xl text-center text-2xl font-medium leading-tight tracking-tight sm:text-4xl">“{query}”</p></motion.div>}
                {phase === 1 && <TokenCloud key="cloud" points={points} />}
                {phase === 2 && <VectorSpace key="3d" points={points} />}
                {phase === 3 && <VectorSpace key="pca" points={points} flatten />}
                {phase === 4 && <CanonicalAlignment key="cca" points={points} />}
                {phase === 5 && <SeparationStage key="split" points={points} />}
                {phase === 6 && <motion.div key="ground" className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.65 }}><ScanSearch className="size-7 text-signal" /><p className="mt-5 text-2xl font-semibold tracking-tight sm:text-4xl">Validating citations</p><p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Synthetic geometry ends here. The next screen uses only retrieved records and explicit coverage limits.</p><motion.span className="mt-7 h-px w-36 origin-left bg-signal" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.25 }} /></motion.div>}
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4"><p className="font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-muted-foreground">Synthetic geometry for explanation only · not analytical output</p><p className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground sm:block">Retrieved facts remain source-bound</p></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
