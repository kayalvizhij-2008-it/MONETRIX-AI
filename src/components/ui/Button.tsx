import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

import { cx } from '../../lib/cx'
import { Link } from '../../lib/router'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-emerald text-ink hover:bg-emerald-bright shadow-[0_1px_0_rgb(255_255_255/0.18)_inset]',
  secondary: 'bg-raised text-paper border border-line-strong hover:bg-surface hover:border-paper/25',
  outline: 'border border-line bg-transparent text-paper hover:bg-paper/5 hover:border-line-strong',
  ghost: 'text-mute hover:text-paper hover:bg-paper/5',
  danger: 'border border-alert/35 bg-alert/10 text-alert-soft hover:bg-alert/20',
  gold: 'bg-gold text-ink hover:bg-[#e3c88e]',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-[9px] px-3 text-[12.5px]',
  md: 'h-10 gap-2 rounded-[10px] px-4 text-[13.5px]',
  lg: 'h-12 gap-2.5 rounded-[12px] px-6 text-[15px]',
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  loading?: boolean
  href?: string
  iconLeft?: ReactNode
  iconRight?: ReactNode
  full?: boolean
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  href,
  iconLeft,
  iconRight,
  full,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = cx(
    'relative inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[background-color,border-color,color,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-40',
    variants[variant],
    sizes[size],
    full && 'w-full',
    className,
  )

  const content = (
    <>
      {loading ? <Loader2 aria-hidden className="size-4 animate-spin" /> : iconLeft}
      {children}
      {iconRight}
    </>
  )

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} aria-busy={loading || undefined}>
        {content}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}
