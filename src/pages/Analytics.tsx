import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Download, FileJson, FileSpreadsheet, TrendingUp } from 'lucide-react'

import { DonutChart, TrendChart } from '../components/charts/Charts'
import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Panel, PanelHeader } from '../components/ui/Panel'
import { RiskBar } from '../components/ui/Risk'
import { Segmented } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import {
  accountStats,
  activitySeries,
  auditEvents,
  complaints,
  fraudTrend,
  muleAccounts,
  reportCatalogue,
  riskDistribution,
  riskRegions,
  transactions,
  typologies,
} from '../data/demo'
import { dateTime, downloadFile, money, moneyCompact, num, pct, toCsv } from '../lib/format'

type Range = '30d' | '90d' | 'qtd'

const rangePoints: Record<Range, number> = { '30d': 5, '90d': 9, qtd: 6 }

export function Analytics() {
  const toast = useToast()
  const [range, setRange] = useState<Range>('90d')

  const trend = useMemo(() => fraudTrend.slice(-rangePoints[range]), [range])
  const totals = trend.reduce(
    (acc, week) => ({
      detected: acc.detected + week.detected,
      prevented: acc.prevented + week.prevented,
      loss: acc.loss + week.loss,
    }),
    { detected: 0, prevented: 0, loss: 0 },
  )
  const totalRisk = riskDistribution.reduce((sum, item) => sum + item.value, 0)
  const prevention = (totals.prevented / Math.max(1, totals.detected)) * 100

  const downloadReport = (id: string) => {
    const report = reportCatalogue.find((item) => item.id === id)
    if (!report) return
    let contents = ''
    let mime = 'text/csv'
    let extension = 'csv'

    if (id === 'rpt_01') {
      contents = toCsv(activitySeries.map((row) => ({ day: row.day, transactions: row.transactions, suspicious: row.suspicious })))
    } else if (id === 'rpt_02') {
      contents = toCsv(
        transactions.map((tx) => ({
          id: tx.id,
          timestamp: tx.timestamp,
          amount: tx.amount,
          sender: tx.sender.name,
          receiver: tx.receiver.name,
          risk_score: tx.riskScore,
          status: tx.status,
        })),
      )
    } else if (id === 'rpt_03') {
      contents = JSON.stringify(muleAccounts, null, 2)
      mime = 'application/json'
      extension = 'json'
    } else if (id === 'rpt_04') {
      contents = toCsv(
        complaints.map((item) => ({
          reference: item.ref,
          filed_at: item.filedAt,
          category: item.category,
          status: item.status,
          amount: item.payment.amount,
        })),
      )
    } else {
      contents = JSON.stringify(auditEvents, null, 2)
      mime = 'application/json'
      extension = 'json'
    }

    downloadFile(`monetrix-${report.id}.${extension}`, contents, mime)
    toast({
      title: `${report.name} downloaded`,
      description: `Generated from the demonstration dataset · ${report.rows.toLocaleString()} rows modelled.`,
      tone: 'success',
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Analytics & reports"
        title="Understand the pattern, not just the alert."
        description="Fraud typologies, risk concentration and account-level statistics across the demonstration portfolio."
        meta={
          <>
            <Badge tone="neutral">Portfolio: Meridian Federal</Badge>
            <Badge tone="gold" dot>
              Aggregated demo data
            </Badge>
          </>
        }
        actions={
          <Segmented
            label="Reporting period"
            value={range}
            onChange={setRange}
            options={[
              { value: '30d', label: 'Last 30 days' },
              { value: '90d', label: '90 days' },
              { value: 'qtd', label: 'QTD' },
            ]}
          />
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Signals detected', value: num(totals.detected), delta: 12.6, note: `${trend.length}-week window`, lowerIsBetter: false },
          { label: 'Signals prevented', value: num(totals.prevented), delta: 9.4, note: `${pct(prevention)} prevention ratio`, lowerIsBetter: false },
          { label: 'Modelled loss avoided', value: moneyCompact(1_120_400), delta: 14.2, note: 'estimated, demonstration model', lowerIsBetter: false },
          { label: 'Mean response', value: '3h 12m', delta: -8.1, note: 'alert to first analyst action', lowerIsBetter: true },
        ].map((stat) => {
          const improving = stat.lowerIsBetter ? stat.delta <= 0 : stat.delta >= 0
          return (
            <Panel key={stat.label} className="px-4 py-3.5">
              <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
              <p className="mt-1.5 font-mono text-[21px] tabular text-paper">{stat.value}</p>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                <span className={`inline-flex items-center gap-0.5 font-mono ${improving ? 'text-emerald-bright' : 'text-alert-soft'}`}>
                  {stat.delta > 0 ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />}
                  {Math.abs(stat.delta)}%
                </span>
                <span className="text-faint">{stat.note}</span>
              </div>
            </Panel>
          )
        })}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeader
            title="Transaction and fraud trends"
            subtitle="Detected versus prevented signals by week"
            action={<TrendingUp className="size-4 text-faint" aria-hidden />}
          />
          <div className="px-4 pb-4 pt-4">
            <TrendChart
              data={trend as unknown as Array<Record<string, string | number>>}
              xKey="week"
              series={[
                { key: 'detected', label: 'Detected', color: '#16A36A' },
                { key: 'prevented', label: 'Prevented', color: '#D6B879' },
              ]}
              height={250}
              valueFormatter={(value) => num(value)}
            />
          </div>
          <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
            {[
              { label: 'Detection delta', value: '+12.6%' },
              { label: 'Prevention ratio', value: pct(prevention, 0) },
              { label: 'Loss per signal', value: money(totals.loss / Math.max(1, totals.detected)) },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-2.5">
                <p className="text-[9px] uppercase tracking-[0.1em] text-faint">{stat.label}</p>
                <p className="mt-1 font-mono text-[12px] text-paper">{stat.value}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Risk distribution" subtitle="Scored events by band" />
          <div className="p-5">
            <DonutChart
              data={riskDistribution.map((item) => ({ name: item.level, value: item.value, color: item.color }))}
              size={176}
              centreLabel="events"
              centreValue={num(totalRisk)}
            />
            <ul className="mt-4 space-y-2.5">
              {riskDistribution.map((item) => (
                <li key={item.level}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-2 text-mute">
                      <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.level}
                    </span>
                    <span className="font-mono text-paper">{num(item.value)}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-paper/8">
                    <div className="h-full rounded-full" style={{ width: `${(item.value / totalRisk) * 100}%`, backgroundColor: item.color }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Fraud patterns" subtitle="Typologies detected in the current window" action={<Badge tone="neutral">{typologies.length} classes</Badge>} />
          <div className="space-y-4 p-5">
            {typologies.map((type) => (
              <div key={type.label}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12px] text-paper/90">{type.label}</p>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-paper">{type.count}</span>
                    <span className={`w-12 text-right font-mono text-[9.5px] ${type.delta >= 0 ? 'text-alert-soft' : 'text-emerald-bright'}`}>
                      {type.delta > 0 ? '+' : ''}
                      {type.delta}%
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/8">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald/60 to-emerald" style={{ width: `${type.share * 2.6}%` }} />
                </div>
                <p className="mt-1 font-mono text-[9px] text-faint">{type.share}% of classified patterns</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Geographic risk corridors" subtitle="Signal origin and value movement" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-5 py-2 font-medium">Region</th>
                  <th className="px-3 py-2 font-medium">Corridor</th>
                  <th className="px-3 py-2 text-right font-medium">Signals</th>
                  <th className="px-5 py-2 text-right font-medium">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {riskRegions.map((region) => (
                  <tr key={region.id} className="transition-colors hover:bg-paper/[0.02]">
                    <td className="px-5 py-2.5">
                      <p className="text-[11.5px] text-paper/90">{region.region}</p>
                      <p className="font-mono text-[9px] text-faint">
                        {region.code} · {region.share}% share
                      </p>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] text-mute">{region.corridor}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-[10.5px] text-paper">{region.signals}</td>
                    <td className={`px-5 py-2.5 text-right font-mono text-[10px] ${region.trend > 0 ? 'text-alert-soft' : 'text-emerald-bright'}`}>
                      {region.trend > 0 ? '+' : ''}
                      {region.trend}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.2fr]">
        <Panel>
          <PanelHeader title="Account-level statistics" subtitle="Flagged share by segment" />
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2 font-medium">Segment</th>
                  <th className="px-3 py-2 text-right font-medium">Accounts</th>
                  <th className="px-3 py-2 text-right font-medium">Flagged</th>
                  <th className="px-4 py-2 font-medium">Mean risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {accountStats.map((row) => (
                  <tr key={row.segment}>
                    <td className="px-4 py-2.5 text-[11.5px] text-paper/90">{row.segment}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-[10.5px] text-mute">{num(row.accounts)}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-[10.5px] text-paper">{row.flagged}</td>
                    <td className="w-28 px-4 py-2.5">
                      <RiskBar score={row.avgRisk} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-4 py-2.5 text-[10px] text-faint">Segment counts are modelled demonstration values.</p>
        </Panel>

        <Panel>
          <PanelHeader
            title="Report catalogue"
            subtitle="Generate a file from the current demonstration dataset"
            action={<Badge tone="gold">Demo exports</Badge>}
          />
          <ul className="divide-y divide-line">
            {reportCatalogue.map((report) => (
              <li key={report.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-line bg-ink/50 text-mute">
                  {report.format === 'JSON' ? <FileJson className="size-4" aria-hidden /> : <FileSpreadsheet className="size-4" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] text-paper/90">{report.name}</p>
                  <p className="mt-0.5 font-mono text-[9px] text-faint">
                    {report.period} · {num(report.rows)} rows · updated {dateTime(report.updated)}
                  </p>
                </div>
                <Badge tone="outline" mono>
                  {report.format}
                </Badge>
                <Button size="sm" variant="ghost" iconLeft={<Download className="size-3" aria-hidden />} onClick={() => downloadReport(report.id)}>
                  Download
                </Button>
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-2.5 text-[10px] text-faint">
            Exports are generated in the browser from demonstration records. Production reporting will use the backend
            reporting service.
          </p>
        </Panel>
      </div>
    </>
  )
}
