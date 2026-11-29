import type { ReactNode } from 'react'

import { Panel } from './Panel'

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact,
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
}) {
  return (
    <Panel className={compact ? 'p-6 text-center' : 'p-10 text-center'}>
      <div className="mx-auto flex max-w-sm flex-col items-center">
        {icon ? (
          <span className="mb-4 grid size-11 place-items-center rounded-[12px] border border-line bg-paper/[0.04] text-mute">
            {icon}
          </span>
        ) : null}
        <h3 className="text-[14px] font-semibold text-paper">{title}</h3>
        {description ? <p className="mt-1.5 text-[12.5px] leading-5 text-mute">{description}</p> : null}
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </Panel>
  )
}
