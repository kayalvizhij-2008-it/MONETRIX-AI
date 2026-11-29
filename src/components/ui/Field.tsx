import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { ChevronDown, Search } from 'lucide-react'

import { cx } from '../../lib/cx'

const controlBase =
  'w-full rounded-[10px] border border-line bg-ink/60 text-[13px] text-paper placeholder:text-faint transition-colors hover:border-line-strong focus:border-emerald/55 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-emerald/15 disabled:opacity-50'

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string
  htmlFor?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cx('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="block text-[11.5px] font-medium uppercase tracking-[0.1em] text-faint">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[11.5px] text-alert-soft">{error}</p>
      ) : hint ? (
        <p className="text-[11.5px] leading-4 text-faint">{hint}</p>
      ) : null}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} className={cx(controlBase, 'h-10 px-3', className)} {...rest} />
})

export function SearchInput({
  className,
  value,
  onChange,
  placeholder = 'Search…',
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className={cx('relative', className)}>
      <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cx(controlBase, 'h-10 pl-9 pr-3')}
        {...rest}
      />
    </div>
  )
}

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...rest },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cx(controlBase, 'h-10 appearance-none pl-3 pr-9', className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
    </div>
  )
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...rest },
  ref,
) {
  return <textarea ref={ref} className={cx(controlBase, 'min-h-24 resize-y px-3 py-2.5 leading-5', className)} {...rest} />
})

/** Numeric money input with a leading currency marker. */
export function MoneyInput({
  value,
  onChange,
  id,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  id?: string
  placeholder?: string
}) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[12px] text-faint">
        USD
      </span>
      <input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^0-9.]/g, ''))}
        placeholder={placeholder}
        className={cx(controlBase, 'h-10 pl-12 pr-3 font-mono tabular')}
      />
    </div>
  )
}
