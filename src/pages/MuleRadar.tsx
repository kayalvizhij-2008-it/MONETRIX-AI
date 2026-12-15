import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Bookmark, Download, Radar, SearchX, ShieldAlert, Waypoints } from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { TransactionGraph } from '../components/TransactionGraph'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { SearchInput, Select } from '../components/ui/Field'
import { DetailRow, Panel, PanelHeader } from '../components/ui/Panel'
import { RiskBadge, RiskBar, ScoreRing } from '../components/ui/Risk'
import { useToast } from '../components/ui/Toast'
import { muleAccounts } from '../data/demo'
import type { GraphNode } from '../data/demo'
import { accountRef, downloadFile, money, relative, toCsv } from '../lib/format'
import { Link, useLocation } from '../lib/router'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()

const statusTone = { Monitoring: 'neutral', Escalated: 'alert', Cleared: 'emerald' } as const

export function MuleRadar() {
  const { search } = useLocation()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'risk' | 'volume'>('risk')
  const [selectedId, setSelectedId] = useState(muleAccounts[0].id)
  const [watchlist, setWatchlist] = useState<string[]>([])
  const deepLink = useMemo(() => new URLSearchParams(search).get('account'), [search])

  useEffect(() => {
    if (deepLink && muleAccounts.some((account) => account.id === deepLink)) setSelectedId(deepLink)
  }, [deepLink])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return muleAccounts
      .filter((account) =>
        `${account.holder} ${account.account} ${account.institution} ${account.region} ${account.signals.map((signal) => signal.label).join(' ')}`
          .toLowerCase()
          .includes(needle),
      )
      .sort((a, b) => (sort === 'risk' ? b.riskScore - a.riskScore : b.inbound90d - a.inbound90d))
  }, [query, sort])

  const selected = muleAccounts.find((account) => account.id === selectedId) ?? muleAccounts[0]
  const watched = watchlist.includes(selected.id)

  const networkNodes: GraphNode[] = muleAccounts.map((account) => ({
    id: account.id,
    label: account.holder.split(' ')[0],
    sublabel: accountRef(account.account),
    kind: account.riskScore >= 85 ? 'mule' : account.riskScore >= 60 ? 'merchant' : 'beneficiary',
    risk: account.riskScore,
  }))

  const networkEdges = muleAccounts.flatMap((account) =>
    account.linkedAccounts.map((target) => ({
      from: account.id,
      to: target,
      amount: Math.round(account.inbound90d / 8),
      label: 'Linked entity',
      suspicious: account.riskScore >= 70,
    })),
  )

  const cohortValue = muleAccounts.reduce((sum, account) => sum + account.inbound90d, 0)
  const escalated = muleAccounts.filter((account) => account.status === 'Escalated').length
  const meanRisk = Math.round(muleAccounts.reduce((sum, account) => sum + account.riskScore, 0) / muleAccounts.length)

  const exportAccount = () => {
    downloadFile(
      `monetrix-${selected.id}-evidence-demo.csv`,
      toCsv(
        selected.signals.map((signal) => ({
          account: selected.holder,
          signal: signal.label,
          weight: signal.weight,
          detail: signal.detail,
        })),
      ),
    )
    toast({ title: 'Risk evidence exported', description: `${selected.holder} · ${selected.signals.length} signals.`, tone: 'success' })
  }

  return (
    <>
      <PageHeader
        eyebrow="Mule account radar"
        title="Accounts scored on behaviour, not volume."
        description="Behavioural risk for accounts that move value in patterns consistent with mule activity — with the evidence behind each score."
        meta={
          <>
            <Badge tone="alert" dot>
              {escalated} escalated
            </Badge>
            <Badge tone="neutral">{muleAccounts.length} accounts in cohort</Badge>
          </>
        }
        actions={
          <>
            <Button variant="secondary" iconLeft={<Download className="size-3.5" aria-hidden />} onClick={exportAccount}>
              Export evidence
            </Button>
            <Button
              variant={watched ? 'primary' : 'outline'}
              iconLeft={<Bookmark className="size-3.5" aria-hidden />}
              onClick={() => {
                setWatchlist((current) =>
                  current.includes(selected.id) ? current.filter((id) => id !== selected.id) : [...current, selected.id],
                )
                toast({
                  title: watched ? 'Removed from watchlist' : 'Added to watchlist',
                  description: `${selected.holder} · local prototype state.`,
                  tone: watched ? 'info' : 'success',
                })
              }}
            >
              {watched ? 'On watchlist' : 'Add to watchlist'}
            </Button>
          </>
        }
      />

      <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Cohort size', value: String(muleAccounts.length), note: 'accounts under behavioural review' },
          { label: 'Mean risk', value: String(meanRisk), note: 'fused behavioural score' },
          { label: 'Value monitored', value: money(cohortValue), note: '90-day inbound volume' },
          { label: 'Escalated', value: String(escalated), note: 'linked to open investigations' },
        ].map((stat) => (
          <Panel key={stat.label} className="px-4 py-3">
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
            <p className="mt-1 font-mono text-[16px] tabular text-paper">{stat.value}</p>
            <p className="text-[9.5px] text-faint">{stat.note}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[350px_minmax(0,1fr)]">
        <Panel className="flex max-h-[calc(100dvh-260px)] min-h-[420px] flex-col">
          <div className="space-y-2 border-b border-line p-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Search account, holder, signal…" aria-label="Search accounts" />
            <div className="flex items-center gap-2">
              <Select value={sort} onChange={(event) => setSort(event.target.value as 'risk' | 'volume')} aria-label="Sort accounts" className="flex-1">
                <option value="risk">Sort by risk</option>
                <option value="volume">Sort by volume</option>
              </Select>
              <Badge tone="neutral">{filtered.length}</Badge>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <EmptyState
                icon={<SearchX className="size-4" aria-hidden />}
                title="No accounts match"
                description="Try a holder name, institution or behavioural signal."
                compact
              />
            ) : (
              <ul className="space-y-1">
                {filtered.map((account) => {
                  const active = account.id === selected.id
                  return (
                    <li key={account.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(account.id)}
                        aria-pressed={active}
                        className={`w-full rounded-[10px] border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-emerald/30 bg-emerald/[0.07]'
                            : 'border-transparent hover:border-line hover:bg-paper/[0.025]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-medium text-paper">{account.holder}</p>
                            <p className="mt-0.5 truncate font-mono text-[9.5px] text-faint">
                              {accountRef(account.account)} · {account.region}
                            </p>
                          </div>
                          <RiskBadge score={account.riskScore} showScore={false} />
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <RiskBar score={account.riskScore} className="flex-1" />
                          <span className="font-mono text-[9px] text-faint">{account.signals.length} signals</span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="border-t border-line px-3 py-2.5">
            <p className="text-[10px] text-faint">Cohort membership is a demonstration selection.</p>
          </div>
        </Panel>

        <div className="min-w-0 space-y-3">
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-5">
              <div className="flex items-center gap-4">
                <ScoreRing score={selected.riskScore} size={78} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-paper">{selected.holder}</h2>
                    <Badge tone={statusTone[selected.status]} dot>
                      {selected.status}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[10.5px] text-faint">
                    {accountRef(selected.account)} · {selected.institution}
                  </p>
                  <p className="mt-1.5 text-[11px] text-mute">
                    Account age {selected.openedDaysAgo} days · last activity {relative(selected.lastActivity, NOW)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.cases.length ? (
                  <Button size="sm" variant="secondary" href={`/app/investigations?case=${selected.cases[0]}`} iconRight={<ArrowRight className="size-3" aria-hidden />}>
                    Open {selected.cases[0]}
                  </Button>
                ) : (
                  <Badge tone="emerald">No open case</Badge>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    toast({ title: 'Monitoring note queued', description: 'Investigator notes persist through the case API when connected.', tone: 'info' })
                  }
                >
                  Add note
                </Button>
              </div>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-[1fr_1fr]">
              <div>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.1em] text-faint">Evidence-based risk explanation</h3>
                <ul className="mt-3 space-y-3">
                  {selected.signals.map((signal) => (
                    <li key={signal.label}>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[12px] text-paper/90">{signal.label}</p>
                        <span className="font-mono text-[10px] text-gold">+{signal.weight}</span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-paper/8">
                        <div className="h-full rounded-full bg-gold/70" style={{ width: `${(signal.weight / 40) * 100}%` }} />
                      </div>
                      <p className="mt-1 text-[10.5px] leading-4 text-faint">{signal.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.1em] text-faint">Account behaviour</h3>
                <dl className="mt-2 divide-y divide-line">
                  <DetailRow label="Inbound · 90d" value={money(selected.inbound90d)} mono />
                  <DetailRow label="Outbound · 90d" value={money(selected.outbound90d)} mono />
                  <DetailRow
                    label="Pass-through ratio"
                    value={`${((selected.outbound90d / selected.inbound90d) * 100).toFixed(1)}%`}
                    mono
                  />
                  <DetailRow label="Peak velocity" value={selected.velocity} />
                  <DetailRow label="Account age" value={`${selected.openedDaysAgo} days`} />
                  <DetailRow label="Linked accounts" value={String(selected.linkedAccounts.length)} mono />
                </dl>
                <div className="mt-3 flex items-start gap-2 rounded-[9px] border border-alert/20 bg-alert/[0.05] px-3 py-2">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-alert-soft" aria-hidden />
                  <p className="text-[10.5px] leading-4 text-mute">
                    A high score is a signal for review, not a finding of wrongdoing. Any restriction requires officer
                    approval and the beneficiary institution’s cooperation.
                  </p>
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Account relationship network"
              subtitle="Shared devices, counterparties and linked entities across the cohort"
              action={
                <span className="inline-flex items-center gap-1.5 text-[10px] text-faint">
                  <Waypoints className="size-3" aria-hidden /> drag · zoom · select
                </span>
              }
            />
            <TransactionGraph
              nodes={networkNodes}
              edges={networkEdges}
              selectedId={selected.id}
              onSelect={(node) => {
                const account = muleAccounts.find((entry) => entry.id === node.id)
                if (account) setSelectedId(account.id)
              }}
              height={360}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[10px] text-faint">
                <Radar className="size-3" aria-hidden /> Node size reflects fused behavioural risk
              </p>
              <Link href="/app/transactions" className="text-[10.5px] text-emerald-bright hover:text-paper">
                Trace a transaction instead
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}
