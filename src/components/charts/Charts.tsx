import { useId } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'motion/react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { cx } from '../../lib/cx'

export const axisTick = {
  fill: '#74748C',
  fontSize: 10,
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
}

const gridStroke = 'rgb(245 244 255 / 0.055)'

export type TrendSeries = { key: string; label: string; color: string; dashed?: boolean }

type Formatter = (value: number) => string

type TooltipItem = {
  name?: string | number
  value?: number | string
  color?: string
  dataKey?: string | number
}

function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean
  payload?: TooltipItem[]
  label?: string | number
  valueFormatter?: Formatter
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[150px] rounded-[10px] border border-line-strong bg-[#0B0B14]/95 px-3 py-2 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.9)] backdrop-blur">
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">{label}</p>
      <ul className="space-y-1">
        {payload.map((item) => (
          <li key={String(item.dataKey ?? item.name)} className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="flex items-center gap-1.5 text-mute">
              <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: item.color ?? '#7C5CFF' }} />
              {item.name}
            </span>
            <span className="font-mono tabular text-paper">
              {typeof item.value === 'number' && valueFormatter ? valueFormatter(item.value) : String(item.value ?? '—')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Legend({ series }: { series: TrendSeries[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {series.map((item) => (
        <span key={item.key} className="inline-flex items-center gap-1.5 text-[11px] text-mute">
          <span
            aria-hidden
            className={cx('h-0.5 w-3.5 rounded-full', item.dashed && 'opacity-60')}
            style={{ backgroundColor: item.color }}
          />
          {item.label}
        </span>
      ))}
    </div>
  )
}

/** Multi-series area / line chart used across the command centre and analytics. */
export function TrendChart({
  data,
  xKey,
  series,
  height = 240,
  valueFormatter,
  yTickFormatter,
  showLegend = true,
  className,
}: {
  data: Array<Record<string, string | number>>
  xKey: string
  series: TrendSeries[]
  height?: number
  valueFormatter?: Formatter
  yTickFormatter?: Formatter
  showLegend?: boolean
  className?: string
}): ReactElement {
  const reduce = useReducedMotion()
  const uid = useId().replace(/[:]/g, '')
  return (
    <div className={className}>
      {showLegend ? (
        <div className="mb-3 px-1">
          <Legend series={series} />
        </div>
      ) : null}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 6, left: -18, bottom: 0 }}>
            <defs>
              {series.map((item) => (
                <linearGradient key={item.key} id={`grad-${uid}-${item.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={item.color} stopOpacity={0.28} />
                  <stop offset="92%" stopColor={item.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke={gridStroke} strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={axisTick} minTickGap={22} dy={6} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={axisTick}
              width={52}
              tickFormatter={(value: number) => (yTickFormatter ? yTickFormatter(value) : String(value))}
            />
            <Tooltip
              content={<ChartTooltip valueFormatter={valueFormatter} />}
              cursor={{ stroke: 'rgb(245 244 255 / 0.18)', strokeDasharray: '3 3' }}
            />
            {series.map((item) => (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={item.dashed ? 1.4 : 1.9}
                strokeDasharray={item.dashed ? '4 4' : undefined}
                fill={item.dashed ? 'transparent' : `url(#grad-${uid}-${item.key})`}
                activeDot={{ r: 3, strokeWidth: 0, fill: item.color }}
                isAnimationActive={!reduce}
                animationDuration={950}
                animationEasing="ease-out"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/** Line-only comparison used for trend overlays. */
export function LineTrend({
  data,
  xKey,
  series,
  height = 200,
  yTickFormatter,
  valueFormatter,
}: {
  data: Array<Record<string, string | number>>
  xKey: string
  series: TrendSeries[]
  height?: number
  yTickFormatter?: Formatter
  valueFormatter?: Formatter
}) {
  const reduce = useReducedMotion()
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={gridStroke} strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={axisTick} dy={6} />
          <YAxis axisLine={false} tickLine={false} tick={axisTick} width={50} tickFormatter={yTickFormatter} />
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} cursor={{ stroke: 'rgb(245 244 255 / 0.18)' }} />
          {series.map((item) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={1.8}
              dot={false}
              isAnimationActive={!reduce}
              animationDuration={900}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Risk distribution donut with a centred total. */
export function DonutChart({
  data,
  size = 190,
  centreLabel,
  centreValue,
}: {
  data: Array<{ name: string; value: number; color: string }>
  size?: number
  centreLabel?: string
  centreValue?: string
}) {
  const reduce = useReducedMotion()
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="94%"
            paddingAngle={2.5}
            stroke="none"
            startAngle={90}
            endAngle={-270}
            isAnimationActive={!reduce}
            animationDuration={900}
          >
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[20px] leading-none tabular text-paper">{centreValue ?? total.toLocaleString()}</span>
        {centreLabel ? <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.14em] text-faint">{centreLabel}</span> : null}
      </div>
    </div>
  )
}
