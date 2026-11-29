import { ChevronDown, PanelsTopLeft, ShieldAlert } from 'lucide-react'

import { Brand } from '../components/Brand'
import { currentUser } from '../data/demo'
import { cx } from '../lib/cx'
import { Link, useLocation } from '../lib/router'
import { navGroups } from './nav'

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { path } = useLocation()

  return (
    <div className="flex h-full flex-col border-r border-line bg-panel/80">
      <div className="flex h-[68px] shrink-0 items-center px-5">
        <Brand compact />
      </div>

      <div className="mx-4 mb-5 flex items-center gap-2.5 rounded-[10px] border border-line bg-ink/50 px-2.5 py-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-[7px] border border-emerald/25 bg-forest/50 font-mono text-[10px] text-emerald-bright">
          MF
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-medium text-paper">Meridian Federal</p>
          <p className="truncate text-[10px] text-faint">Financial Crime Unit</p>
        </div>
        <ChevronDown aria-hidden className="size-3.5 shrink-0 text-faint" />
      </div>

      <nav aria-label="Application" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.id} className="mb-5">
            <p className="mb-1.5 px-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint/80">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = path === item.href || (item.href !== '/app' && path.startsWith(`${item.href}/`))
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'group relative flex items-center gap-2.5 rounded-[9px] px-2 py-[7px] text-[12.5px] transition-colors',
                        active
                          ? 'bg-emerald/[0.09] text-paper'
                          : 'text-mute hover:bg-paper/[0.04] hover:text-paper/90',
                      )}
                    >
                      {active ? (
                        <span aria-hidden className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-emerald" />
                      ) : null}
                      <Icon
                        aria-hidden
                        className={cx('size-[15px] shrink-0', active ? 'text-emerald-bright' : 'text-faint group-hover:text-mute')}
                        strokeWidth={1.7}
                      />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {typeof item.badge === 'number' ? (
                        <span className="rounded-full border border-line bg-ink/70 px-1.5 font-mono text-[9.5px] text-mute">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-line p-3">
        <Link
          href="/app/settings"
          className="flex items-start gap-2.5 rounded-[10px] border border-gold/20 bg-gold/[0.05] px-3 py-2.5 transition-colors hover:border-gold/35"
        >
          <ShieldAlert aria-hidden className="mt-0.5 size-3.5 shrink-0 text-gold" />
          <span className="min-w-0">
            <span className="block text-[11px] font-medium text-paper">Demonstration environment</span>
            <span className="mt-0.5 block text-[10px] leading-4 text-faint">No bank data connected · review configuration</span>
          </span>
        </Link>

        <div className="flex items-center gap-2.5 px-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-emerald/25 bg-forest text-[11px] font-medium text-emerald-bright">
            {currentUser.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-medium text-paper">{currentUser.name}</p>
            <p className="truncate text-[10px] text-faint">{currentUser.role}</p>
          </div>
          <Link
            href="/app"
            aria-label="Workspace status"
            className="grid size-7 place-items-center rounded-[7px] text-faint transition-colors hover:bg-paper/5 hover:text-paper"
          >
            <PanelsTopLeft className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  )
}
