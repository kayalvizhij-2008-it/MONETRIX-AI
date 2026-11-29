import { ArrowUpRight, Check, Fingerprint, GitBranch, Layers, Radar, ShieldCheck } from 'lucide-react'

import { BentoCard, Section, SectionHeading } from './shared'

const signals = [
  { label: 'Velocity', value: 86 },
  { label: 'Device', value: 72 },
  { label: 'Sanctions', value: 64 },
  { label: 'Behaviour', value: 91 },
]

function SignalFusion() {
  return (
    <div className="mt-5 grid gap-5 sm:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-2.5">
        {signals.map((signal) => (
          <div key={signal.label} className="flex items-center gap-3">
            <span className="w-20 font-mono text-[10px] uppercase tracking-[0.08em] text-faint">{signal.label}</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-paper/8">
              <div className="h-full rounded-full bg-emerald/70" style={{ width: `${signal.value}%` }} />
            </div>
            <span className="w-6 text-right font-mono text-[10px] text-mute">{signal.value}</span>
          </div>
        ))}
      </div>
      <div className="rounded-[12px] border border-line bg-ink/60 p-3.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Fused risk</p>
        <p className="mt-1 font-mono text-[30px] leading-none text-gold">94</p>
        <p className="mt-1.5 text-[10.5px] text-alert-soft">Critical · 4 signals agree</p>
        <div className="mt-3 border-t border-line pt-2.5">
          <p className="text-[10.5px] leading-4 text-mute">Pass-through behaviour dominates the score.</p>
        </div>
      </div>
    </div>
  )
}

function MuleCluster() {
  return (
    <div className="relative mt-4 h-[132px]">
      <svg viewBox="0 0 260 130" className="h-full w-full" aria-hidden>
        <g stroke="#D7FF5F" strokeOpacity="0.35" strokeDasharray="3 4">
          <line x1="130" y1="62" x2="62" y2="32" />
          <line x1="130" y1="62" x2="198" y2="40" />
          <line x1="130" y1="62" x2="76" y2="100" />
          <line x1="130" y1="62" x2="190" y2="98" />
          <line x1="62" y1="32" x2="198" y2="40" />
        </g>
        <circle cx="130" cy="62" r="24" fill="#FF5C7A" opacity="0.08" />
        <circle cx="130" cy="62" r="13" fill="#0D0C18" stroke="#FF5C7A" />
        <circle cx="130" cy="62" r="5" fill="#FF5C7A" />
        {[
          { x: 62, y: 32 },
          { x: 198, y: 40 },
          { x: 76, y: 100 },
          { x: 190, y: 98 },
        ].map((node, index) => (
          <g key={index}>
            <circle cx={node.x} cy={node.y} r="8" fill="#0D0C18" stroke="#D7FF5F" strokeWidth="1" />
            <circle cx={node.x} cy={node.y} r="3" fill="#D7FF5F" opacity="0.8" />
          </g>
        ))}
      </svg>
      <div className="absolute bottom-0 left-0 rounded border border-line bg-ink/80 px-2 py-1 font-mono text-[9px] text-mute">
        4 linked accounts · shared device
      </div>
    </div>
  )
}

function CorridorTrace() {
  return (
    <div className="mt-5 rounded-[12px] border border-line bg-ink/50 p-3">
      <div className="flex items-center justify-between font-mono text-[9.5px] text-faint">
        <span>ORIGIN</span>
        <span>EXIT</span>
      </div>
      <svg viewBox="0 0 300 64" className="mt-1 w-full" aria-hidden>
        <path d="M8 44 C 70 44, 80 16, 150 16 S 230 46, 292 24" fill="none" stroke="#A78BFA" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />
        {[
          { x: 8, y: 44, c: '#A78BFA' },
          { x: 96, y: 25, c: '#D7FF5F' },
          { x: 150, y: 16, c: '#FF5C7A' },
          { x: 232, y: 36, c: '#D7FF5F' },
          { x: 292, y: 24, c: '#FF5C7A' },
        ].map((node, index) => (
          <circle key={index} cx={node.x} cy={node.y} r="3.4" fill="#0D0C18" stroke={node.c} strokeWidth="1.4" />
        ))}
      </svg>
      <div className="mt-1 flex items-center justify-between font-mono text-[9.5px] text-mute">
        <span>48,500</span>
        <span className="text-faint">→</span>
        <span>24,900</span>
        <span className="text-faint">→</span>
        <span className="text-gold">65,000</span>
      </div>
    </div>
  )
}

export function Capabilities() {
  return (
    <Section id="platform">
      <SectionHeading
        index="01"
        eyebrow="Platform capabilities"
        title={
          <>
            One intelligence layer for the entire
            <span className="text-emerald"> investigation lifecycle</span>
          </>
        }
        description="MONETRIX connects transaction monitoring, behavioural risk, network tracing and casework so an analyst never has to reconstruct a story across five systems."
      />

      <div className="mt-10 grid gap-3 md:grid-cols-6">
        <BentoCard className="md:col-span-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="grid size-8 place-items-center rounded-[8px] border border-emerald/20 bg-emerald/[0.07] text-emerald-bright">
                <Layers className="size-4" aria-hidden />
              </span>
              <h3 className="mt-3.5 text-[15px] font-semibold text-paper">Signal fusion, not alert noise</h3>
              <p className="mt-1.5 max-w-md text-[12.5px] leading-5 text-mute">
                Velocity, device, identity, sanctions and behavioural signals resolve into a single explainable risk
                score with the drivers ranked beneath it.
              </p>
            </div>
            <span className="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-faint sm:block">
              Risk engine
            </span>
          </div>
          <SignalFusion />
        </BentoCard>

        <BentoCard className="md:col-span-2">
          <span className="grid size-8 place-items-center rounded-[8px] border border-alert/20 bg-alert/[0.07] text-alert-soft">
            <Radar className="size-4" aria-hidden />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-paper">Mule network radar</h3>
          <p className="mt-1.5 text-[12.5px] leading-5 text-mute">
            Accounts are scored on behaviour — pass-through ratio, dormancy shifts, shared devices — not just volume.
          </p>
          <MuleCluster />
        </BentoCard>

        <BentoCard className="md:col-span-2">
          <span className="grid size-8 place-items-center rounded-[8px] border border-gold/20 bg-gold/[0.07] text-gold">
            <GitBranch className="size-4" aria-hidden />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-paper">Money-flow tracing</h3>
          <p className="mt-1.5 text-[12.5px] leading-5 text-mute">
            Follow funds hop by hop across institutions, with each edge carrying amount, timing and confidence.
          </p>
          <CorridorTrace />
        </BentoCard>

        <BentoCard className="md:col-span-4">
          <div className="grid gap-6 sm:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="grid size-8 place-items-center rounded-[8px] border border-emerald/20 bg-emerald/[0.07] text-emerald-bright">
                <ShieldCheck className="size-4" aria-hidden />
              </span>
              <h3 className="mt-3.5 text-[15px] font-semibold text-paper">Actions that stay human</h3>
              <p className="mt-1.5 text-[12.5px] leading-5 text-mute">
                Investigators propose holds and restriction requests with evidence attached. A compliance officer must
                approve them — MONETRIX never freezes an account on its own.
              </p>
            </div>
            <div className="rounded-[12px] border border-line bg-ink/55 p-3.5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Proposed action</p>
                <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 font-mono text-[9px] text-gold">
                  Awaiting approval
                </span>
              </div>
              <p className="mt-2 text-[12px] text-paper">Temporary hold · 24 hours</p>
              <p className="mt-0.5 font-mono text-[10px] text-faint">Cedarline Ventures LLC · 48,500</p>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <span className="grid size-5 place-items-center rounded-full bg-emerald text-ink">
                  <Check className="size-3" aria-hidden />
                </span>
                <span className="text-[10px] text-mute">Officer approval required before execution</span>
              </div>
            </div>
          </div>
        </BentoCard>

        <BentoCard className="md:col-span-3">
          <span className="grid size-8 place-items-center rounded-[8px] border border-line bg-paper/[0.04] text-paper/80">
            <Fingerprint className="size-4" aria-hidden />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-paper">Tamper-evident by construction</h3>
          <p className="mt-1.5 text-[12.5px] leading-5 text-mute">
            Every analyst action is chained and hashed so a regulator can verify who did what, and when.
          </p>
          <p className="mt-4 flex items-center gap-2 font-mono text-[10px] text-emerald-bright">
            9c41f0a7be82d31a5f0c7d4419aa82be
            <ArrowUpRight className="size-3" aria-hidden />
          </p>
        </BentoCard>

        <BentoCard className="md:col-span-3">
          <div className="grid h-full gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Evidence, not opinion</p>
              <h3 className="mt-2 text-[15px] font-semibold text-paper">Every score explains itself</h3>
              <p className="mt-1.5 text-[12.5px] leading-5 text-mute">
                Risk drivers show their contribution, the records behind them and the confidence attached.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {['32%', '22%', '18%'].map((value, index) => (
                <div key={value} className="rounded-[8px] border border-line bg-ink/50 px-2 py-2 text-center">
                  <p className="font-mono text-[12px] text-gold">{value}</p>
                  <p className="mt-0.5 text-[8px] uppercase tracking-[0.08em] text-faint">
                    {['pass', 'device', 'age'][index]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </BentoCard>
      </div>
    </Section>
  )
}
