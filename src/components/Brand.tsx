import { cx } from '../lib/cx'
import { Link } from '../lib/router'

/**
 * MONETRIX mark: a faceted hexagon holding an M-shaped signal trace with a
 * single champagne node at its apex.
 */
export function BrandMark({ className, size = 30 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role="img"
      aria-label="MONETRIX mark"
    >
      <defs>
        <linearGradient id="mx-hex" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1B4A35" />
          <stop offset="1" stopColor="#0C2419" />
        </linearGradient>
        <linearGradient id="mx-trace" x1="9" y1="22" x2="23" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A36A" />
          <stop offset="1" stopColor="#41CF95" />
        </linearGradient>
      </defs>
      <path d="M16 1.8 29.1 9.3v13.4L16 30.2 2.9 22.7V9.3L16 1.8Z" fill="url(#mx-hex)" stroke="#41CF95" strokeOpacity="0.28" strokeWidth="1" />
      <path d="M9.5 22V11.6l6.5 6.9 6.5-6.9V22" stroke="url(#mx-trace)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="18.5" r="1.7" fill="#D6B879" />
    </svg>
  )
}

export function Brand({ href = '/', compact = false, className }: { href?: string; compact?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={cx('group inline-flex items-center gap-2.5 rounded-[10px] focus-visible:outline-offset-4', className)}
      aria-label="MONETRIX home"
    >
      <BrandMark size={compact ? 26 : 30} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold uppercase tracking-[0.26em] text-paper">Monetrix</span>
        {!compact ? (
          <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.18em] text-faint">Financial intelligence</span>
        ) : null}
      </span>
    </Link>
  )
}
