const nodes = [
  [86, 72], [174, 45], [266, 104], [350, 62], [432, 122], [516, 74],
  [114, 174], [214, 148], [300, 210], [392, 180], [486, 222],
  [78, 276], [182, 252], [268, 304], [372, 274], [458, 330], [536, 282],
]

const links = [
  [0, 1], [0, 6], [1, 2], [1, 7], [2, 3], [2, 7], [2, 8], [3, 4], [3, 9],
  [4, 5], [4, 9], [4, 10], [5, 10], [6, 7], [6, 11], [7, 8], [7, 12], [8, 9],
  [8, 13], [9, 10], [9, 14], [10, 15], [10, 16], [11, 12], [12, 13], [13, 14],
  [14, 15], [15, 16],
]

export function TwinField() {
  return (
    <figure className="relative h-full min-h-[430px] overflow-hidden border-l border-border bg-card/60 lg:min-h-[560px]">
      <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Illustrative civic data topology">
        <defs>
          <pattern id="fineGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--grid)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="600" height="400" fill="url(#fineGrid)" />

        <path d="M30 336 C128 260, 166 306, 244 235 S374 92, 570 132" fill="none" stroke="var(--border)" strokeWidth="18" opacity="0.28" />
        <path d="M30 336 C128 260, 166 306, 244 235 S374 92, 570 132" fill="none" stroke="var(--card)" strokeWidth="14" opacity="0.8" />
        <path d="M30 336 C128 260, 166 306, 244 235 S374 92, 570 132" fill="none" stroke="var(--chart-3)" strokeWidth="1" strokeDasharray="3 6" />

        {links.map(([from, to], i) => (
          <line key={i} x1={nodes[from][0]} y1={nodes[from][1]} x2={nodes[to][0]} y2={nodes[to][1]} stroke="var(--border)" strokeWidth="1" />
        ))}

        <circle cx="300" cy="210" r="82" fill="none" stroke="var(--chart-1)" strokeWidth="1" strokeDasharray="3 5" opacity="0.48" />
        <circle cx="300" cy="210" r="54" fill="var(--chart-1)" fillOpacity="0.035" stroke="var(--chart-1)" strokeWidth="1" opacity="0.7" />
        <circle cx="300" cy="210" r="26" fill="var(--chart-1)" fillOpacity="0.08" stroke="var(--chart-1)" strokeWidth="1" />

        {nodes.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={i === 8 ? 4 : 2.5} fill={i === 8 || i === 4 || i === 14 ? 'var(--chart-1)' : 'var(--foreground)'} />
            {(i === 4 || i === 8 || i === 14) && <circle cx={x} cy={y} r="9" fill="none" stroke="var(--chart-1)" strokeWidth="1" opacity="0.45" />}
          </g>
        ))}

        <g fill="var(--muted-foreground)" fontFamily="JetBrains Mono, monospace" fontSize="8" letterSpacing="1">
          <text x="315" y="201">D-08 / CORE</text>
          <text x="440" y="112">S-04</text>
          <text x="472" y="348">S-11</text>
          <text x="48" y="359">TRANSIT FLOW / 04</text>
        </g>
      </svg>

      <div className="eyebrow absolute left-6 top-6 flex items-center gap-2 text-muted-foreground">
        <span className="inline-block size-1.5 bg-signal" /> Live model surface
      </div>
      <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between border-t border-border pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>Layer 03 / service access</span>
        <span className="tabular text-signal">17 nodes · 28 links</span>
      </div>
    </figure>
  )
}
