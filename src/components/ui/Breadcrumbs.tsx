import { Fragment } from 'react'
import { ChevronRight } from 'lucide-react'

import { Link } from '../../lib/router'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li>
                {item.href && !last ? (
                  <Link href={item.href} className="text-faint transition-colors hover:text-paper">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={last ? 'page' : undefined} className={last ? 'text-paper/85' : 'text-faint'}>
                    {item.label}
                  </span>
                )}
              </li>
              {!last ? (
                <li aria-hidden className="text-faint/50">
                  <ChevronRight className="size-3" />
                </li>
              ) : null}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
