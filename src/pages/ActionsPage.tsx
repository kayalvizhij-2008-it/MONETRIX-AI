import { useMemo, useState } from 'react'
import { ArrowRight, Ban, Check, Clock3, Download, Eye, Gavel, Lock, Scale, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Panel, PanelHeader } from '../components/ui/Panel'
import { Tabs } from '../components/ui/Tabs'
import { Textarea } from '../components/ui/Field'
import { Toggle } from '../components/ui/Toggle'
import { useToast } from '../components/ui/Toast'
import { proposedActions } from '../data/demo'
import type { ProposedAction } from '../data/demo'
import { dateTime, downloadFile, money, relative, toCsv } from '../lib/format'
import { Link } from '../lib/router'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()

const typeIcon: Record<ProposedAction['type'], LucideIcon> = {
  'Temporary hold': Lock,
  'Restriction request': Ban,
  'Enhanced monitoring': Eye,
  'Escalate to law enforcement': Gavel,
  'Beneficiary freeze request': Scale,
}

const statusTone = {
  'Awaiting approval': 'gold',
  Approved: 'emerald',
  Rejected: 'alert',
  'Evidence insufficient': 'neutral',
} as const

type Decision = { action: ProposedAction; mode: 'approve' | 'reject' }

export function ActionsPage() {
  const toast = useToast()
  const [actions, setActions] = useState<ProposedAction[]>(proposedActions)
  const [officer, setOfficer] = useState(false)
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending')
  const [decision, setDecision] = useState<Decision | null>(null)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')

  const counts = useMemo(
    () => ({
      pending: actions.filter((action) => action.status === 'Awaiting approval').length,
      approved: actions.filter((action) => action.status === 'Approved').length,
      rejected: actions.filter((action) => action.status === 'Rejected' || action.status === 'Evidence insufficient').length,
      all: actions.length,
    }),
    [actions],
  )

  const visible = actions.filter((action) => {
    if (filter === 'pending') return action.status === 'Awaiting approval'
    if (filter === 'approved') return action.status === 'Approved'
    if (filter === 'rejected') return action.status === 'Rejected' || action.status === 'Evidence insufficient'
    return true
  })

  const decided = actions.filter((action) => action.reviewedBy)
  const holds = actions.filter((action) => action.type === 'Temporary hold' && action.status === 'Approved')

  const openDecision = (action: ProposedAction, mode: 'approve' | 'reject') => {
    if (!officer) {
      toast({
        title: 'Compliance officer approval required',
        description: 'Enable the officer simulation to review decisions. Proposal and approval are separate roles by design.',
        tone: 'error',
      })
      return
    }
    setDecision({ action, mode })
    setNote('')
    setNoteError('')
  }

  const submitDecision = () => {
    if (!decision) return
    if (decision.mode === 'reject' && note.trim().length < 6) {
      setNoteError('Record why the action was rejected — this is kept in the audit chain.')
      return
    }
    const approved = decision.mode === 'approve'
    setActions((current) =>
      current.map((action) =>
        action.id === decision.action.id
          ? {
              ...action,
              status: approved ? 'Approved' : 'Rejected',
              reviewedBy: 'S. Almeida · Compliance (demo)',
              reviewedAt: new Date().toISOString(),
              reviewNote: note.trim() || 'Approved at standard review.',
              holdUntil:
                approved && action.type === 'Temporary hold' ? new Date(Date.now() + 24 * 3600 * 1000).toISOString() : action.holdUntil,
            }
          : action,
      ),
    )
    toast({
      title: approved ? `${decision.action.type} approved` : `${decision.action.type} rejected`,
      description: `${decision.action.targetHolder} · decision recorded in local state (not dispatched).`,
      tone: approved ? 'success' : 'info',
    })
    setDecision(null)
  }

  return (
    <>
      <PageHeader
        eyebrow="Action centre"
        title="Propose with evidence. Approve with authority."
        description="Preventive actions raised by investigators, reviewed by compliance officers. Nothing is executed automatically and no account is frozen by MONETRIX."
        meta={
          <>
            <Badge tone="gold" dot>
              {counts.pending} awaiting approval
            </Badge>
            <Badge tone="neutral">{holds.length} approved holds</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<Download className="size-3.5" aria-hidden />}
              onClick={() => {
                downloadFile(
                  'monetrix-action-log-demo.csv',
                  toCsv(
                    actions.map((action) => ({
                      action_id: action.id,
                      type: action.type,
                      target: action.targetHolder,
                      case_id: action.caseId,
                      amount_usd: action.amount,
                      status: action.status,
                      proposed_by: action.proposedBy,
                      reviewed_by: action.reviewedBy ?? '',
                      reviewed_at: action.reviewedAt ?? '',
                    })),
                  ),
                )
                toast({ title: 'Action log exported', description: 'Demonstration records only.', tone: 'success' })
              }}
            >
              Export log
            </Button>
            <Button variant="primary" href="/app/investigations" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
              Back to cases
            </Button>
          </>
        }
      />

      <Panel className="mb-3 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-[8px] border border-gold/25 bg-gold/[0.07] text-gold">
              <ShieldCheck className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-[12.5px] font-medium text-paper">Separation of duties</p>
              <p className="mt-0.5 max-w-2xl text-[11.5px] leading-5 text-mute">
                You are signed in as a <span className="text-paper/90">Senior Fraud Analyst</span>. Analysts propose
                actions; only compliance officers may approve or reject them. Enable the simulation below to review the
                officer experience.
              </p>
            </div>
          </div>
          <div className="w-full max-w-xs shrink-0 rounded-[10px] border border-line bg-ink/50 px-3 py-2">
            <Toggle
              checked={officer}
              onChange={(value) => {
                setOfficer(value)
                toast({
                  title: value ? 'Simulating compliance officer' : 'Returned to analyst role',
                  description: 'Role permissions are enforced by the backend auth service in production.',
                  tone: 'info',
                })
              }}
              label="Simulate compliance officer"
              description="Enables approve and reject controls"
            />
          </div>
        </div>
      </Panel>

      <Tabs
        className="mb-3"
        tabs={[
          { value: 'pending', label: 'Awaiting approval', count: counts.pending },
          { value: 'approved', label: 'Approved', count: counts.approved },
          { value: 'rejected', label: 'Rejected', count: counts.rejected },
          { value: 'all', label: 'All actions', count: counts.all },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="text-[13px] text-paper">No actions in this state</p>
          <p className="mt-1 text-[11.5px] text-faint">Approved and rejected actions remain in the history below.</p>
        </Panel>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {visible.map((action) => {
            const Icon = typeIcon[action.type]
            const due = new Date(action.proposedAt).getTime() + action.slaHours * 3600 * 1000
            const overdue = due < NOW && action.status === 'Awaiting approval'
            return (
              <Panel key={action.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-line bg-paper/[0.03] text-paper/80">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[13px] font-semibold text-paper">{action.type}</h3>
                        <Badge tone={statusTone[action.status]} dot>
                          {action.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-mute">
                        {action.targetHolder} · <span className="font-mono text-[10px]">{action.targetAccount}</span>
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-faint">{action.id}</span>
                </div>

                <p className="mt-3 text-[11.5px] leading-5 text-mute">{action.rationale}</p>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-[9px] border border-line bg-ink/40 p-2.5">
                  <div>
                    <p className="text-[8.5px] uppercase tracking-[0.1em] text-faint">Amount</p>
                    <p className="mt-0.5 font-mono text-[11px] text-paper">{money(action.amount)}</p>
                  </div>
                  <div>
                    <p className="text-[8.5px] uppercase tracking-[0.1em] text-faint">Case</p>
                    <Link href={`/app/investigations?case=${action.caseId}`} className="mt-0.5 block font-mono text-[11px] text-emerald-bright hover:text-paper">
                      {action.caseId}
                    </Link>
                  </div>
                  <div>
                    <p className="text-[8.5px] uppercase tracking-[0.1em] text-faint">Proposed</p>
                    <p className="mt-0.5 font-mono text-[11px] text-paper">{relative(action.proposedAt, NOW)}</p>
                  </div>
                </div>

                {action.status === 'Awaiting approval' ? (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[10px]">
                    <Clock3 className={`size-3 ${overdue ? 'text-alert-soft' : 'text-gold'}`} aria-hidden />
                    <span className={overdue ? 'text-alert-soft' : 'text-mute'}>
                      {overdue ? 'SLA breached — escalate to duty officer' : `Officer SLA · ${action.slaHours}h window`}
                    </span>
                  </div>
                ) : (
                  action.reviewNote ? (
                    <div className="mt-2.5 rounded-[8px] border border-line bg-surface/40 px-2.5 py-2">
                      <p className="text-[9px] uppercase tracking-[0.1em] text-faint">
                        {action.reviewedBy} · {action.reviewedAt ? dateTime(action.reviewedAt) : ''}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-4 text-mute">{action.reviewNote}</p>
                    </div>
                  ) : null
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <p className="text-[10px] text-faint">
                    {action.status === 'Awaiting approval' ? `Proposed by ${action.proposedBy}` : 'Decision recorded'}
                  </p>
                  {action.status === 'Awaiting approval' ? (
                    <div className="flex gap-2">
                      <Button size="sm" variant="danger" iconLeft={<X className="size-3" aria-hidden />} onClick={() => openDecision(action, 'reject')}>
                        Reject
                      </Button>
                      <Button size="sm" variant="primary" iconLeft={<Check className="size-3" aria-hidden />} onClick={() => openDecision(action, 'approve')}>
                        Approve
                      </Button>
                    </div>
                  ) : (
                    <Badge tone="neutral">Audited</Badge>
                  )}
                </div>
              </Panel>
            )
          })}
        </div>
      )}

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.5fr]">
        <Panel>
          <PanelHeader title="Temporary holds in effect" subtitle="Approved windows only" action={<Badge tone="emerald">{holds.length}</Badge>} />
          <ul className="divide-y divide-line">
            {holds.map((hold) => (
              <li key={hold.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11.5px] text-paper">{hold.targetHolder}</p>
                  <span className="font-mono text-[10px] text-mute">{money(hold.amount)}</span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 font-mono text-[9.5px] text-faint">
                  <Clock3 className="size-3 text-gold" aria-hidden />
                  {hold.holdUntil ? `until ${dateTime(hold.holdUntil)}` : 'window not set'}
                </p>
              </li>
            ))}
            {holds.length === 0 ? <li className="px-4 py-6 text-center text-[11px] text-faint">No approved holds.</li> : null}
          </ul>
          <div className="flex items-start gap-2 border-t border-line px-4 py-3">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
            <p className="text-[10px] leading-4 text-mute">
              MONETRIX records decisions. Executing a hold or restriction is performed by the institution’s authorised
              systems and counterparties.
            </p>
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Action history" subtitle="Reviewed decisions, most recent first" action={<Link href="/app/audit" className="text-[10.5px] text-emerald-bright hover:text-paper">Audit explorer</Link>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2 font-medium">Action</th>
                  <th className="px-4 py-2 font-medium">Target</th>
                  <th className="px-4 py-2 font-medium">Decision</th>
                  <th className="px-4 py-2 text-right font-medium">Reviewed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {decided.map((action) => (
                  <tr key={action.id} className="transition-colors hover:bg-paper/[0.02]">
                    <td className="px-4 py-2.5">
                      <p className="text-[11px] text-paper/90">{action.type}</p>
                      <p className="font-mono text-[9px] text-faint">{action.id}</p>
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-mute">{action.targetHolder}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={statusTone[action.status]}>{action.status}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[9.5px] text-faint">
                      {action.reviewedAt ? relative(action.reviewedAt, NOW) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="mt-3 rounded-[12px] border border-line bg-panel/40 px-4 py-3">
        <p className="flex items-start gap-2 text-[10.5px] leading-5 text-faint">
          <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
          Approval in this prototype is a UI demonstration. Requests are not transmitted to any bank, payment provider or
          authority, and fund recovery is never guaranteed.
        </p>
      </div>

      <Modal
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={decision?.mode === 'approve' ? 'Approve preventive action' : 'Reject preventive action'}
        description={
          decision
            ? `${decision.action.type} · ${decision.action.targetHolder} · ${money(decision.action.amount)}`
            : undefined
        }
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDecision(null)}>
              Cancel
            </Button>
            <Button variant={decision?.mode === 'approve' ? 'primary' : 'danger'} size="sm" onClick={submitDecision}>
              {decision?.mode === 'approve' ? 'Confirm approval' : 'Confirm rejection'}
            </Button>
          </div>
        }
      >
        <div className="min-w-0 space-y-3">
          <div className="rounded-[10px] border border-line bg-ink/50 p-3">
            <p className="text-[10px] uppercase tracking-[0.1em] text-faint">Proposal rationale</p>
            <p className="mt-1.5 text-[11.5px] leading-5 text-mute">{decision?.action.rationale}</p>
          </div>
          <div>
            <label htmlFor="decision-note" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.1em] text-faint">
              Review note {decision?.mode === 'reject' ? '(required)' : '(optional)'}
            </label>
            <Textarea
              id="decision-note"
              value={note}
              onChange={(event) => {
                setNote(event.target.value)
                setNoteError('')
              }}
              placeholder={decision?.mode === 'approve' ? 'Scope, duration or conditions attached to the approval.' : 'Why is the evidence insufficient for this action?'}
              rows={4}
            />
            {noteError ? <p className="mt-1 text-[11px] text-alert-soft">{noteError}</p> : null}
          </div>
          <p className="flex items-start gap-2 text-[10px] leading-4 text-faint">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald" aria-hidden />
            Decisions are attributed to the reviewer and written to the audit chain. This prototype does not persist them.
          </p>
        </div>
      </Modal>
    </>
  )
}
