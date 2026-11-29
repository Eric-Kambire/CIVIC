import { useEffect, useRef, useState } from 'react'

const SIZE = 120
const R = 108
const ORIGIN = SIZE
const WEDGES = 5
const WEDGE_ANGLE = 18

function pointAt(angle: number, radius = R) {
  const rad = (angle * Math.PI) / 180
  return {
    x: ORIGIN - radius * Math.cos(rad),
    y: ORIGIN - radius * Math.sin(rad),
  }
}

function wedgePath(start: number, end: number) {
  const a = pointAt(start)
  const b = pointAt(end)
  return `M ${ORIGIN},${ORIGIN} L ${a.x},${a.y} A ${R},${R} 0 0 1 ${b.x},${b.y} Z`
}

function arcPath(start: number, end: number, radius: number) {
  const a = pointAt(start, radius)
  const b = pointAt(end, radius)
  return `M ${a.x},${a.y} A ${radius},${radius} 0 0 1 ${b.x},${b.y}`
}

export function ScrollFan() {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let x = 0
    let v = 0
    let last = performance.now()

    const tick = (now: number) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const target = Math.min(1, Math.max(0, window.scrollY / max))
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now

      if (reduced) {
        x = target
      } else {
        v += (170 * (target - x) - 26 * v) * dt
        x += v * dt
      }

      const next = Math.min(1, Math.max(0, x))
      if (Math.abs(next - progressRef.current) > 0.0005) {
        progressRef.current = next
        setProgress(next)
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const sweep = progress * 90
  const arrowAngle = progress >= 1 ? 0 : progress < 0.25 ? 45 * (1 - progress / 0.25) : 0
  const arrow = pointAt(Math.max(3, sweep), R * 0.62)
  const atEnd = progress > 0.995

  return (
    <button
      type="button"
      className="scroll-fan fixed bottom-0 right-0 z-50 h-[120px] w-[120px] cursor-pointer text-signal focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-signal"
      aria-label={atEnd ? 'Scroll back to top' : `Page scroll ${Math.round(progress * 100)} percent`}
      onClick={() => {
        if (atEnd) window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden="true">
        {Array.from({ length: WEDGES }, (_, i) => {
          const start = i * WEDGE_ANGLE
          const end = Math.min((i + 1) * WEDGE_ANGLE, sweep)
          if (end <= start) return null
          const d = wedgePath(start, end)
          return (
            <g key={i}>
              <defs>
                <clipPath id={`fan-clip-${i}`}>
                  <path d={d} />
                </clipPath>
              </defs>
              <foreignObject x="0" y="0" width="120" height="120" clipPath={`url(#fan-clip-${i})`}>
                <div className="h-full w-full bg-card/40 backdrop-blur-md" />
              </foreignObject>
              <path d={d} fill="currentColor" fillOpacity={0.03 + i * 0.015} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
            </g>
          )
        })}

        <path d={arcPath(0, 90, R)} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 4" />

        <g transform={`translate(${arrow.x} ${arrow.y}) rotate(${-sweep + arrowAngle + (atEnd ? 180 : 0)})`}>
          <path d="M -12 0 H 12 M 7 -5 L 12 0 L 7 5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square" strokeLinejoin="miter" />
        </g>

        <g className="fan-corner-readout">
          <circle cx="110" cy="97" r="1.5" fill="currentColor" />
          <text x="110" y="111" textAnchor="end" fill="currentColor" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="0.08em">
            {String(Math.round(progress * 100)).padStart(2, '0')}
          </text>
        </g>
      </svg>
    </button>
  )
}
