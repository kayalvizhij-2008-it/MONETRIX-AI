import type { ReactNode } from 'react'

import { cx } from '../../lib/cx'

/** Underline tabs with roving arrow-key support. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
  size = 'md',
}: {
  tabs: Array<{ value: T; label: ReactNode; count?: number }>
  value: T
  onChange: (value: T) => void
  className?: string
  size?: 'sm' | 'md'
}) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const last = tabs.length - 1
    const next =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : event.key === 'Home' ? 0 : last
    onChange(tabs[next].value)
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="Sections"
      onKeyDown={(event) => handleKeyDown(event, tabs.findIndex((tab) => tab.value === value))}
      className={cx('no-scrollbar flex gap-1 overflow-x-auto border-b border-line', className)}
    >
      {tabs.map((tab) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={cx(
              'relative -mb-px shrink-0 whitespace-nowrap border-b-2 px-3 transition-colors',
              size === 'sm' ? 'py-2 text-[12px]' : 'py-2.5 text-[12.5px]',
              active
                ? 'border-emerald text-paper'
                : 'border-transparent text-faint hover:border-line-strong hover:text-mute',
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              {tab.label}
              {typeof tab.count === 'number' ? (
                <span className={cx('font-mono text-[10px]', active ? 'text-emerald-bright' : 'text-faint')}>{tab.count}</span>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Segmented radio pill used for filters and view switches. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx('inline-flex rounded-[10px] border border-line bg-ink/60 p-0.5', className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium transition-colors',
              active ? 'bg-paper/10 text-paper shadow-[inset_0_0_0_1px_rgb(244_245_240/0.08)]' : 'text-faint hover:text-mute',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
