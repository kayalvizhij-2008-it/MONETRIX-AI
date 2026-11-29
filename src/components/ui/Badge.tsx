import type { ReactNode } from 'react'

import { cx } from '../../lib/cx'

export type BadgeTone = 'emerald' | 'gold' | 'alert' | 'neutral' | 'forest' | 'outline'

const tones: Record<BadgeTone, string> = {
  emerald: 'border-emerald/30 bg-emerald/10 text-emerald-bright',
  gold: 'border-gold/30 bg-gold/10 text-gold',
  alert: 'border-alert/30 bg-alert/10 text-alert-soft',
  neutral: 'border-line bg-paper/5 text-mute',
  forest: 'border-forest-soft bg-forest/60 text-paper/90',
  outline: 'border-line-strong bg-transparent text-paper/80',
}

export function Badge({
  children,
  tone = 'neutral',
  icon,
  dot,
  className,
  mono,
}: {
  children: ReactNode
  tone?: BadgeTone
  icon?: ReactNode
  dot?: boolean
  className?: string
  mono?: boolean
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5',
        mono && 'font-mono tracking-tight',
        tones[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {icon}
      {children}
    </span>
  )
}
