import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  Download,
  Filter,
  RotateCcw,
  SearchX,
  ShieldAlert,
  Waypoints,
} from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { TransactionGraph } from '../components/TransactionGraph'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, MoneyInput, SearchInput, Select } from '../components/ui/Field'
import { DetailRow, Panel, PanelHeader } from '../components/ui/Panel'
import { RiskBadge, ScoreRing, RiskBar } from '../components/ui/Risk'
import { Tabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { transactions, traceGraph } from '../data/demo'
import type { Transaction } from '../data/demo'
import { accountRef, dateTime, downloadFile, money, num, relative, toCsv } from '../lib/format'
import { navigate, useLocation } from '../lib/router'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()

type SortKey = 'timestamp' | 'amount' | 'riskScore'
type DetailTab = 'overview' | 'trace' | 'timeline'

const statusTone = {
  Flagged: 'gold',
  'Under review': 'neutral',
  Escalated: 'alert',
  Cleared: 'emerald',
  'Hold proposed': 'alert',
} as const

const channels = ['Wire', 'ACH', 'Card', 'UPI', 'RTGS', 'Crypto on-ramp'] as const

export function Transactions() {
  const { search: locationSearch } = useLocation()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [risk, setRisk] = useState('all')
  const [channel, setChannel] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'timestamp', dir: 'desc' })
  const [advanced, setAdvanced] = useState(false)
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [country, setCountry] = useState('all')
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [detailTab, setDetailTab] = useState<DetailTab>('overview')

  const deepLink = useMemo(() => new URLSearchParams(locationSearch).get('txn'), [locationSearch])

  useEffect(() => {
    if (!deepLink) return
    const match = transactions.find((tx) => tx.id === deepLink)
    if (match) {
      setSelected(match)
      setDetailTab('overview')
    }
  }, [deepLink])

  const countries = useMemo(
    () => Array.from(new Set(transactions.flatMap((tx) => [tx.sender.country, tx.receiver.country]))).sort(),
    [],
  )

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const rows = transactions.filter((tx) => {
      const haystack = `${tx.id} ${tx.sender.name} ${tx.receiver.name} ${tx.sender.account} ${tx.receiver.account} ${tx.narration} ${tx.indicators.join(' ')}`.toLowerCase()
      if (needle && !haystack.includes(needle)) return false
      if (risk !== 'all') {
        const level = tx.riskScore >= 85 ? 'critical' : tx.riskScore >= 70 ? 'high' : tx.riskScore >= 45 ? 'medium' : 'low'
        if (level !== risk) return false
      }
      if (channel !== 'all' && tx.channel !== channel) return false
      if (status !== 'all' && tx.status !== status) return false
      if (minAmount && tx.amount < Number(minAmount)) return false
      if (maxAmount && tx.amount > Number(maxAmount)) return false
      if (country !== 'all' && tx.sender.country !== country && tx.receiver.country !== country) return false
      return true
    })
    return rows.sort((a, b) => {
      const direction = sort.dir === 'asc' ? 1 : -1
      if (sort.key === 'amount') return (a.amount - b.amount) * direction
      if (sort.key === 'riskScore') return (a.riskScore - b.riskScore) * direction
      return (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) * direction
    })
  }, [query, risk, channel, status, minAmount, maxAmount, country, sort])

  const activeFilters = [risk, channel, status, country].filter((value) => value !== 'all').length + (minAmount || maxAmount ? 1 : 0)

  const reset = () => {
    setQuery('')
    setRisk('all')
    setChannel('all')
    setStatus('all')
    setCountry('all')
    setMinAmount('')
    setMaxAmount('')
    toast({ title: 'Filters cleared', tone: 'info' })
  }

  const exportRows = () => {
    downloadFile(
      'monetrix-transactions-demo.csv',
      toCsv(
        filtered.map((tx) => ({
          transaction_id: tx.id,
          timestamp: tx.timestamp,
          amount_usd: tx.amount,
          channel: tx.channel,
          sender: tx.sender.name,
          receiver: tx.receiver.name,
          risk_score: tx.riskScore,
          status: tx.status,
          indicators: tx.indicators.join(' | '),
        })),
      ),
    )
    toast({ title: `${filtered.length} transactions exported`, description: 'Demonstration dataset only.', tone: 'success' })
  }

  const toggleSort = (key: SortKey) =>
    setSort((current) => ({ key, dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc' }))

  const totals = filtered.reduce(
    (acc, tx) => ({ value: acc.value + tx.amount, risk: acc.risk + tx.riskScore, flagged: acc.flagged + (tx.riskScore >= 70 ? 1 : 0) }),
    { value: 0, risk: 0, flagged: 0 },
  )

  const closeDrawer = () => {
    setSelected(null)
    if (deepLink) navigate('/app/transactions', { replace: true })
  }

  const traceAvailable = selected?.caseId === 'CASE-2291'

  return (
    <>
      <PageHeader
        eyebrow="Transaction intelligence"
        title="Follow the money, hop by hop."
        description="Search every monitored event, inspect fused risk drivers and expand a trace across institutions. This explorer reads from the demonstration dataset."
        meta={
          <>
            <Badge tone="neutral" mono>
              14 events
            </Badge>
            <Badge tone="gold" dot>
              7 above escalation threshold
            </Badge>
          </>
        }
        actions={
          <>
            <Button variant="secondary" iconLeft={<Download className="size-3.5" aria-hidden />} onClick={exportRows}>
              Export filtered
            </Button>
            <Button variant="primary" href="/app/investigations?case=CASE-2291" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
              Open case CASE-2291
            </Button>
          </>
        }
      />

      <Panel className="mb-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search transaction ID, party, account or indicator…"
            className="min-w-[220px] flex-1"
            aria-label="Search transactions"
          />
          <Select value={risk} onChange={(event) => setRisk(event.target.value)} aria-label="Risk level" className="w-auto min-w-[128px]">
            <option value="all">All risk levels</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
          <Select value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Channel" className="w-auto min-w-[118px]">
            <option value="all">All channels</option>
            {channels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status" className="w-auto min-w-[130px]">
            <option value="all">All statuses</option>
            {Object.keys(statusTone).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Button
            variant={advanced || activeFilters ? 'secondary' : 'outline'}
            iconLeft={<Filter className="size-3.5" aria-hidden />}
            onClick={() => setAdvanced((value) => !value)}
            aria-expanded={advanced}
          >
            Advanced{activeFilters ? ` · ${activeFilters}` : ''}
          </Button>
        </div>

        {advanced ? (
          <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Minimum amount" htmlFor="min-amount">
              <MoneyInput id="min-amount" value={minAmount} onChange={setMinAmount} placeholder="0.00" />
            </Field>
            <Field label="Maximum amount" htmlFor="max-amount">
              <MoneyInput id="max-amount" value={maxAmount} onChange={setMaxAmount} placeholder="250,000.00" />
            </Field>
            <Field label="Counterparty country">
              <Select value={country} onChange={(event) => setCountry(event.target.value)}>
                <option value="all">Any country</option>
                {countries.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex items-end">
              <Button variant="ghost" full iconLeft={<RotateCcw className="size-3.5" aria-hidden />} onClick={reset}>
                Reset all filters
              </Button>
            </div>
          </div>
        ) : null}
      </Panel>

      <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Matching events', value: num(filtered.length), note: `of ${transactions.length} demo events` },
          { label: 'Value in view', value: money(totals.value), note: 'sum of filtered amounts' },
          { label: 'Above threshold', value: num(totals.flagged), note: 'risk ≥ 70' },
          {
            label: 'Mean risk',
            value: filtered.length ? (totals.risk / filtered.length).toFixed(0) : '—',
            note: 'fused score',
          },
        ].map((stat) => (
          <Panel key={stat.label} className="px-4 py-3">
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
            <p className="mt-1 font-mono text-[16px] tabular text-paper">{stat.value}</p>
            <p className="text-[9.5px] text-faint">{stat.note}</p>
          </Panel>
        ))}
      </div>

      <Panel className="overflow-hidden">
        <PanelHeader
          title="Transaction explorer"
          subtitle="Select a row to inspect senders, receivers, indicators and tracing."
          action={
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{filtered.length} rows</Badge>
              <Button size="sm" variant="ghost" onClick={() => setSort({ key: 'timestamp', dir: 'desc' })}>
                Newest first
              </Button>
            </div>
          }
        />

        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<SearchX className="size-5" aria-hidden />}
              title="No transactions match these filters"
              description="Try widening the risk band, clearing the amount range, or searching for a party or account reference."
              action={
                <Button variant="outline" size="sm" onClick={reset} iconLeft={<RotateCcw className="size-3.5" aria-hidden />}>
                  Clear filters
                </Button>
              }
              compact
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2.5 font-medium">Transaction</th>
                  <th className="px-4 py-2.5 font-medium">Channel</th>
                  <th className="px-4 py-2.5 font-medium">
                    <button type="button" onClick={() => toggleSort('amount')} className="inline-flex items-center gap-1 hover:text-paper">
                      Amount <ArrowDownUp className="size-3" aria-hidden />
                    </button>
                  </th>
                  <th className="px-4 py-2.5 font-medium">
                    <button type="button" onClick={() => toggleSort('riskScore')} className="inline-flex items-center gap-1 hover:text-paper">
                      Risk <ArrowDownUp className="size-3" aria-hidden />
                    </button>
                  </th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 text-right font-medium">
                    <button type="button" onClick={() => toggleSort('timestamp')} className="inline-flex items-center gap-1 hover:text-paper">
                      Time <ArrowDownUp className="size-3" aria-hidden />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((tx) => (
                  <tr key={tx.id}>
                    <td className="max-w-[360px] px-4 py-3">
                      <button type="button" onClick={() => { setSelected(tx); setDetailTab('overview') }} className="group block w-full text-left">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[12.5px] text-paper group-hover:text-emerald-bright">
                            {tx.sender.name}
                          </span>
                          <ArrowRight className="size-3 shrink-0 text-faint" aria-hidden />
                          <span className="truncate text-[12.5px] text-paper/80">{tx.receiver.name}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-2 font-mono text-[9.5px] text-faint">
                          {tx.id} · {tx.indicators[0]}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[10.5px] text-mute">{tx.channel}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular text-paper">{money(tx.amount)}</td>
                    <td className="px-4 py-3">
                      <RiskBadge score={tx.riskScore} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone[tx.status]}>{tx.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono text-[10px] text-faint">{relative(tx.timestamp, NOW)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
          <p className="text-[10px] text-faint">
            Demonstration dataset · {filtered.length} of {transactions.length} events · no live core-banking connection
          </p>
          <p className="font-mono text-[9.5px] text-faint">{activeFilters ? `${activeFilters} filters active` : 'No filters'}</p>
        </div>
      </Panel>

      <Drawer
        open={Boolean(selected)}
        onClose={closeDrawer}
        size="lg"
        eyebrow="Transaction intelligence"
        title={selected ? money(selected.amount) : 'Transaction'}
        description={selected ? `${selected.id.toUpperCase()} · ${selected.channel} · ${dateTime(selected.timestamp)}` : undefined}
        footer={
          selected ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10px] text-faint">
                <ShieldAlert className="size-3 text-gold" aria-hidden /> Actions require compliance officer approval
              </p>
              <div className="flex gap-2">
                {selected.caseId ? (
                  <Button variant="outline" size="sm" href={`/app/investigations?case=${selected.caseId}`}>
                    Open {selected.caseId}
                  </Button>
                ) : null}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    toast({
                      title: 'Hold request drafted',
                      description: 'A compliance officer must approve before any account is held. Not persisted in this prototype.',
                      tone: 'info',
                    })
                  }
                >
                  Propose temporary hold
                </Button>
              </div>
            </div>
          ) : undefined
        }
      >
        {selected ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-line bg-ink/50 p-4">
              <div className="flex items-center gap-4">
                <ScoreRing score={selected.riskScore} size={66} />
                <div>
                  <RiskBadge score={selected.riskScore} />
                  <p className="mt-1.5 text-[11.5px] text-mute">
                    {selected.indicators.length} risk drivers · {selected.status}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">Settlement value</p>
                <p className="font-mono text-[22px] tabular text-paper">{money(selected.amount)}</p>
                <p className="font-mono text-[9.5px] text-faint">{selected.currency} · {selected.channel}</p>
              </div>
            </div>

            <Tabs
              className="mt-4"
              tabs={[
                { value: 'overview', label: 'Overview' },
                { value: 'trace', label: 'Trace graph' },
                { value: 'timeline', label: 'Event timeline' },
              ]}
              value={detailTab}
              onChange={setDetailTab}
            />

            {detailTab === 'overview' ? (
              <div className="pt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <PartyCard title="Sender" party={selected.sender} />
                  <PartyCard title="Receiver" party={selected.receiver} />
                </div>

                <div className="mt-5">
                  <h3 className="text-[12px] font-medium uppercase tracking-[0.1em] text-faint">Suspicious indicators</h3>
                  <ul className="mt-2.5 space-y-2">
                    {selected.indicators.map((indicator, index) => (
                      <li key={indicator} className="flex items-start gap-2.5 rounded-[9px] border border-line bg-surface/40 px-3 py-2">
                        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border border-gold/30 bg-gold/10 font-mono text-[8px] text-gold">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11.5px] text-paper/90">{indicator}</p>
                          <p className="mt-0.5 text-[10.5px] leading-4 text-faint">{explainIndicator(indicator)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="mt-5 divide-y divide-line border-y border-line">
                  <DetailRow label="Narration" value={selected.narration} />
                  <DetailRow label="Sender institution" value={selected.sender.institution} />
                  <DetailRow label="Receiver institution" value={selected.receiver.institution} />
                  <DetailRow label="Risk level" value={<RiskBar score={selected.riskScore} className="w-32" />} />
                  <DetailRow label="Linked case" value={selected.caseId ?? 'Not linked'} mono={Boolean(selected.caseId)} />
                </dl>

                <div className="mt-4 flex items-start gap-2 rounded-[9px] border border-line bg-ink/50 px-3 py-2.5">
                  <Waypoints className="mt-0.5 size-3.5 shrink-0 text-emerald" aria-hidden />
                  <p className="text-[10.5px] leading-5 text-mute">
                    Indicators are rule and model outputs from the demonstration dataset. In production these come from
                    the existing detection engine via the API layer.
                  </p>
                </div>
              </div>
            ) : null}

            {detailTab === 'trace' ? (
              <div className="pt-4">
                {traceAvailable ? (
                  <>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] text-mute">Cedarline corridor · trace depth 4</p>
                      <Badge tone="gold" dot>
                        Demonstration trace
                      </Badge>
                    </div>
                    <div className="rounded-[12px] border border-line bg-ink/40">
                      <TransactionGraph nodes={traceGraph.nodes} edges={traceGraph.edges} height={340} selectedId="n2" />
                    </div>
                    <p className="mt-2 text-[10.5px] leading-5 text-faint">
                      Scroll to zoom, drag to pan, select a node to hold it in focus. Graph data is illustrative of the
                      tracing engine’s output shape.
                    </p>
                  </>
                ) : (
                  <EmptyState
                    icon={<Waypoints className="size-5" aria-hidden />}
                    title="No multi-hop trace attached"
                    description="This event has not been expanded into a trace in the demonstration dataset. In production the tracing engine would populate hops from the linked case."
                    compact
                  />
                )}
              </div>
            ) : null}

            {detailTab === 'timeline' ? (
              <div className="pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] text-mute">Event and scoring timeline</p>
                  <span className="font-mono text-[9.5px] text-faint">UTC</span>
                </div>
                <ol className="relative border-l border-line pl-4">
                  {[
                    { title: 'Transaction received', detail: `${selected.channel} message accepted from ${selected.sender.institution}`, offset: '-4m' },
                    { title: 'Risk scored', detail: `Fused score ${selected.riskScore} · ${selected.indicators.length} drivers`, offset: '-3m' },
                    { title: 'Indicators attached', detail: selected.indicators.join(' · '), offset: '-2m' },
                    { title: 'Case linkage', detail: selected.caseId ? `Linked to ${selected.caseId}` : 'No case linkage', offset: '-1m' },
                    { title: 'Status', detail: `${selected.status} · awaiting analyst review`, offset: 'now' },
                  ].map((event, index) => (
                    <li key={event.title} className="relative pb-4 last:pb-0">
                      <span aria-hidden className="absolute -left-[21px] top-1 size-1.5 rounded-full bg-emerald" />
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[12px] text-paper/90">{event.title}</p>
                          <p className="mt-0.5 text-[10.5px] leading-4 text-faint">{event.detail}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[9px] text-faint">{event.offset}</span>
                      </div>
                      {index < 4 ? <div className="mt-2 h-px w-full bg-line/60" /> : null}
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-[10px] text-faint">Offsets are relative for illustration; exact timestamps come from the backend event store.</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </>
  )
}

function PartyCard({ title, party }: { title: string; party: Transaction['sender'] }) {
  return (
    <div className="rounded-[11px] border border-line bg-surface/40 p-3.5">
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">{title}</p>
      <p className="mt-1.5 text-[12.5px] font-medium text-paper">{party.name}</p>
      <p className="mt-0.5 font-mono text-[10px] text-mute">{accountRef(party.account)}</p>
      <div className="mt-2.5 space-y-1 border-t border-line pt-2 text-[10.5px] text-faint">
        <p>{party.institution}</p>
        <p>
          {party.country} · {party.segment ?? 'Unclassified'}
        </p>
      </div>
    </div>
  )
}

function explainIndicator(indicator: string) {
  if (indicator.toLowerCase().includes('pass-through')) return 'Inbound value leaves the account within the observation window.'
  if (indicator.toLowerCase().includes('layering')) return 'Value moves through multiple accounts to obscure its origin.'
  if (indicator.toLowerCase().includes('round-value')) return 'Amounts cluster at round figures inconsistent with the narration.'
  if (indicator.toLowerCase().includes('sanction')) return 'A screening near-match requires manual adjudication.'
  if (indicator.toLowerCase().includes('device')) return 'A fingerprint is shared with other accounts or sessions.'
  if (indicator.toLowerCase().includes('velocity')) return 'Transfer frequency exceeds the peer cohort baseline.'
  return 'Signal supplied by the detection model and linked to the underlying records.'
}

