import { cx } from '../../lib/cx'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cx('animate-pulse rounded-[8px] bg-paper/[0.07]', className)}
    />
  )
}

export function SkeletonTable({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div role="status" aria-label="Loading records" className="divide-y divide-line">
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="grid gap-4 px-4 py-3.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((__, column) => (
            <Skeleton key={column} className={cx('h-3.5', column === 0 ? 'w-4/5' : column === columns - 1 ? 'w-1/2' : 'w-3/5')} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonPanel({ className }: { className?: string }) {
  return (
    <div className={cx('rounded-[18px] border border-line bg-surface/55 p-5', className)}>
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-7 w-32" />
      <Skeleton className="mt-4 h-20 w-full" />
    </div>
  )
}
