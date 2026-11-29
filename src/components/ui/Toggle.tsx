import { useId } from 'react'

import { cx } from '../../lib/cx'

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: string
  disabled?: boolean
  className?: string
}) {
  const id = useId()
  return (
    <div className={cx('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[12.5px] font-medium text-paper">
          {label}
        </label>
        {description ? <p className="mt-0.5 text-[11.5px] leading-5 text-faint">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors disabled:opacity-40',
          checked ? 'border-emerald/50 bg-emerald/80' : 'border-line-strong bg-paper/10',
        )}
      >
        <span
          aria-hidden
          className={cx(
            'absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-paper shadow-sm transition-[left] duration-200',
            checked ? 'left-[calc(100%-1.05rem)]' : 'left-[2px]',
          )}
        />
      </button>
    </div>
  )
}
