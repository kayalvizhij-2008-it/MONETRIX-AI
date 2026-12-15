import type { HTMLAttributes, ReactNode } from 'react'

import { cx } from '../../lib/cx'

export function Panel({
  children,
  className,
  inset,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { inset?: boolean }) {
  return (
    <div
      className={cx(
        'depth relative min-w-0 rounded-[18px] border border-line bg-surface/90',
        inset && 'bg-ink/80',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function PanelHeader({
  title,
  subtitle,
  action,
  eyebrow,
  className,
  compact,
}: {
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  eyebrow?: ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={cx(
        'flex flex-wrap items-start justify-between gap-3 border-b border-line',
        compact ? 'px-4 py-3' : 'px-5 py-4',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{eyebrow}</p>
        ) : null}
        <h2 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-paper">{title}</h2>
        {subtitle ? <p className="mt-1 text-[12.5px] leading-5 text-mute">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}

export function PanelBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('px-5 py-4', className)}>{children}</div>
}

/** Small label/value row used inside panels and drawers. */
export function DetailRow({
  label,
  value,
  mono,
  className,
}: {
  label: ReactNode
  value: ReactNode
  mono?: boolean
  className?: string
}) {
  return (
    <div className={cx('flex items-start justify-between gap-4 py-2', className)}>
      <dt className="shrink-0 text-[12px] text-faint">{label}</dt>
      <dd className={cx('text-right text-[12.5px] text-paper/90', mono && 'font-mono tabular')}>{value}</dd>
    </div>
  )
}
