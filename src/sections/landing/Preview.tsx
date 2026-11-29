import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Clock3, ShieldAlert } from 'lucide-react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Tabs } from '../../components/ui/Tabs'
import { TransactionGraph } from '../../components/TransactionGraph'
import { RiskBadge } from '../../components/ui/Risk'
import { investigations, traceGraph, transactions } from '../../data/demo'
import { money, relative } from '../../lib/format'
import { Section, SectionHeading } from './shared'

type PreviewTab = 'transactions' | 'trace' | 'case'

const flagged = transactions.filter((tx) => tx.riskScore >= 70).slice(0, 4)
const previewCase = investigations[0]

export function Preview() {
  const [tab, setTab] = useState<PreviewTab>('transactions')
  const [selectedNode, setSelectedNode] = useState<string | null>('n2')
  const node = traceGraph.nodes.find((entry) => entry.id === selectedNode)

  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          index="05"
          eyebrow="Transaction investigation preview"
          title={
            <>
              The evidence surface,
              <br />
              not a dashboard of charts
            </>
          }
          description="A working preview of the analyst experience. Every record is demonstration data, and the same interface is available in the prototype workspace."
        />
        <Button href="/app/transactions" variant="secondary" size="sm" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
          Open live prototype
        </Button>
      </div>

      <div className="depth relative mt-9 overflow-hidden rounded-[20px] border border-line-strong bg-ink/70">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/60 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2">
            <span aria-hidden className="flex gap-1.5">
              <span className="size-2 rounded-full bg-paper/15" />
              <span className="size-2 rounded-full bg-paper/15" />
              <span className="size-2 rounded-full bg-paper/15" />
            </span>
            <span className="ml-2 font-mono text-[10px] text-faint">monetrix / workspace / intelligence</span>
          </div>
          <Badge tone="gold" dot>
            Demonstration data
          </Badge>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3">
          <Tabs
            tabs={[
              { value: 'transactions', label: 'Suspicious transactions', count: flagged.length },
              { value: 'trace', label: 'Money-flow trace' },
              { value: 'case', label: 'Case file' },
            ]}
            value={tab}
            onChange={(value) => setTab(value as PreviewTab)}
            className="flex-1 border-b-0"
            size="sm"
          />
          <p className="hidden font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint sm:block">
            risk ≥ 70 · last 48h
          </p>
        </div>

        <div className="border-t border-line">
          {tab === 'transactions' ? (
            <div className="divide-y divide-line">
              {flagged.map((tx) => (
                <a
                  key={tx.id}
                  href={`/app/transactions?txn=${tx.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/[0.025] sm:grid-cols-[1.3fr_1fr_auto_auto]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] text-paper">
                      {tx.sender.name} <span className="text-faint">→</span> {tx.receiver.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[9.5px] text-faint">
                      {tx.id} · {tx.channel} · {relative(tx.timestamp, new Date('2026-11-29T10:42:00Z').getTime())}
                    </p>
                  </div>
                  <p className="hidden truncate font-mono text-[11px] text-mute sm:block">{tx.indicators[0]}</p>
                  <p className="text-right font-mono text-[12px] tabular text-paper">{money(tx.amount)}</p>
                  <RiskBadge score={tx.riskScore} />
                </a>
              ))}
              <div className="flex items-center justify-between px-4 py-2.5">
                <p className="text-[10.5px] text-faint">Showing 4 of 1,284 flagged events in the demo dataset.</p>
                <a href="/app/transactions" className="inline-flex items-center gap-1 text-[10.5px] text-emerald-bright">
                  Open explorer <ArrowUpRight className="size-3" aria-hidden />
                </a>
              </div>
            </div>
          ) : null}

          {tab === 'trace' ? (
            <div className="grid lg:grid-cols-[1fr_240px]">
              <TransactionGraph
                nodes={traceGraph.nodes}
                edges={traceGraph.edges}
                selectedId={selectedNode ?? undefined}
                onSelect={(entry) => setSelectedNode(entry.id)}
                height={330}
              />
              <div className="border-t border-line p-4 lg:border-l lg:border-t-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Selected node</p>
                {node ? (
                  <>
                    <p className="mt-2 text-[13px] font-medium text-paper">{node.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-faint">{node.sublabel}</p>
                    <div className="mt-4">
                      <RiskBadge score={node.risk} />
                    </div>
                    <p className="mt-4 border-t border-line pt-3 text-[11.5px] leading-5 text-mute">
                      {node.kind === 'mule'
                        ? 'Pass-through behaviour and shared device evidence place this account at the centre of the layering chain.'
                        : 'Observed as a counterparty in the traced chain. Expand the trace to attach further hops.'}
                    </p>
                  </>
                ) : null}
                <a href="/app/transactions" className="mt-4 inline-flex items-center gap-1 text-[10.5px] text-emerald-bright">
                  Trace in workspace <ArrowUpRight className="size-3" aria-hidden />
                </a>
              </div>
            </div>
          ) : null}

          {tab === 'case' ? (
            <div className="grid gap-0 lg:grid-cols-[1fr_260px]">
              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="outline" mono>
                    {previewCase.id}
                  </Badge>
                  <Badge tone="gold" dot>
                    {previewCase.status}
                  </Badge>
                  <span className="font-mono text-[10px] text-faint">risk {previewCase.riskScore}</span>
                </div>
                <h3 className="mt-3 text-[17px] font-semibold leading-6 tracking-[-0.02em] text-paper">{previewCase.title}</h3>
                <p className="mt-2 max-w-xl text-[12.5px] leading-6 text-mute">{previewCase.summary}</p>

                <div className="mt-5 space-y-3 border-l border-line pl-4">
                  {previewCase.timeline.slice(0, 3).map((event) => (
                    <div key={event.id} className="relative">
                      <span aria-hidden className="absolute -left-[21px] top-1.5 size-1.5 rounded-full bg-emerald" />
                      <p className="text-[11.5px] text-paper/90">{event.title}</p>
                      <p className="mt-0.5 text-[10.5px] leading-4 text-faint">
                        {event.actor} · {event.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-line p-4 lg:border-l lg:border-t-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Evidence</p>
                <ul className="mt-2 space-y-2">
                  {previewCase.evidence.slice(0, 3).map((item) => (
                    <li key={item.id} className="rounded-[8px] border border-line bg-ink/50 px-2.5 py-2">
                      <p className="font-mono text-[9.5px] text-emerald-bright">{item.ref}</p>
                      <p className="mt-0.5 text-[10.5px] leading-4 text-mute">{item.detail}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-start gap-2 rounded-[8px] border border-gold/20 bg-gold/[0.05] p-2.5">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
                  <p className="text-[10px] leading-4 text-mute">
                    Hold proposed. Requires compliance officer approval — the platform cannot freeze accounts.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1.5 font-mono text-[9.5px] text-faint">
                  <Clock3 className="size-3" aria-hidden /> SLA 4h remaining
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  )
}
