import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Fingerprint, ScanLine, ShieldCheck } from 'lucide-react'

import { Button } from '../../components/ui/Button'

const capabilityStats = [
  { value: '< 400ms', label: 'Signal to score' },
  { value: '32 nodes', label: 'Trace depth per case' },
  { value: '4 hops', label: 'Layering chain detection' },
  { value: '100%', label: 'Hash-verified actions' },
]

const signalNodes = [
  { id: 'origin', x: 44, y: 150, r: 6.5, color: '#A78BFA', label: 'Horizon Bank', sub: 'Origin · SG', lx: 4, ly: 104, sy: 116, anchor: 'start' },
  { id: 'mule-a', x: 126, y: 84, r: 6.5, color: '#FF5C7A', label: 'Mule 01', sub: '42,000', lx: 126, ly: 44, sy: 56, anchor: 'middle' },
  { id: 'mule-b', x: 132, y: 216, r: 6.5, color: '#FF5C7A', label: 'Mule 02', sub: '31,500', lx: 132, ly: 246, sy: 258, anchor: 'middle' },
  { id: 'hub', x: 222, y: 150, r: 11, color: '#FF5C7A', label: 'Mule hub', sub: 'risk 94', lx: 222, ly: 122, sy: 110, anchor: 'middle' },
  { id: 'vasp', x: 312, y: 84, r: 6.5, color: '#3DDCFF', label: 'Nexa Exchange', sub: 'VASP', lx: 312, ly: 44, sy: 56, anchor: 'middle' },
  { id: 'bank', x: 312, y: 216, r: 6.5, color: '#A78BFA', label: 'Corridor bank', sub: 'HK', lx: 312, ly: 246, sy: 258, anchor: 'middle' },
  { id: 'exit', x: 392, y: 150, r: 8, color: '#D7FF5F', label: 'Exit account', sub: 'High value', lx: 410, ly: 144, sy: 156, anchor: 'start' },
] as const

const signalEdges = [
  { x1: 44, y1: 150, x2: 126, y2: 84, stroke: '#A78BFA', opacity: 0.3 },
  { x1: 44, y1: 150, x2: 132, y2: 216, stroke: '#A78BFA', opacity: 0.3 },
  { x1: 126, y1: 84, x2: 222, y2: 150, stroke: '#FF5C7A', opacity: 0.38, dash: '3 4' },
  { x1: 132, y1: 216, x2: 222, y2: 150, stroke: '#FF5C7A', opacity: 0.38, dash: '3 4' },
  { x1: 222, y1: 150, x2: 312, y2: 84, stroke: '#3DDCFF', opacity: 0.4 },
  { x1: 222, y1: 150, x2: 312, y2: 216, stroke: '#3DDCFF', opacity: 0.4 },
  { x1: 312, y1: 84, x2: 392, y2: 150, stroke: '#D7FF5F', opacity: 0.4 },
  { x1: 312, y1: 216, x2: 392, y2: 150, stroke: '#D7FF5F', opacity: 0.4 },
]

const signalFlows = [
  { x: 302, y: 115, text: '65,000' },
  { x: 302, y: 190, text: '22,400' },
]

/** Flat, static picture of one traced chain. No motion, no depth. */
function SignalMap() {
  return (
    <svg
      viewBox="0 0 500 300"
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-x-0 bottom-[96px] top-[54px] w-full sm:inset-0 sm:h-full"
      role="img"
      aria-label="Static signal graph: funds move from Horizon Bank through two mule accounts into a mule hub, then out through Nexa Exchange and a corridor bank to an exit account."
    >
      <defs>
        <pattern id="hero-signal-grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="rgb(245 244 255 / 0.07)" />
        </pattern>
      </defs>
      <rect width="500" height="300" fill="url(#hero-signal-grid)" />

      {signalEdges.map((edge, index) => (
        <line
          key={index}
          x1={edge.x1}
          y1={edge.y1}
          x2={edge.x2}
          y2={edge.y2}
          stroke={edge.stroke}
          strokeOpacity={edge.opacity}
          strokeWidth="1.1"
          strokeDasharray={edge.dash}
        />
      ))}

      {signalFlows.map((flow) => (
        <text
          key={flow.text}
          x={flow.x}
          y={flow.y}
          textAnchor="middle"
          fontSize="9.5"
          fill="#8C8CA6"
          fontFamily="'JetBrains Mono', monospace"
        >
          {flow.text}
        </text>
      ))}

      <circle cx={222} cy={150} r={25} fill="none" stroke="#FF5C7A" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 5" />

      {signalNodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={node.r + 8} fill={node.color} opacity="0.12" />
          <circle cx={node.x} cy={node.y} r={node.r} fill="#0D0C18" stroke={node.color} strokeWidth="1.4" />
          <circle cx={node.x} cy={node.y} r={node.r * 0.4} fill={node.color} />
          <text
            x={node.lx}
            y={node.ly}
            textAnchor={node.anchor}
            fontSize="11.5"
            fill="#F5F4FF"
            fillOpacity="0.92"
            fontFamily="'JetBrains Mono', monospace"
          >
            {node.label}
          </text>
          <text x={node.lx} y={node.sy} textAnchor={node.anchor} fontSize="9.5" fill="#8C8CA6" fontFamily="'JetBrains Mono', monospace">
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <section className="relative overflow-hidden pt-[104px] sm:pt-[128px]">
      <div aria-hidden className="pointer-events-none absolute inset-0 aurora" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[720px] grid-field opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[linear-gradient(to_bottom,transparent_35%,#07070D_92%)]"
      />

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
          <div className="max-w-[600px]">
            <motion.div {...rise(0.02)}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/[0.03] py-1 pl-1 pr-3 text-[11px] text-mute">
                <span className="rounded-full bg-emerald/15 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-emerald-bright">
                  Platform
                </span>
                Financial crime intelligence, unified
              </span>
            </motion.div>

            <motion.p {...rise(0.08)} className="mt-7 font-mono text-[10.5px] uppercase tracking-[0.26em] text-gold/80">
              Every Transaction. Every Signal. Every Risk.
            </motion.p>

            <motion.h1
              {...rise(0.14)}
              className="mt-4 font-display text-[46px] font-semibold leading-[0.98] tracking-[-0.045em] text-paper sm:text-[64px] lg:text-[68px]"
            >
              See Beyond
              <br />
              <span className="text-gradient">Transactions</span>
              <span className="text-gold">.</span>
            </motion.h1>

            <motion.p {...rise(0.2)} className="mt-6 max-w-[480px] text-[15px] leading-7 text-mute">
              Uncover suspicious financial activity, trace complex money flows and transform fraud signals into
              actionable intelligence.
            </motion.p>

            <motion.div {...rise(0.26)} className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/app" variant="primary" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                Explore Command Centre
              </Button>
              <Button href="#platform" variant="outline" size="lg" iconRight={<ArrowUpRight className="size-4" aria-hidden />}>
                Discover MONETRIX
              </Button>
            </motion.div>

            <motion.div {...rise(0.34)} className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-faint">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald" aria-hidden /> Decision support with officer approval
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Fingerprint className="size-3.5 text-gold/80" aria-hidden /> Tamper-evident audit trail
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ScanLine className="size-3.5 text-mute" aria-hidden /> Explainable risk scoring
              </span>
            </motion.div>
          </div>

          <motion.div {...rise(0.15)} className="relative">
            <div className="relative overflow-hidden rounded-[26px] border border-line-strong bg-[radial-gradient(ellipse_at_50%_30%,#171238_0%,#07070D_70%)] shadow-[0_60px_140px_-60px_rgb(0_0_0/1)]">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="size-1.5 animate-blink rounded-full bg-emerald" />
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mute">Live signal graph</span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Demonstration</span>
              </div>

              <div className="relative h-[360px] sm:h-[420px] lg:h-[452px]">
                <SignalMap />

                <div className="pointer-events-none absolute left-4 top-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Cross-border corridor</p>
                  <p className="mt-1 font-mono text-[11px] text-paper/85">SG → HK → MT</p>
                </div>

                <div className="pointer-events-none absolute right-4 top-4 text-right">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Nodes observed</p>
                  <p className="mt-1 font-mono text-[11px] text-emerald-bright">54 · 41 links</p>
                </div>

                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
                  <div className="rounded-[10px] border border-line bg-ink/80 px-3 py-2 backdrop-blur">
                    <div className="flex items-center gap-3 text-[9.5px] text-mute">
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden className="size-1.5 rounded-full bg-emerald-bright" /> Transaction node
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden className="size-1.5 rounded-full bg-cyan" /> VASP
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden className="size-1.5 rounded-full bg-gold" /> High-value exit
                      </span>
                    </div>
                  </div>
                  <div className="rounded-[10px] border border-alert/25 bg-[#1C0E18]/90 px-3 py-2 backdrop-blur">
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-alert-soft/80">Layering detected</p>
                    <p className="mt-0.5 font-mono text-[11px] text-paper">
                      risk 94 <span className="text-faint">·</span> 4 hops
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-ink/40">
                {[
                  { label: 'Signals today', value: '1,284' },
                  { label: 'Chains traced', value: '312' },
                  { label: 'Cases opened', value: '47' },
                ].map((stat) => (
                  <div key={stat.label} className="px-4 py-3">
                    <p className="font-mono text-[15px] text-paper">{stat.value}</p>
                    <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.1em] text-faint">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          {...rise(0.4)}
          className="mt-14 grid grid-cols-2 gap-y-6 border-y border-line py-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-line"
        >
          {capabilityStats.map((stat) => (
            <div key={stat.label} className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <p className="font-mono text-[19px] tracking-tight text-paper">{stat.value}</p>
              <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-6 text-[10.5px] uppercase tracking-[0.14em] text-faint/80">
          <span>Built for financial crime units</span>
          <span aria-hidden className="hidden size-1 rounded-full bg-line-strong sm:block" />
          <span>Digital banks &amp; PSPs</span>
          <span aria-hidden className="hidden size-1 rounded-full bg-line-strong sm:block" />
          <span>Regulated payment networks</span>
        </div>
      </div>
    </section>
  )
}
