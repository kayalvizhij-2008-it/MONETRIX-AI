import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Copy, Fingerprint, RotateCcw, SearchX, ShieldCheck, ShieldX } from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { SearchInput, Select } from '../components/ui/Field'
import { DetailRow, Panel, PanelHeader } from '../components/ui/Panel'
import { useToast } from '../components/ui/Toast'
import { auditEvents } from '../data/demo'
import type { AuditEvent } from '../data/demo'
import { dateTime, relative } from '../lib/format'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()
const entityTypes = ['All', 'Transaction', 'Investigation', 'Account', 'Complaint', 'Action', 'Session'] as const

type ChainState = 'idle' | 'verifying' | 'valid' | 'broken'

export function Audit() {
  const toast = useToast()
  const [tampered, setTampered] = useState(false)
  const [state, setState] = useState<ChainState>('idle')
  const [brokenAt, setBrokenAt] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [entityType, setEntityType] = useState<(typeof entityTypes)[number]>('All')
  const [selected, setSelected] = useState<AuditEvent | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  // The tamper simulation alters one stored hash without updating the chain.
  const chain = useMemo(() => {
    if (!tampered) return auditEvents
    return auditEvents.map((event, index) =>
      index === 2 ? { ...event, hash: `ff${event.hash.slice(2)}`, detail: `${event.detail} [altered record]` } : event,
    )
  }, [tampered])

  const filtered = chain.filter((event) => {
    const needle = query.trim().toLowerCase()
    const matchesType = entityType === 'All' || event.entityType === entityType
    return matchesType && `${event.actor} ${event.action} ${event.entity} ${event.detail}`.toLowerCase().includes(needle)
  })

  const verify = () => {
    setState('verifying')
    setBrokenAt(null)
    window.setTimeout(() => {
      for (let index = 0; index < chain.length - 1; index += 1) {
        if (chain[index].prevHash !== chain[index + 1].hash) {
          setBrokenAt(chain[index].id)
          setState('broken')
          toast({
            title: 'Chain verification failed',
            description: `Entry ${chain[index].id} no longer links to its predecessor.`,
            tone: 'error',
          })
          return
        }
      }
      setState('valid')
      toast({ title: 'Audit chain verified', description: `${chain.length} entries linked · local demonstration check.`, tone: 'success' })
    }, 700)
  }

  const copy = (value: string, id: string) => {
    void navigator.clipboard
      ?.writeText(value)
      .then(() => {
        setCopied(id)
        window.setTimeout(() => setCopied(null), 1800)
      })
      .catch(() => toast({ title: 'Clipboard unavailable', tone: 'error' }))
  }

  return (
    <>
      <PageHeader
        eyebrow="Audit explorer"
        title="Every decision, provably chained."
        description="A tamper-evident record of analyst actions, approvals and system events. Each entry carries the hash of the one before it."
        meta={
          <>
            <Badge tone={state === 'broken' ? 'alert' : state === 'valid' ? 'emerald' : 'neutral'} dot>
              {state === 'broken' ? 'Chain broken' : state === 'valid' ? 'Chain verified' : 'Not yet verified'}
            </Badge>
            <Badge tone="neutral">{chain.length} entries</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              iconLeft={tampered ? <RotateCcw className="size-3.5" aria-hidden /> : <AlertTriangle className="size-3.5" aria-hidden />}
              onClick={() => {
                setTampered((value) => !value)
                setState('idle')
                setBrokenAt(null)
                toast({
                  title: tampered ? 'Chain restored' : 'Tamper simulation enabled',
                  description: tampered ? 'Stored hashes are consistent again.' : 'One stored hash has been altered without updating links.',
                  tone: tampered ? 'success' : 'info',
                })
              }}
            >
              {tampered ? 'Restore chain' : 'Simulate tamper'}
            </Button>
            <Button variant="primary" onClick={verify} loading={state === 'verifying'} iconLeft={<ShieldCheck className="size-3.5" aria-hidden />}>
              Verify chain
            </Button>
          </>
        }
      />

      {tampered ? (
        <div className="mb-3 flex items-start gap-2.5 rounded-[11px] border border-alert/35 bg-alert/[0.07] px-4 py-3">
          <ShieldX className="mt-0.5 size-4 shrink-0 text-alert-soft" aria-hidden />
          <p className="text-[11.5px] leading-5 text-alert-soft/90">
            Tamper simulation is active: one historical entry’s stored hash was altered. Run verification to see the chain
            break at that entry, then restore the chain.
          </p>
        </div>
      ) : null}

      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Actors recorded', value: String(new Set(chain.map((event) => event.actor)).size), note: 'users and service accounts' },
          { label: 'Entries in range', value: String(filtered.length), note: 'after current filters' },
          { label: 'Head digest', value: `${chain[0].hash.slice(0, 8)}…`, note: 'most recent chained hash' },
        ].map((stat) => (
          <Panel key={stat.label} className="px-4 py-3">
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
            <p className="mt-1 font-mono text-[16px] tabular text-paper">{stat.value}</p>
            <p className="text-[9.5px] text-faint">{stat.note}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Search actor, action, entity…" className="min-w-[200px] flex-1" aria-label="Search audit events" />
            <Select value={entityType} onChange={(event) => setEntityType(event.target.value as (typeof entityTypes)[number])} aria-label="Entity type" className="w-auto min-w-[140px]">
              {entityTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All entity types' : type}
                </option>
              ))}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <div className="p-4">
              <EmptyState icon={<SearchX className="size-5" aria-hidden />} title="No audit entries match" description="Clear the search or choose another entity type." compact />
            </div>
          ) : (
            <ol className="divide-y divide-line">
              {filtered.map((event) => {
                const isBroken = brokenAt === event.id
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(event)}
                      className="group flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-paper/[0.025]"
                    >
                      <span
                        className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full border ${
                          isBroken
                            ? 'border-alert/50 bg-alert/10 text-alert-soft'
                            : state === 'valid'
                              ? 'border-emerald/40 bg-emerald/10 text-emerald-bright'
                              : 'border-line bg-paper/[0.03] text-faint'
                        }`}
                      >
                        {isBroken ? <AlertTriangle className="size-3" aria-hidden /> : state === 'valid' ? <Check className="size-3" aria-hidden /> : <Fingerprint className="size-3" aria-hidden />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-mono text-[11px] text-paper">{event.action}</p>
                          <span className="font-mono text-[9px] text-faint">{relative(event.at, NOW)}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-mute">
                          {event.actor} <span className="text-faint">· {event.role}</span>
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Badge tone="outline" mono>
                            {event.entity}
                          </Badge>
                          <span className="font-mono text-[9px] text-faint/80">{event.hash.slice(0, 20)}…</span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ol>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
            <p className="text-[10px] text-faint">Demonstration audit records · verification runs locally</p>
            <p className="font-mono text-[9.5px] text-faint">SHA-256 chain presentation</p>
          </div>
        </Panel>

        <div className="min-w-0 space-y-3">
          <Panel>
            <PanelHeader title="Chain integrity" subtitle="Head-to-tail verification" />
            <div className="p-4">
              <div
                className={`rounded-[10px] border px-3 py-3 ${
                  state === 'broken'
                    ? 'border-alert/35 bg-alert/[0.06]'
                    : state === 'valid'
                      ? 'border-emerald/30 bg-emerald/[0.06]'
                      : 'border-line bg-ink/40'
                }`}
              >
                <p className="flex items-center gap-2 text-[11.5px] font-medium text-paper">
                  {state === 'broken' ? (
                    <>
                      <ShieldX className="size-4 text-alert-soft" aria-hidden /> Verification failed
                    </>
                  ) : state === 'valid' ? (
                    <>
                      <ShieldCheck className="size-4 text-emerald-bright" aria-hidden /> Chain verified
                    </>
                  ) : (
                    <>
                      <Fingerprint className="size-4 text-faint" aria-hidden /> Awaiting verification
                    </>
                  )}
                </p>
                <p className="mt-1.5 text-[10.5px] leading-4 text-mute">
                  {state === 'broken'
                    ? `Entry ${brokenAt ?? '—'} does not match its predecessor’s hash. The record has been altered.`
                    : state === 'valid'
                      ? `${chain.length} entries checked. Every predecessor hash matches the stored entry hash.`
                      : 'Each entry’s prevHash must equal the following entry’s hash. Run the verification to test the chain.'}
                </p>
              </div>

              <div className="mt-3 space-y-2">
                {chain.slice(0, 4).map((event, index) => (
                  <div key={event.id} className="flex items-center gap-2">
                    <span className="font-mono text-[9px] text-faint/70">{String(index + 1).padStart(2, '0')}</span>
                    <div className="h-px flex-1 bg-line" />
                    <span className="font-mono text-[8.5px] text-faint">{event.hash.slice(0, 10)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-start gap-2 border-t border-line pt-3">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald" aria-hidden />
                <p className="text-[10px] leading-4 text-faint">
                  Server-side verification and hash persistence belong to the existing backend; this interface demonstrates
                  the presentation.
                </p>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Event types" subtitle="Across the visible window" />
            <ul className="divide-y divide-line">
              {Object.entries(
                chain.reduce<Record<string, number>>((acc, event) => {
                  const key = event.action.split('.')[0]
                  acc[key] = (acc[key] ?? 0) + 1
                  return acc
                }, {}),
              ).map(([action, count]) => (
                <li key={action} className="flex items-center justify-between px-4 py-2">
                  <span className="font-mono text-[10px] text-mute">{action}</span>
                  <span className="font-mono text-[10px] text-paper">{count}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="md"
        eyebrow="Audit entry"
        title={selected?.action ?? 'Event'}
        description={selected ? `${selected.entityType} · ${selected.entity}` : undefined}
        footer={
          selected ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] text-faint">{selected.at}</p>
              <Button size="sm" variant="outline" iconLeft={<Copy className="size-3" aria-hidden />} onClick={() => copy(selected.hash, selected.id)}>
                {copied === selected.id ? 'Copied' : 'Copy hash'}
              </Button>
            </div>
          ) : undefined
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="outline" mono>
                {selected.entity}
              </Badge>
              <Badge tone="neutral">{selected.role}</Badge>
              <span className="font-mono text-[9.5px] text-faint">{selected.id}</span>
            </div>

            <p className="text-[12px] leading-6 text-mute">{selected.detail}</p>

            <dl className="divide-y divide-line border-y border-line">
              <DetailRow label="Actor" value={selected.actor} />
              <DetailRow label="Role" value={selected.role} />
              <DetailRow label="Timestamp (UTC)" value={dateTime(selected.at)} mono />
              <DetailRow label="Source IP" value={selected.ip} mono />
              <DetailRow label="Entity type" value={selected.entityType} />
            </dl>

            <div>
              <h3 className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Hash verification</h3>
              <div className="mt-2 space-y-2">
                <div className="rounded-[9px] border border-line bg-ink/50 p-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] uppercase tracking-[0.1em] text-faint">Entry hash</p>
                    <button type="button" onClick={() => copy(selected.hash, `${selected.id}-entry`)} className="text-faint hover:text-paper" aria-label="Copy entry hash">
                      {copied === `${selected.id}-entry` ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
                    </button>
                  </div>
                  <p className="mt-1 break-all font-mono text-[10px] leading-4 text-emerald-bright">{selected.hash}</p>
                </div>
                <div className="rounded-[9px] border border-line bg-ink/50 p-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] uppercase tracking-[0.1em] text-faint">Previous entry hash</p>
                    <button type="button" onClick={() => copy(selected.prevHash, `${selected.id}-prev`)} className="text-faint hover:text-paper" aria-label="Copy previous hash">
                      {copied === `${selected.id}-prev` ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
                    </button>
                  </div>
                  <p className="mt-1 break-all font-mono text-[10px] leading-4 text-mute">{selected.prevHash}</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-[9px] border border-emerald/20 bg-emerald/[0.05] p-3">
              <Fingerprint className="mt-0.5 size-3.5 shrink-0 text-emerald-bright" aria-hidden />
              <p className="text-[10.5px] leading-4 text-mute">
                Hashes shown are illustrative values for the prototype. In production they are computed server-side and
                never editable by the client.
              </p>
            </div>
          </div>
        ) : null}
      </Drawer>
    </>
  )
}
