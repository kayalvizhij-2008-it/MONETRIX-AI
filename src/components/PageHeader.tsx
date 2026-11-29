import type { ReactNode } from 'react'

import { Badge } from './ui/Badge'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
}) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-2xl">
          {eyebrow ? (
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-bright">{eyebrow}</p>
          ) : null}
          <h1 className="text-[24px] font-semibold leading-[1.15] tracking-[-0.035em] text-paper sm:text-[27px]">{title}</h1>
          {description ? <p className="mt-2 text-[13px] leading-6 text-mute">{description}</p> : null}
          {meta ? <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
        <DemoDataNote />
      </div>
    </header>
  )
}

/**
 * Always-visible reminder that the interface is running on demonstration
 * records until the backend is connected.
 */
export function DemoDataNote({ compact = false }: { compact?: boolean }) {
  return (
    <p className="flex items-center gap-2 text-[11px] text-faint">
      <Badge tone="gold" dot>
        Demo data
      </Badge>
      {!compact ? <span>Illustrative records for design review — the detection backend is not connected.</span> : null}
    </p>
  )
}
