import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Boxes, Fingerprint, GitBranch, ScanSearch, ShieldCheck, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { cx } from '../../lib/cx'
import { Section, SectionHeading } from './shared'

type Stage = {
  id: string
  label: string
  icon: LucideIcon
  summary: string
  detail: string
  output: string[]
  status: 'Prototype UI' | 'Requires backend API'
}

const stages: Stage[] = [
  {
    id: 'ingest',
    label: 'Ingest',
    icon: Boxes,
    summary: 'Normalise the record',
    detail:
      'Transaction, account, device and complaint feeds are normalised into one event model. The existing banking systems remain authoritative.',
    output: ['Unified event schema', 'Institution & channel mapping', 'Complaint correlation keys'],
    status: 'Requires backend API',
  },
  {
    id: 'detect',
    label: 'Detect',
    icon: ScanSearch,
    summary: 'Score every event',
    detail:
      'Risk models evaluate the event against the institution’s rules and behavioural baselines, returning ranked drivers rather than an opaque score.',
    output: ['Fused risk score', 'Ranked signal drivers', 'Confidence band'],
    status: 'Requires backend API',
  },
  {
    id: 'trace',
    label: 'Trace',
    icon: GitBranch,
    summary: 'Follow the money',
    detail:
      'The tracing engine expands the graph hop by hop, carrying amount, timestamp and direction so value movement can be reconstructed.',
    output: ['Multi-hop graph', 'Money-flow timeline', 'Pass-through ratios'],
    status: 'Requires backend API',
  },
  {
    id: 'explain',
    label: 'Explain',
    icon: Sparkles,
    summary: 'Make it defensible',
    detail:
      'Each risk driver is tied to the records behind it, so an investigator can explain the score to a reviewer, auditor or regulator.',
    output: ['Evidence-linked drivers', 'Contribution weights', 'Plain-language rationale'],
    status: 'Prototype UI',
  },
  {
    id: 'act',
    label: 'Act',
    icon: ShieldCheck,
    summary: 'Propose proportionate action',
    detail:
      'Investigators propose a temporary hold, restriction request or enhanced monitoring. Nothing executes without an authorised officer’s approval.',
    output: ['Approval queue', 'Hold window & rationale', 'Rejection reasons'],
    status: 'Prototype UI',
  },
  {
    id: 'audit',
    label: 'Audit',
    icon: Fingerprint,
    summary: 'Prove the chain',
    detail:
      'Actions, evidence and approvals are written to a chained, hash-verifiable history so any later review can confirm nothing was altered.',
    output: ['Hash-chained events', 'Actor & session identity', 'Verification digest'],
    status: 'Prototype UI',
  },
]

export function Workflow() {
  const [activeId, setActiveId] = useState(stages[0].id)
  const active = stages.find((stage) => stage.id === activeId) ?? stages[0]
  const ActiveIcon = active.icon

  return (
    <Section id="workflow">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          index="03"
          eyebrow="Financial intelligence workflow"
          title={
            <>
              From raw transaction
              <br />
              to approved action
            </>
          }
          description="Six stages, one continuous chain of custody. Select a stage to see what it produces and how it is represented in this interface."
        />
        <Badge tone="outline" className="mb-1 hidden sm:inline-flex">
          Interactive walkthrough
        </Badge>
      </div>

      <div className="mt-10 overflow-hidden rounded-[20px] border border-line bg-surface/40">
        <div className="no-scrollbar flex overflow-x-auto border-b border-line">
          {stages.map((stage, index) => {
            const Icon = stage.icon
            const selected = stage.id === activeId
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveId(stage.id)}
                aria-pressed={selected}
                className={cx(
                  'relative flex min-w-[130px] flex-1 items-center gap-2.5 px-4 py-3.5 text-left transition-colors',
                  selected ? 'bg-emerald/[0.07]' : 'hover:bg-paper/[0.03]',
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="workflow-underline"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-emerald"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  />
                ) : null}
                <Icon aria-hidden className={cx('size-4 shrink-0', selected ? 'text-emerald-bright' : 'text-faint')} />
                <span>
                  <span className={cx('block text-[12px] font-medium', selected ? 'text-paper' : 'text-mute')}>
                    {stage.label}
                  </span>
                  <span className="mt-0.5 hidden font-mono text-[9px] uppercase tracking-[0.1em] text-faint lg:block">
                    Stage {String(index + 1).padStart(2, '0')}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1fr_0.85fr]">
          <motion.div key={active.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-[9px] border border-emerald/25 bg-emerald/[0.08] text-emerald-bright">
                <ActiveIcon className="size-4" aria-hidden />
              </span>
              <div>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">{active.summary}</p>
                <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-paper">{active.label}</h3>
              </div>
            </div>
            <p className="mt-4 max-w-lg text-[13px] leading-6 text-mute">{active.detail}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge tone={active.status === 'Prototype UI' ? 'emerald' : 'gold'} dot>
                {active.status}
              </Badge>
              <span className="text-[10.5px] text-faint">
                {active.status === 'Prototype UI'
                  ? 'Visual behaviour implemented; data pending connection.'
                  : 'Interface designed against a provisional API contract; not yet wired.'}
              </span>
            </div>
          </motion.div>

          <div className="rounded-[14px] border border-line bg-ink/55 p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Stage output</p>
            <ul className="mt-3 space-y-2.5">
              {active.output.map((item, index) => (
                <li key={item} className="flex items-center gap-3 border-b border-line/60 pb-2.5 last:border-0 last:pb-0">
                  <span className="grid size-5 shrink-0 place-items-center rounded-[5px] border border-line bg-paper/[0.03] font-mono text-[9px] text-emerald-bright">
                    {index + 1}
                  </span>
                  <span className="text-[12px] text-paper/85">{item}</span>
                  <ArrowRight className="ml-auto size-3 shrink-0 text-faint/50" aria-hidden />
                </li>
              ))}
            </ul>
            <Button href="/app" size="sm" variant="ghost" className="mt-3 -ml-2" iconRight={<ArrowRight className="size-3" aria-hidden />}>
              Open the command centre
            </Button>
          </div>
        </div>
      </div>
    </Section>
  )
}
