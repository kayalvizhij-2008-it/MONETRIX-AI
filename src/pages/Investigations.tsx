import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileSearch,
  FolderOpen,
  GitBranch,
  NotebookPen,
  Paperclip,
  Plus,
  SearchX,
  ShieldAlert,
  Users,
} from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { SearchInput, Select, Textarea } from '../components/ui/Field'
import { Panel, PanelHeader } from '../components/ui/Panel'
import { RiskBadge, RiskBar, ScoreRing } from '../components/ui/Risk'
import { Tabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { investigations, muleAccounts, transactions } from '../data/demo'
import type { CaseNote, Investigation, TimelineEvent } from '../data/demo'
import { accountRef, dateTime, money, moneyCompact, relative } from '../lib/format'
import { Link, useLocation } from '../lib/router'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()
type WorkspaceTab = 'overview' | 'timeline' | 'accounts' | 'evidence' | 'notes'

const priorityTone = { P1: 'alert', P2: 'gold', P3: 'neutral' } as const
const statusTone = {
  New: 'emerald',
  'In review': 'neutral',
  'Awaiting approval': 'gold',
  Closed: 'outline',
} as const

const eventTone: Record<TimelineEvent['kind'], string> = {
  system: 'bg-emerald',
  analyst: 'bg-paper/60',
  approval: 'bg-gold',
  evidence: 'bg-emerald-bright',
  status: 'bg-mute',
}

export function Investigations() {
  const { search } = useLocation()
  const toast = useToast()
  const [cases, setCases] = useState<Investigation[]>(investigations)
  const [selectedId, setSelectedId] = useState(investigations[0].id)
  const [queueFilter, setQueueFilter] = useState<'open' | 'all' | 'closed'>('open')
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<WorkspaceTab>('overview')
  const [notes, setNotes] = useState<Record<string, CaseNote[]>>({})
  const [noteDraft, setNoteDraft] = useState('')
  const [evidenceOpen, setEvidenceOpen] = useState(false)

  const deepLink = useMemo(() => new URLSearchParams(search).get('case'), [search])

  useEffect(() => {
    if (deepLink && investigations.some((item) => item.id === deepLink)) {
      setSelectedId(deepLink)
      setTab('overview')
    }
  }, [deepLink])

  const selected = cases.find((item) => item.id === selectedId) ?? cases[0]

  const queue = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return cases.filter((item) => {
      if (queueFilter === 'open' && item.status === 'Closed') return false
      if (queueFilter === 'closed' && item.status !== 'Closed') return false
      return `${item.id} ${item.title} ${item.lead} ${item.summary}`.toLowerCase().includes(needle)
    })
  }, [cases, queueFilter, query])

  const caseNotes = notes[selected.id] ?? selected.notes
  const linkedAccounts = selected.linkedAccounts
    .map((id) => muleAccounts.find((account) => account.id === id))
    .filter((account): account is (typeof muleAccounts)[number] => Boolean(account))
  const linkedTransactions = selected.transactions
    .map((id) => transactions.find((tx) => tx.id === id))
    .filter((tx): tx is (typeof transactions)[number] => Boolean(tx))

  const updateStatus = (status: Investigation['status']) => {
    setCases((current) => current.map((item) => (item.id === selected.id ? { ...item, status } : item)))
    toast({
      title: `Case status set to ${status}`,
      description: 'Status changes persist through the case API when the backend is connected.',
      tone: 'success',
    })
  }

  const saveNote = () => {
    const text = noteDraft.trim()
    if (text.length < 4) {
      toast({ title: 'Note is too short', description: 'Add at least a few words before saving.', tone: 'error' })
      return
    }
    const note: CaseNote = {
      id: `note-${Date.now()}`,
      author: 'A. Raman',
      at: new Date().toISOString(),
      text,
    }
    setNotes((current) => ({ ...current, [selected.id]: [...(current[selected.id] ?? selected.notes), note] }))
    setNoteDraft('')
    toast({ title: 'Investigator note saved', description: 'Retained for this prototype session only.', tone: 'success' })
  }

  return (
    <>
      <PageHeader
        eyebrow="Investigation workspace"
        title="One case file, every thread."
        description="Own the investigation from alert to disposition: linked accounts, transaction evidence, notes and the decisions taken along the way."
        meta={
          <>
            <Badge tone="gold" dot>
              2 awaiting approval
            </Badge>
            <Badge tone="neutral">4 open · 1 closed</Badge>
          </>
        }
        actions={
          <>
            <Button variant="secondary" iconLeft={<Paperclip className="size-3.5" aria-hidden />} onClick={() => setEvidenceOpen(true)}>
              Attach evidence
            </Button>
            <Button variant="primary" href="/app/actions" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
              Action centre
            </Button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[330px_minmax(0,1fr)]">
        <Panel className="flex max-h-[calc(100dvh-240px)] min-h-[440px] flex-col">
          <div className="space-y-2 border-b border-line p-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Search case, lead, summary…" aria-label="Search cases" />
            <Tabs
              tabs={[
                { value: 'open', label: 'Open', count: cases.filter((item) => item.status !== 'Closed').length },
                { value: 'all', label: 'All', count: cases.length },
                { value: 'closed', label: 'Closed' },
              ]}
              value={queueFilter}
              onChange={setQueueFilter}
              size="sm"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {queue.length === 0 ? (
              <EmptyState
                icon={<SearchX className="size-4" aria-hidden />}
                title="No cases here"
                description="Adjust the queue filter or clear the search."
                compact
              />
            ) : (
              <ul className="space-y-1">
                {queue.map((item) => {
                  const active = item.id === selected.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id)
                          setTab('overview')
                        }}
                        aria-pressed={active}
                        className={`w-full rounded-[10px] border px-3 py-2.5 text-left transition-colors ${
                          active ? 'border-emerald/30 bg-emerald/[0.07]' : 'border-transparent hover:border-line hover:bg-paper/[0.025]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[9.5px] text-emerald-bright">{item.id}</span>
                          <Badge tone={priorityTone[item.priority]}>{item.priority}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-4 text-paper/90">{item.title}</p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-faint">{item.lead}</span>
                          <span className="font-mono text-[9.5px] text-mute">risk {item.riskScore}</span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="border-t border-line px-3 py-2.5">
            <p className="text-[10px] text-faint">Demonstration queue · status changes are local only</p>
          </div>
        </Panel>

        <div className="min-w-0 space-y-3">
          <Panel>
            <div className="border-b border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-bright">{selected.id}</span>
                    <Badge tone={priorityTone[selected.priority]} dot>
                      {selected.priority}
                    </Badge>
                    <Badge tone={statusTone[selected.status]}>{selected.status}</Badge>
                  </div>
                  <h2 className="mt-2 text-[19px] font-semibold leading-6 tracking-[-0.025em] text-paper">{selected.title}</h2>
                  <p className="mt-1.5 text-[11px] text-faint">
                    Lead {selected.lead} · opened {dateTime(selected.openedAt)} · {relative(selected.openedAt, NOW)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Select
                    value={selected.status}
                    onChange={(event) => updateStatus(event.target.value as Investigation['status'])}
                    aria-label="Case status"
                    className="w-[190px]"
                  >
                    {Object.keys(statusTone).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </Select>
                  <span className="font-mono text-[9.5px] text-faint">Status change is logged to the audit chain</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <ScoreRing score={selected.riskScore} size={62} />
                <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.1em] text-faint">Amount at risk</p>
                    <p className="mt-1 font-mono text-[14px] text-paper">{money(selected.amountAtRisk)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.1em] text-faint">Linked accounts</p>
                    <p className="mt-1 font-mono text-[14px] text-paper">{selected.linkedAccounts.length}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.1em] text-faint">Evidence items</p>
                    <p className="mt-1 font-mono text-[14px] text-paper">{selected.evidence.length}</p>
                  </div>
                </div>
              </div>
            </div>

            <Tabs
              className="px-5"
              tabs={[
                { value: 'overview', label: 'Overview' },
                { value: 'timeline', label: 'Timeline', count: selected.timeline.length },
                { value: 'accounts', label: 'Linked accounts', count: selected.linkedAccounts.length },
                { value: 'evidence', label: 'Evidence', count: selected.evidence.length },
                { value: 'notes', label: 'Notes', count: caseNotes.length },
              ]}
              value={tab}
              onChange={setTab}
            />

            <div className="p-5">
              {tab === 'overview' ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.1em] text-faint">Case summary</h3>
                    <p className="mt-2 text-[12.5px] leading-6 text-mute">{selected.summary}</p>

                    <h3 className="mt-6 text-[11px] font-medium uppercase tracking-[0.1em] text-faint">Linked transactions</h3>
                    <ul className="mt-2 divide-y divide-line">
                      {linkedTransactions.map((tx) => (
                        <li key={tx.id}>
                          <Link
                            href={`/app/transactions?txn=${tx.id}`}
                            className="flex items-center gap-3 py-2.5 transition-colors hover:bg-paper/[0.02]"
                          >
                            <span className="font-mono text-[9.5px] text-emerald-bright">{tx.id}</span>
                            <span className="min-w-0 flex-1 truncate text-[11.5px] text-paper/85">
                              {tx.sender.name} → {tx.receiver.name}
                            </span>
                            <span className="shrink-0 font-mono text-[10.5px] text-paper">{moneyCompact(tx.amount)}</span>
                            <RiskBadge score={tx.riskScore} showScore={false} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[12px] border border-line bg-ink/45 p-4">
                    <div className="flex items-center gap-2">
                      <Clock3 className="size-3.5 text-gold" aria-hidden />
                      <p className="text-[11px] font-medium text-paper">Recent activity</p>
                    </div>
                    <ol className="mt-3 space-y-3">
                      {selected.timeline.slice(-3).reverse().map((event) => (
                        <li key={event.id} className="relative flex gap-2.5">
                          <span aria-hidden className={`mt-1.5 size-1.5 shrink-0 rounded-full ${eventTone[event.kind]}`} />
                          <div className="min-w-0">
                            <p className="text-[11px] leading-4 text-paper/90">{event.title}</p>
                            <p className="mt-0.5 text-[9.5px] text-faint">
                              {event.actor} · {dateTime(event.at)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <button type="button" onClick={() => setTab('timeline')} className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-emerald-bright">
                      Full timeline <ArrowRight className="size-3" aria-hidden />
                    </button>
                  </div>
                </div>
              ) : null}

              {tab === 'timeline' ? (
                <ol className="relative max-w-2xl border-l border-line pl-5">
                  {[...selected.timeline].reverse().map((event) => (
                    <li key={event.id} className="relative pb-5 last:pb-0">
                      <span aria-hidden className={`absolute -left-[25px] top-1.5 size-2 rounded-full ring-4 ring-surface ${eventTone[event.kind]}`} />
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[12px] font-medium text-paper">{event.title}</p>
                        <Badge tone="outline">{event.kind}</Badge>
                      </div>
                      <p className="mt-1 text-[11px] leading-5 text-mute">{event.detail}</p>
                      <p className="mt-1 font-mono text-[9.5px] text-faint">
                        {dateTime(event.at)} · {event.actor}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : null}

              {tab === 'accounts' ? (
                linkedAccounts.length ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {linkedAccounts.map((account) => (
                      <div key={account.id} className="rounded-[11px] border border-line bg-surface/40 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-medium text-paper">{account.holder}</p>
                            <p className="mt-0.5 font-mono text-[9.5px] text-faint">
                              {accountRef(account.account)} · {account.region}
                            </p>
                          </div>
                          <RiskBadge score={account.riskScore} />
                        </div>
                        <RiskBar score={account.riskScore} className="mt-2.5" />
                        <p className="mt-2 line-clamp-2 text-[10.5px] leading-4 text-mute">{account.signals[0]?.detail}</p>
                        <Link
                          href={`/app/mule-radar?account=${account.id}`}
                          className="mt-2.5 inline-flex items-center gap-1 text-[10px] text-emerald-bright hover:text-paper"
                        >
                          Open in radar <ArrowRight className="size-3" aria-hidden />
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={<Users className="size-5" aria-hidden />} title="No linked accounts" description="This case is not yet connected to accounts in the radar cohort." compact />
                )
              ) : null}

              {tab === 'evidence' ? (
                <div>
                  <div className="overflow-hidden rounded-[11px] border border-line">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-line bg-ink/40 text-[9.5px] uppercase tracking-[0.1em] text-faint">
                          <th className="px-3 py-2 font-medium">Reference</th>
                          <th className="px-3 py-2 font-medium">Type</th>
                          <th className="px-3 py-2 font-medium">Detail</th>
                          <th className="px-3 py-2 text-right font-medium">Added</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {selected.evidence.map((item) => (
                          <tr key={item.id} className="transition-colors hover:bg-paper/[0.02]">
                            <td className="px-3 py-2.5 font-mono text-[10px] text-emerald-bright">{item.ref}</td>
                            <td className="px-3 py-2.5">
                              <Badge tone="outline">{item.kind}</Badge>
                            </td>
                            <td className="px-3 py-2.5 text-[11px] text-mute">{item.detail}</td>
                            <td className="px-3 py-2.5 text-right font-mono text-[9.5px] text-faint">{relative(item.addedAt, NOW)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line bg-ink/40 px-3 py-2.5">
                    <p className="flex items-center gap-2 text-[10.5px] text-faint">
                      <GitBranch className="size-3.5 text-emerald" aria-hidden /> Evidence is immutably linked to this case
                      once attached.
                    </p>
                    <Button size="sm" variant="outline" onClick={() => setEvidenceOpen(true)} iconLeft={<Plus className="size-3" aria-hidden />}>
                      Attach
                    </Button>
                  </div>
                </div>
              ) : null}

              {tab === 'notes' ? (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    {caseNotes.length ? (
                      <ul className="space-y-3">
                        {[...caseNotes].reverse().map((note) => (
                          <li key={note.id} className="rounded-[11px] border border-line bg-surface/40 p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[11px] font-medium text-paper">{note.author}</p>
                              <span className="font-mono text-[9px] text-faint">{relative(note.at, NOW)}</span>
                            </div>
                            <p className="mt-1.5 text-[11.5px] leading-5 text-mute">{note.text}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <EmptyState
                        icon={<NotebookPen className="size-5" aria-hidden />}
                        title="No investigator notes yet"
                        description="Record reasoning, requests and observations so the case can be reviewed later."
                        compact
                      />
                    )}
                  </div>
                  <div className="rounded-[12px] border border-line bg-ink/45 p-4">
                    <label htmlFor="case-note" className="text-[11px] font-medium uppercase tracking-[0.1em] text-faint">
                      Add investigator note
                    </label>
                    <Textarea
                      id="case-note"
                      value={noteDraft}
                      onChange={(event) => setNoteDraft(event.target.value)}
                      placeholder="What did you review, and what should the next reviewer know?"
                      className="mt-2"
                      rows={5}
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-[9.5px] text-faint">Notes are attributable and audited.</p>
                      <Button size="sm" variant="primary" onClick={saveNote} disabled={!noteDraft.trim()}>
                        Save note
                      </Button>
                    </div>
                    <div className="mt-3 flex items-start gap-2 border-t border-line pt-3">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
                      <p className="text-[10px] leading-4 text-faint">
                        Notes are stored in local component state during this prototype. Persistence requires the
                        existing case API.
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Case disposition"
              subtitle="Status changes and proposed actions are separated from approval."
              action={<Badge tone="gold">Officer approval required</Badge>}
            />
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
              <div className="rounded-[10px] border border-line bg-ink/40 p-3">
                <p className="text-[9.5px] uppercase tracking-[0.1em] text-faint">Current status</p>
                <p className="mt-1 text-[12px] text-paper">{selected.status}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-ink/40 p-3">
                <p className="text-[9.5px] uppercase tracking-[0.1em] text-faint">Evidence count</p>
                <p className="mt-1 text-[12px] text-paper">{selected.evidence.length} items</p>
              </div>
              <div className="rounded-[10px] border border-line bg-ink/40 p-3">
                <p className="text-[9.5px] uppercase tracking-[0.1em] text-faint">Next step</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12px] text-gold">
                  <CheckCircle2 className="size-3.5" aria-hidden /> Compliance review
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <Drawer
        open={evidenceOpen}
        onClose={() => setEvidenceOpen(false)}
        size="sm"
        eyebrow="Evidence intake"
        title="Attach evidence"
        description="Link an existing record to this case. Intake is a pending backend integration."
      >
        <div className="space-y-3">
          {[
            { icon: FileSearch, label: 'Transaction record', detail: 'Select from monitored events' },
            { icon: GitBranch, label: 'Graph snapshot', detail: 'Capture the current trace state' },
            { icon: Paperclip, label: 'Document', detail: 'Upload supporting documentation' },
          ].map((option) => {
            const Icon = option.icon
            return (
              <button
                key={option.label}
                type="button"
                onClick={() =>
                  toast({
                    title: `${option.label} intake is pending integration`,
                    description: 'The evidence API from the existing backend is not connected to this prototype.',
                    tone: 'info',
                  })
                }
                className="flex w-full items-center gap-3 rounded-[10px] border border-line bg-surface/40 px-3 py-3 text-left transition-colors hover:border-emerald/30 hover:bg-surface/70"
              >
                <span className="grid size-8 place-items-center rounded-[8px] border border-line text-mute">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] text-paper">{option.label}</span>
                  <span className="mt-0.5 block text-[10.5px] text-faint">{option.detail}</span>
                </span>
                <ArrowRight className="size-3.5 text-faint" aria-hidden />
              </button>
            )
          })}
          <div className="rounded-[10px] border border-gold/25 bg-gold/[0.05] p-3">
            <p className="flex items-start gap-2 text-[10.5px] leading-4 text-mute">
              <FolderOpen className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
              No files leave the browser. Upload and linkage are represented as interface states only.
            </p>
          </div>
        </div>
      </Drawer>
    </>
  )
}
