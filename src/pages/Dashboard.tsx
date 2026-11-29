import { useEffect, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Download,
  FileWarning,
  Globe2,
  Radar,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react'

import { DonutChart, TrendChart } from '../components/charts/Charts'
import { GeoGlobe } from '../components/GeoGlobe'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { DetailRow, Panel, PanelHeader } from '../components/ui/Panel'
import { Metric } from '../components/ui/Metric'
import { RiskBar } from '../components/ui/Risk'
import { Segmented } from '../components/ui/Tabs'
import { Skeleton, SkeletonPanel, SkeletonTable } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import {
  activitySeries,
  alerts,
  dashboardKpis,
  fraudTrend,
  investigationActivity,
  riskDistribution,
  riskRegions,
} from '../data/demo'
import type { Alert } from '../data/demo'
import { dateTime, downloadFile, moneyCompact, num, relative, toCsv } from '../lib/format'
import { Link } from '../lib/router'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()
type Period = '24h' | '7d' | '30d'
const periodPoints: Record<Period, number> = { '24h': 3, '7d': 6, '30d': activitySeries.length }

const investigationStatusTone = {
  New: 'emerald',
  'In review': 'neutral',
  'Awaiting approval': 'gold',
  Closed: 'outline',
} as const

export function Dashboard() {
  const [period, setPeriod] = useState<Period>('30d')
  const [loading, setLoading] = useState(true)
  const [activeAlert, setActiveAlert] = useState<Alert | null>(null)
  const [activeRegion, setActiveRegion] = useState<string | null>(riskRegions[0].id)
  const toast = useToast()

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 420)
    return () => window.clearTimeout(timer)
  }, [])

  const activity = activitySeries.slice(-periodPoints[period])
  const totalDonut = riskDistribution.reduce((sum, item) => sum + item.value, 0)

  const exportSnapshot = () => {
    const rows = investigationActivity.map((item) => ({
      case_id: item.id,
      title: item.title,
      lead: item.lead,
      status: item.status,
      priority: item.priority,
      risk_score: item.riskScore,
      amount_at_risk: item.amountAtRisk,
      opened_at: item.openedAt,
    }))
    downloadFile('monetrix-command-centre-demo.csv', toCsv(rows))
    toast({ title: 'Command centre snapshot exported', description: 'Demonstration records only — 5 cases.', tone: 'success' })
  }

  if (loading) {
    return (
      <>
        <div className="mb-6">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-3 h-8 w-80" />
          <Skeleton className="mt-3 h-3.5 w-[420px]" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonPanel key={index} />
          ))}
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.7fr_1fr]">
          <SkeletonPanel className="h-[340px]" />
          <SkeletonPanel className="h-[340px]" />
        </div>
        <div className="mt-3 rounded-[18px] border border-line">
          <SkeletonTable rows={5} columns={5} />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Command centre"
        title="Financial crime, in one view."
        description="Monitored volume, fused fraud signals and live case load across Meridian Federal's financial crime unit."
        meta={
          <>
            <Badge tone="emerald" dot>
              Monitoring active
            </Badge>
            <span className="font-mono text-[10.5px] text-faint">Last sync 42s ago · demonstration environment</span>
          </>
        }
        actions={
          <>
            <Segmented
              label="Reporting period"
              value={period}
              onChange={setPeriod}
              options={[
                { value: '24h', label: '24h' },
                { value: '7d', label: '7d' },
                { value: '30d', label: '30d' },
              ]}
            />
            <Button size="md" variant="secondary" iconLeft={<Download className="size-3.5" aria-hidden />} onClick={exportSnapshot}>
              Export view
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Transactions monitored"
          value={num(dashboardKpis.transactionsMonitored)}
          delta={dashboardKpis.monitoredDelta}
          icon={<Activity className="size-4" aria-hidden />}
          spark={[62, 68, 65, 72, 70, 78, 74, 82, 86, 84, 91, 95]}
          footnote="Streaming across 6 channels"
        />
        <Metric
          label="Suspicious transactions"
          value={num(dashboardKpis.suspiciousTransactions)}
          delta={dashboardKpis.suspiciousDelta}
          lowerIsBetter
          icon={<TriangleAlert className="size-4" aria-hidden />}
          tone="gold"
          spark={[46, 52, 48, 56, 51, 62, 58, 67, 63, 71, 66, 61]}
          footnote="1,284 flagged · 62 awaiting triage"
        />
        <Metric
          label="High-risk accounts"
          value={num(dashboardKpis.highRiskAccounts)}
          delta={dashboardKpis.highRiskDelta}
          lowerIsBetter
          icon={<Radar className="size-4" aria-hidden />}
          tone="alert"
          spark={[34, 38, 36, 42, 40, 46, 44, 49, 47, 52, 51, 55]}
          footnote="8 in the escalation cohort"
        />
        <Metric
          label="Active investigations"
          value={num(dashboardKpis.activeInvestigations)}
          delta={dashboardKpis.investigationsDelta}
          icon={<FileWarning className="size-4" aria-hidden />}
          spark={[28, 31, 30, 34, 33, 38, 37, 40, 42, 44, 45, 47]}
          footnote="5 visible in this demo workspace"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_1fr]">
        <Panel>
          <PanelHeader
            title="Transaction activity"
            subtitle={`Monitored volume · ${period === '24h' ? 'last 24 hours' : period === '7d' ? 'last 7 days' : 'last 30 days'}`}
            action={<Badge tone="neutral">Demo series</Badge>}
          />
          <div className="px-4 pb-3 pt-4">
            <TrendChart
              data={activity.map((point) => ({ ...point, transactions: point.transactions })) as unknown as Array<Record<string, string | number>>}
              xKey="day"
              series={[{ key: 'transactions', label: 'Transactions monitored', color: '#7C5CFF' }]}
              height={248}
              yTickFormatter={moneyCompact}
              valueFormatter={(value) => num(value)}
            />
          </div>
          <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
            {[
              { label: 'Peak day', value: '94,800', note: '29 Nov' },
              { label: 'Average / day', value: '83,470', note: '30-day mean' },
              { label: 'Channel share', value: '68%', note: 'Wire + ACH' },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-2.5">
                <p className="text-[9.5px] uppercase tracking-[0.1em] text-faint">{stat.label}</p>
                <p className="mt-1 font-mono text-[12.5px] text-paper">{stat.value}</p>
                <p className="text-[9.5px] text-faint">{stat.note}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Fraud risk distribution" subtitle="Scored events in the demo cohort" action={<Link href="/app/analytics" className="text-[10.5px] text-emerald-bright hover:text-paper">Details</Link>} />
          <div className="px-5 pb-5 pt-5">
            <DonutChart
              data={riskDistribution.map((item) => ({ name: item.level, value: item.value, color: item.color }))}
              centreLabel="scored events"
              centreValue={num(totalDonut)}
            />
            <ul className="mt-4 space-y-2">
              {riskDistribution.map((item) => (
                <li key={item.level} className="flex items-center gap-2.5">
                  <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="flex-1 text-[11.5px] text-mute">{item.level}</span>
                  <span className="font-mono text-[11px] tabular text-paper">{num(item.value)}</span>
                  <span className="w-9 text-right font-mono text-[10px] text-faint">
                    {((item.value / totalDonut) * 100).toFixed(0)}%
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-2 rounded-[9px] border border-alert/20 bg-alert/[0.05] px-2.5 py-2">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-alert-soft" aria-hidden />
              <p className="text-[10.5px] leading-4 text-mute">84 critical events require triage within the 4-hour service level.</p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_1fr]">
        <Panel>
          <PanelHeader
            title="Fraud trend"
            subtitle="Detected versus prevented signals, by week"
            action={
              <div className="flex items-center gap-3 text-[10px] text-mute">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="h-0.5 w-3 rounded bg-emerald" /> Detected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="h-0.5 w-3 rounded bg-gold" /> Prevented
                </span>
              </div>
            }
          />
          <div className="px-4 pb-4 pt-4">
            <TrendChart
              data={fraudTrend as unknown as Array<Record<string, string | number>>}
              xKey="week"
              series={[
                { key: 'detected', label: 'Detected', color: '#7C5CFF' },
                { key: 'prevented', label: 'Prevented', color: '#D7FF5F' },
              ]}
              height={210}
              showLegend={false}
              valueFormatter={(value) => num(value)}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
            <p className="text-[10.5px] text-faint">
              Prevented ratio <span className="font-mono text-emerald-bright">87.9%</span> this week
            </p>
            <p className="font-mono text-[10px] text-faint">Value at risk trend −12.4%</p>
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Geographic risk"
            subtitle="Signal origin corridors"
            action={<Globe2 className="size-4 text-faint" aria-hidden />}
          />
          <div className="px-2 pt-1">
            <GeoGlobe
              regions={riskRegions}
              activeId={activeRegion ?? undefined}
              onHover={(id) => setActiveRegion(id ?? activeRegion)}
            />
          </div>
          <ul className="border-t border-line px-4 py-3">
            {riskRegions.slice(0, 3).map((region) => (
              <li key={region.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveRegion(region.id)}
                  onFocus={() => setActiveRegion(region.id)}
                  onClick={() => setActiveRegion(region.id)}
                  className="flex w-full items-center gap-2.5 rounded-[6px] py-1.5 text-left transition-colors hover:bg-paper/[0.03]"
                >
                  <span className="w-[92px] shrink-0 truncate text-[11px] text-mute">{region.region}</span>
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-paper/8">
                    <span className="block h-full rounded-full bg-emerald/70" style={{ width: `${region.share}%` }} />
                  </span>
                  <span className="w-8 text-right font-mono text-[10px] text-paper">{region.signals}</span>
                  <span className={`w-11 text-right font-mono text-[9.5px] ${region.trend > 0 ? 'text-alert-soft' : 'text-emerald-bright'}`}>
                    {region.trend > 0 ? '+' : ''}
                    {region.trend}%
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link href="/app/analytics" className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[10.5px] text-mute transition-colors hover:bg-paper/[0.02] hover:text-paper">
            Full corridor analysis <ArrowRight className="size-3" aria-hidden />
          </Link>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.65fr]">
        <Panel>
          <PanelHeader
            title="Recent alerts"
            subtitle="Highest-confidence signals first"
            action={<Badge tone="emerald">{alerts.filter((alert) => !alert.acknowledged).length} new</Badge>}
          />
          <ul className="divide-y divide-line">
            {alerts.slice(0, 5).map((alert) => (
              <li key={alert.id}>
                <button
                  type="button"
                  onClick={() => setActiveAlert(alert)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-paper/[0.025]"
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                      alert.severity === 'critical' ? 'bg-alert' : alert.severity === 'high' ? 'bg-gold' : 'bg-emerald'
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[12px] font-medium text-paper">{alert.title}</span>
                      <span className="shrink-0 font-mono text-[9.5px] text-faint">{relative(alert.timestamp, NOW)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-faint">{alert.entity}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-2.5">
            <Link href="/app/transactions" className="inline-flex items-center gap-1 text-[10.5px] text-emerald-bright hover:text-paper">
              Open transaction explorer <ArrowRight className="size-3" aria-hidden />
            </Link>
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Investigation activity"
            subtitle="Cases assigned in this workspace"
            action={
              <Link href="/app/investigations" className="inline-flex items-center gap-1 text-[10.5px] text-emerald-bright hover:text-paper">
                Workspace <ArrowRight className="size-3" aria-hidden />
              </Link>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2 font-medium">Case</th>
                  <th className="px-4 py-2 font-medium">Lead</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Risk</th>
                  <th className="px-4 py-2 text-right font-medium">At risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {investigationActivity.map((item) => (
                  <tr key={item.id} className="group transition-colors hover:bg-paper/[0.025]">
                    <td className="px-4 py-2.5">
                      <Link href={`/app/investigations?case=${item.id}`} className="block">
                        <span className="font-mono text-[10px] text-emerald-bright">{item.id}</span>
                        <span className="mt-0.5 block max-w-[230px] truncate text-[11.5px] text-paper/90">{item.title}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-mute">{item.lead}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={investigationStatusTone[item.status]}>{item.status}</Badge>
                    </td>
                    <td className="w-24 px-4 py-2.5">
                      <RiskBar score={item.riskScore} />
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[11px] tabular text-paper">
                      {moneyCompact(item.amountAtRisk)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
            <p className="text-[10px] text-faint">Showing 5 demonstration cases</p>
            <p className="font-mono text-[9.5px] text-faint">P1 · 2 open</p>
          </div>
        </Panel>
      </div>

      <Drawer
        open={Boolean(activeAlert)}
        onClose={() => setActiveAlert(null)}
        eyebrow="Signal detail"
        title={activeAlert?.title ?? 'Alert'}
        description={activeAlert ? `${activeAlert.entity} · ${dateTime(activeAlert.timestamp)}` : undefined}
        size="sm"
        footer={
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-faint">Demonstration signal</p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  toast({ title: 'Alert acknowledged', description: 'Recorded locally for this prototype session.', tone: 'success' })
                  setActiveAlert(null)
                }}
              >
                Acknowledge
              </Button>
              <Button
                variant="primary"
                size="sm"
                href={activeAlert?.transactionId ? `/app/transactions?txn=${activeAlert.transactionId}` : '/app/transactions'}
                onClick={() => setActiveAlert(null)}
              >
                Inspect transaction
              </Button>
            </div>
          </div>
        }
      >
        {activeAlert ? (
          <div>
            <div className="flex items-center gap-2">
              <Badge tone={activeAlert.severity === 'critical' ? 'alert' : activeAlert.severity === 'high' ? 'gold' : 'emerald'} dot>
                {activeAlert.severity}
              </Badge>
              <span className="font-mono text-[10px] text-faint">{activeAlert.id}</span>
            </div>
            <p className="mt-3 text-[12.5px] leading-6 text-mute">{activeAlert.detail}</p>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              <DetailRow label="Entity" value={activeAlert.entity} />
              <DetailRow label="Raised" value={dateTime(activeAlert.timestamp)} mono />
              <DetailRow label="Status" value={activeAlert.acknowledged ? 'Acknowledged' : 'Unacknowledged'} />
              <DetailRow
                label="Linked record"
                value={activeAlert.transactionId ? activeAlert.transactionId.toUpperCase() : '—'}
                mono
              />
            </dl>
            <div className="mt-4 rounded-[10px] border border-line bg-ink/50 p-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Why this fired</p>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-5 text-mute">
                <li>· Signal fused across velocity, beneficiary age and pass-through behaviour.</li>
                <li>· Confidence above the institution’s escalation threshold.</li>
                <li>· Evidence links to a transaction available in the explorer.</li>
              </ul>
            </div>
          </div>
        ) : null}
      </Drawer>
    </>
  )
}
