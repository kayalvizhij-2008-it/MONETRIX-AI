import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

import { cx } from '../../lib/cx'
import { Panel } from './Panel'

function Sparkline({ values, positive = true }: { values: number[]; positive?: boolean }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100
    const y = 30 - ((value - min) / span) * 26
    return `${x},${y}`
  })
  const stroke = positive ? '#7C5CFF' : '#FF5C7A'
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-9 w-full" aria-hidden>
      <defs>
        <linearGradient id={`spark-${positive ? 'up' : 'down'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
          <stop offset="100%" stopColor={stroke} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`0,32 ${points.join(' ')} 100,32`} fill={`url(#spark-${positive ? 'up' : 'down'})`} />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function Metric({
  label,
  value,
  unit,
  delta,
  deltaLabel = 'vs previous period',
  icon,
  spark,
  footnote,
  tone = 'default',
  lowerIsBetter = false,
}: {
  label: string
  value: string
  unit?: string
  delta?: number
  deltaLabel?: string
  icon?: ReactNode
  spark?: number[]
  footnote?: ReactNode
  tone?: 'default' | 'alert' | 'gold'
  lowerIsBetter?: boolean
}) {
  const change = delta ?? 0
  const rising = change >= 0
  const improving = lowerIsBetter ? change <= 0 : rising
  return (
    <Panel className="group overflow-hidden p-4 transition-colors hover:border-line-strong">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-faint">{label}</p>
        {icon ? (
          <span
            className={cx(
              'grid size-8 place-items-center rounded-[9px] border',
              tone === 'alert'
                ? 'border-alert/25 bg-alert/10 text-alert-soft'
                : tone === 'gold'
                  ? 'border-gold/25 bg-gold/10 text-gold'
                  : 'border-emerald/20 bg-emerald/8 text-emerald-bright',
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="font-mono text-[26px] font-medium leading-none tracking-tight tabular text-paper">{value}</span>
        {unit ? <span className="text-[12px] text-mute">{unit}</span> : null}
      </div>
      {spark ? <div className="mt-3 -mb-1 opacity-80 transition-opacity group-hover:opacity-100"><Sparkline values={spark} positive={improving} /></div> : null}
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px]">
        {typeof delta === 'number' ? (
          <span
            className={cx(
              'inline-flex items-center gap-0.5 font-mono',
              improving ? 'text-emerald-bright' : 'text-alert-soft',
            )}
          >
            {rising ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        ) : null}
        <span className="text-faint">{deltaLabel}</span>
      </div>
      {footnote ? <div className="mt-2 border-t border-line pt-2 text-[11px] text-faint">{footnote}</div> : null}
    </Panel>
  )
}
