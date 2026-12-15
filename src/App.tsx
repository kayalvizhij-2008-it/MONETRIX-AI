import { lazy, Suspense, useEffect } from 'react'
import type { ComponentType, ReactNode } from 'react'

import { ErrorBoundary } from './components/ErrorBoundary'
import { NetworkBackground } from './components/NetworkBackground'
import { AppShell } from './layout/AppShell'
import { match, useLocation } from './lib/router'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(() => load().then((module) => ({ default: module[name] })))

const Dashboard = page(() => import('./pages/Dashboard'), 'Dashboard')
const Transactions = page(() => import('./pages/Transactions'), 'Transactions')
const MuleRadar = page(() => import('./pages/MuleRadar'), 'MuleRadar')
const Investigations = page(() => import('./pages/Investigations'), 'Investigations')
const Complaints = page(() => import('./pages/Complaints'), 'Complaints')
const Actions = page(() => import('./pages/ActionsPage'), 'ActionsPage')
const Audit = page(() => import('./pages/Audit'), 'Audit')
const Analytics = page(() => import('./pages/Analytics'), 'Analytics')
const SettingsPage = page(() => import('./pages/Settings'), 'Settings')

const appRoutes: Array<{ path: string; title: string; render: () => ReactNode }> = [
  { path: '/app', title: 'Command Centre', render: () => <Dashboard /> },
  { path: '/app/transactions', title: 'Transaction Intelligence', render: () => <Transactions /> },
  { path: '/app/mule-radar', title: 'Mule Account Radar', render: () => <MuleRadar /> },
  { path: '/app/investigations', title: 'Investigation Workspace', render: () => <Investigations /> },
  { path: '/app/complaints', title: 'Complaint Management', render: () => <Complaints /> },
  { path: '/app/actions', title: 'Action Centre', render: () => <Actions /> },
  { path: '/app/audit', title: 'Audit Explorer', render: () => <Audit /> },
  { path: '/app/analytics', title: 'Analytics & Reports', render: () => <Analytics /> },
  { path: '/app/settings', title: 'Settings', render: () => <SettingsPage /> },
]

export function App() {
  const { path } = useLocation()
  const route = appRoutes.find((entry) => match(entry.path, path))
  const isApp = path.startsWith('/app')

  useEffect(() => {
    const title = route ? `${route.title} · MONETRIX` : path === '/' ? 'MONETRIX — Every Transaction. Every Signal. Every Risk.' : 'Page not found · MONETRIX'
    document.title = title
  }, [path, route])

  let content: ReactNode
  if (path === '/') {
    content = (
      <>
        <a
          href="#main"
          className="sr-only rounded-[10px] bg-emerald px-4 py-2.5 text-[13px] font-medium text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[95]"
        >
          Skip to content
        </a>
        <Home />
      </>
    )
  } else if (isApp) {
    content = (
      <AppShell>
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>{route ? route.render() : <NotFound inApp />}</Suspense>
        </ErrorBoundary>
      </AppShell>
    )
  } else {
    content = <NotFound />
  }

  return (
    <>
      <NetworkBackground />
      {content}
    </>
  )
}

function RouteFallback() {
  return (
    <div className="animate-pulse space-y-3" aria-label="Loading view" role="status">
      <div className="h-3 w-24 rounded bg-paper/[0.07]" />
      <div className="h-8 w-72 rounded bg-paper/[0.07]" />
      <div className="h-4 w-96 max-w-full rounded bg-paper/[0.05]" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-[18px] border border-line bg-surface/40" />
        ))}
      </div>
      <div className="h-72 rounded-[18px] border border-line bg-surface/40" />
    </div>
  )
}
