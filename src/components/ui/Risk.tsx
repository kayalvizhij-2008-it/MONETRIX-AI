import { cx } from '../../lib/cx'
import type { RiskLevel } from '../../data/demo'
import { Badge } from './Badge'
import type { BadgeTone } from './Badge'

const labels: Record<RiskLevel, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

const tones: Record<RiskLevel, BadgeTone> = {
  critical: 'alert',
  high: 'gold',
  medium: 'emerald',
  low: 'neutral',
}

const fills: Record<RiskLevel, string> = {
  critical: 'bg-alert',
  high: 'bg-gold',
  medium: 'bg-emerald',
  low: 'bg-mute/60',
}

export function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 85) return 'critical'
  if (score >= 70) return 'high'
  if (score >= 45) return 'medium'
  return 'low'
}

export function RiskBadge({ score, level, showScore = true }: { score?: number; level?: RiskLevel; showScore?: boolean }) {
  const resolved = level ?? riskLevelFromScore(score ?? 0)
  return (
    <Badge tone={tones[resolved]} dot>
      {labels[resolved]}
      {showScore && typeof score === 'number' ? (
        <span className="font-mono text-[10px] opacity-80">{score}</span>
      ) : null}
    </Badge>
  )
}

export function RiskBar({ score, level, className }: { score: number; level?: RiskLevel; className?: string }) {
  const resolved = level ?? riskLevelFromScore(score)
  return (
    <div className={cx('flex items-center gap-2.5', className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper/8" role="presentation">
        <div
          className={cx('h-full rounded-full transition-[width] duration-700', fills[resolved])}
          style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
        />
      </div>
      <span className="w-6 text-right font-mono text-[11px] tabular text-paper/75">{score}</span>
    </div>
  )
}

/** Circular risk score used in detail drawers and account cards. */
export function ScoreRing({
  score,
  size = 72,
  label = 'Risk',
}: {
  score: number
  size?: number
  label?: string
}) {
  const level = riskLevelFromScore(score)
  const stroke = level === 'critical' ? '#FF5C7A' : level === 'high' ? '#D7FF5F' : '#7C5CFF'
  const radius = (size - 8) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, score) / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(245 244 255 / 0.08)" strokeWidth={4} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[17px] font-medium tabular leading-none text-paper">{score}</span>
        <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-faint">{label}</span>
      </div>
    </div>
  )
}

export function riskTone(level: RiskLevel): BadgeTone {
  return tones[level]
}

export function riskLabel(level: RiskLevel) {
  return labels[level]
}
