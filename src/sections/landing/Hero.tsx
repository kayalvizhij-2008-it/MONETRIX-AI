import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Fingerprint, ScanLine, ShieldCheck } from 'lucide-react'

import { OrbitalCore, Tilt3D } from '../../components/Scene3D'
import { Button } from '../../components/ui/Button'

const capabilityStats = [
  { value: '< 400ms', label: 'Signal to score' },
  { value: '32 nodes', label: 'Trace depth per case' },
  { value: '4 hops', label: 'Layering chain detection' },
  { value: '100%', label: 'Hash-verified actions' },
]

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

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Tilt3D max={6} className="relative">
            <div className="relative overflow-hidden rounded-[26px] border border-line-strong bg-[radial-gradient(ellipse_at_50%_30%,#171238_0%,#07070D_70%)] shadow-[0_60px_140px_-60px_rgb(0_0_0/1)]">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="size-1.5 animate-blink rounded-full bg-emerald" />
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mute">Live signal graph</span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Demonstration</span>
              </div>

              <div className="relative h-[360px] sm:h-[420px] lg:h-[452px]">
                <OrbitalCore className="absolute inset-0 h-full w-full" />
                <p className="sr-only">
                  A rotating three-dimensional signal core: orbital rings carrying transaction nodes around a glowing
                  network sphere, with risk drivers floating at different depths.
                </p>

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
            </Tilt3D>

            <div className="pointer-events-none absolute -left-3 top-1/3 hidden rounded-[10px] border border-line bg-surface/90 px-3 py-2 shadow-xl backdrop-blur xl:block">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-faint">Pass-through</p>
              <p className="font-mono text-[13px] text-gold">96.2%</p>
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
