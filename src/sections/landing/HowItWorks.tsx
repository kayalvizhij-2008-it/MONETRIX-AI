import { ArrowRight } from 'lucide-react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Reveal } from '../../components/Reveal'
import { Section, SectionHeading } from './shared'

const steps = [
  {
    number: '01',
    title: 'Ingest the financial record',
    copy: 'Transactions, accounts, devices, KYC attributes and victim complaints are normalised into a single investigative timeline.',
    meta: 'Existing bank and payment feeds remain the source of truth.',
  },
  {
    number: '02',
    title: 'Detect and trace simultaneously',
    copy: 'Risk models score each event while the tracing engine follows value across hops, institutions and jurisdictions.',
    meta: 'Signals are never presented without the records behind them.',
  },
  {
    number: '03',
    title: 'Produce defensible action',
    copy: 'Analysts receive a ranked, evidence-backed case file and propose proportionate action for a compliance officer to approve.',
    meta: 'Officer approval, audit trail and regulator-ready history included.',
  },
]

const logLines = [
  { time: '10:31:47', text: 'transaction.flagged', detail: 'TXN-9F21C4 · risk 94', tone: 'alert' },
  { time: '10:31:48', text: 'trace.expanded', detail: '4 hops · 32 nodes', tone: 'default' },
  { time: '10:32:04', text: 'signal.fused', detail: 'pass-through 96%', tone: 'default' },
  { time: '10:32:11', text: 'evidence.attached', detail: 'GRAPH-8841', tone: 'gold' },
  { time: '10:34:12', text: 'action.proposed', detail: 'temporary hold · 24h', tone: 'gold' },
  { time: '10:34:13', text: 'audit.recorded', detail: 'hash chain verified', tone: 'emerald' },
]

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="border-y border-line bg-panel/40">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            index="02"
            eyebrow="How MONETRIX works"
            title={
              <>
                A workflow built around
                <br />
                the evidence, not the alert
              </>
            }
            description="The platform sits above existing banking systems. It consumes the record they already hold and returns a case an analyst can defend line by line."
          />
          <Reveal delay={0.1} className="mt-8">
            <Button href="/app/transactions" variant="outline" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
              See the transaction workspace
            </Button>
          </Reveal>

          <Reveal delay={0.16} className="mt-9">
            <div className="rounded-[14px] border border-line bg-ink/60">
              <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Orchestrator trace</span>
                <span className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-bright">
                  <span aria-hidden className="size-1.5 animate-blink rounded-full bg-emerald" /> illustrative
                </span>
              </div>
              <ul className="divide-y divide-line/70">
                {logLines.map((line) => (
                  <li key={line.time} className="flex items-center gap-3 px-3.5 py-2 font-mono text-[10px]">
                    <span className="text-faint">{line.time}</span>
                    <span
                      className={
                        line.tone === 'alert'
                          ? 'text-alert-soft'
                          : line.tone === 'gold'
                            ? 'text-gold'
                            : line.tone === 'emerald'
                              ? 'text-emerald-bright'
                              : 'text-mute'
                      }
                    >
                      {line.text}
                    </span>
                    <span className="ml-auto truncate text-faint">{line.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <ol className="relative">
          <span aria-hidden className="absolute left-[15px] top-3 bottom-6 w-px bg-gradient-to-b from-emerald/50 via-line-strong to-transparent" />
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={0.06 * index}>
              <li className="group relative flex gap-5 pb-9 last:pb-0">
                <span className="relative z-10 mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line-strong bg-ink font-mono text-[10px] text-emerald-bright transition-colors group-hover:border-emerald/50">
                  {step.number}
                </span>
                <div className="min-w-0 border-b border-line pb-8 group-last:border-0 group-last:pb-0">
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-paper">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-6 text-mute">{step.copy}</p>
                  <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-faint">
                    <Badge tone="outline" className="shrink-0">
                      Note
                    </Badge>
                    {step.meta}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  )
}
