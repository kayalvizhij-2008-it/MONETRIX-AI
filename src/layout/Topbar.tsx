import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  UserRound,
} from 'lucide-react'

import { Badge } from '../components/ui/Badge'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { useToast } from '../components/ui/Toast'
import { alerts, currentUser } from '../data/demo'
import { relative } from '../lib/format'
import { Link, useLocation } from '../lib/router'
import { navItemFor } from './nav'

export function Topbar({
  onOpenMenu,
  onOpenPalette,
}: {
  onOpenMenu: () => void
  onOpenPalette: () => void
}) {
  const { path } = useLocation()
  const item = navItemFor(path)
  const toast = useToast()
  const [notifications, setNotifications] = useState(alerts)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const unread = notifications.filter((alert) => !alert.acknowledged).length
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (notifOpen && !notifRef.current?.contains(target)) setNotifOpen(false)
      if (userOpen && !userRef.current?.contains(target)) setUserOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [notifOpen, userOpen])

  const crumbs = path === '/app' ? [{ label: 'Command Centre' }] : [{ label: 'Command Centre', href: '/app' }, { label: item?.label ?? 'Page' }]

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-line text-mute transition-colors hover:text-paper lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-4" aria-hidden />
        </button>

        <div className="hidden min-w-0 md:block">
          <Breadcrumbs items={crumbs} />
          <div className="mt-0.5 flex items-center gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-faint lg:inline">
              {currentUser.institution}
            </span>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden h-9 w-[220px] items-center gap-2 rounded-[9px] border border-line bg-ink/60 px-3 text-left text-[12px] text-faint transition-colors hover:border-line-strong hover:text-mute xl:flex"
          >
            <Search className="size-3.5 shrink-0" aria-hidden />
            <span className="flex-1">Search intelligence…</span>
            <kbd className="flex items-center gap-0.5 rounded border border-line bg-paper/5 px-1 py-0.5 font-mono text-[9px]">
              <Command className="size-2.5" aria-hidden />K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Search"
            className="grid size-9 place-items-center rounded-[9px] border border-line text-mute transition-colors hover:text-paper xl:hidden"
          >
            <Search className="size-4" aria-hidden />
          </button>

          <Link
            href="/app/settings"
            className="hidden items-center gap-1.5 rounded-full border border-gold/25 bg-gold/[0.06] px-2.5 py-1 text-[10.5px] text-gold sm:inline-flex"
          >
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            Demo data
          </Link>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((open) => !open)}
              aria-expanded={notifOpen}
              aria-haspopup="dialog"
              aria-label={`Notifications, ${unread} unread`}
              className="relative grid size-9 place-items-center rounded-[9px] border border-line text-mute transition-colors hover:text-paper"
            >
              <Bell className="size-4" aria-hidden />
              {unread > 0 ? (
                <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-emerald font-mono text-[9px] text-ink">
                  {unread}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div
                role="dialog"
                aria-label="Notification centre"
                className="absolute right-0 top-11 z-50 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-[14px] border border-line-strong bg-surface shadow-[0_30px_80px_-30px_rgb(0_0_0/0.95)]"
              >
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <div>
                    <p className="text-[12.5px] font-medium text-paper">Notification centre</p>
                    <p className="text-[10.5px] text-faint">{unread} unread signal{unread === 1 ? '' : 's'}</p>
                  </div>
                  <button
                    type="button"
                    className="text-[10.5px] text-emerald-bright transition-colors hover:text-paper"
                    onClick={() => {
                      setNotifications((current) => current.map((alert) => ({ ...alert, acknowledged: true })))
                      toast({ title: 'All signals marked as read', tone: 'success' })
                    }}
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-[320px] divide-y divide-line overflow-y-auto">
                  {notifications.map((alert) => (
                    <li key={alert.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifications((current) =>
                            current.map((entry) => (entry.id === alert.id ? { ...entry, acknowledged: true } : entry)),
                          )
                          setNotifOpen(false)
                          toast({ title: alert.title, description: 'Signal detail opens in the Command Centre.', tone: 'info' })
                        }}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-paper/[0.03]"
                      >
                        <span
                          aria-hidden
                          className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                            alert.severity === 'critical'
                              ? 'bg-alert'
                              : alert.severity === 'high'
                                ? 'bg-gold'
                                : 'bg-emerald'
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className={`text-[12px] ${alert.acknowledged ? 'text-mute' : 'font-medium text-paper'}`}>
                              {alert.title}
                            </span>
                            <span className="shrink-0 font-mono text-[9.5px] text-faint">
                              {relative(alert.timestamp, new Date('2026-11-29T10:42:00Z').getTime())}
                            </span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[11px] leading-4 text-faint">{alert.detail}</span>
                        </span>
                        {alert.acknowledged ? <Check className="mt-1 size-3 shrink-0 text-faint/60" aria-hidden /> : null}
                      </button>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/app"
                  onClick={() => setNotifOpen(false)}
                  className="block border-t border-line px-4 py-2.5 text-center text-[11px] text-mute transition-colors hover:bg-paper/[0.03] hover:text-paper"
                >
                  Open Command Centre
                </Link>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => toast({ title: 'Support', description: 'Platform documentation is provided by your account team.', tone: 'info' })}
            aria-label="Help"
            className="hidden size-9 place-items-center rounded-[9px] border border-line text-mute transition-colors hover:text-paper sm:grid"
          >
            <CircleHelp className="size-4" aria-hidden />
          </button>

          <div className="relative" ref={userRef}>
            <button
              type="button"
              onClick={() => setUserOpen((open) => !open)}
              aria-expanded={userOpen}
              aria-haspopup="menu"
              className="flex h-9 items-center gap-2 rounded-[9px] border border-line px-1.5 pr-2 transition-colors hover:border-line-strong"
            >
              <span className="grid size-6 place-items-center rounded-full bg-forest text-[10px] font-medium text-emerald-bright">
                {currentUser.initials}
              </span>
              <span className="hidden text-[11.5px] text-paper/85 sm:inline">{currentUser.shortName}</span>
              <ChevronDown className="size-3 text-faint" aria-hidden />
            </button>

            {userOpen ? (
              <div
                role="menu"
                aria-label="Account"
                className="absolute right-0 top-11 z-50 w-64 overflow-hidden rounded-[12px] border border-line-strong bg-surface shadow-[0_30px_80px_-30px_rgb(0_0_0/0.95)]"
              >
                <div className="border-b border-line px-3.5 py-3">
                  <p className="text-[12.5px] font-medium text-paper">{currentUser.name}</p>
                  <p className="text-[11px] text-faint">{currentUser.email}</p>
                  <Badge tone="emerald" className="mt-2">
                    {currentUser.role}
                  </Badge>
                </div>
                <div className="p-1.5">
                  <Link href="/app/settings" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[12px] text-mute hover:bg-paper/5 hover:text-paper" role="menuitem">
                    <UserRound className="size-3.5" aria-hidden /> Profile & preferences
                  </Link>
                  <Link href="/app/settings" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[12px] text-mute hover:bg-paper/5 hover:text-paper" role="menuitem">
                    <Building2 className="size-3.5" aria-hidden /> Institution configuration
                  </Link>
                  <Link href="/app/settings" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[12px] text-mute hover:bg-paper/5 hover:text-paper" role="menuitem">
                    <Settings className="size-3.5" aria-hidden /> API connections
                  </Link>
                </div>
                <div className="border-t border-line p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false)
                      toast({
                        title: 'Sign-out is managed by the existing auth service',
                        description: 'Session handling is a pending backend integration in this frontend prototype.',
                        tone: 'info',
                      })
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[12px] text-mute hover:bg-paper/5 hover:text-paper"
                  >
                    <LogOut className="size-3.5" aria-hidden /> Sign out
                  </button>
                </div>
                <div className="flex items-center gap-1.5 border-t border-line bg-ink/40 px-3.5 py-2 text-[10px] text-faint">
                  <ShieldAlert className="size-3 text-gold" aria-hidden />
                  Demo session · no live bank data
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
