import { Brand } from '../../components/Brand'
import { Link } from '../../lib/router'

const columns = [
  {
    title: 'Intelligence',
    links: [
      { label: 'Transaction intelligence', href: '/app/transactions' },
      { label: 'Mule account radar', href: '/app/mule-radar' },
      { label: 'Complaint management', href: '/app/complaints' },
      { label: 'Investigation workspace', href: '/app/investigations' },
    ],
  },
  {
    title: 'Governance',
    links: [
      { label: 'Audit explorer', href: '/app/audit' },
      { label: 'Analytics & reports', href: '/app/analytics' },
      { label: 'Action centre', href: '/app/actions' },
      { label: 'Configuration', href: '/app/settings' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Capabilities', href: '#platform' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Workflow', href: '#workflow' },
      { label: 'Security model', href: '#security' },
    ],
  },
]

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-panel/40">
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-[12px] leading-5 text-mute">
              Financial intelligence for fraud, compliance and investigation teams. Every transaction. Every signal.
              Every risk.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-faint">
              <span aria-hidden className="size-1.5 rounded-full bg-gold" />
              Frontend prototype
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">{column.title}</p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('#') ? (
                        <a href={link.href} className="text-[11.5px] text-mute transition-colors hover:text-paper">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="text-[11.5px] text-mute transition-colors hover:text-paper">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-5 text-[10.5px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MONETRIX. Demonstration interface — not a live financial service.</p>
          <p className="flex flex-wrap items-center gap-3 font-mono">
            <span>Records on this site are illustrative</span>
            <span aria-hidden className="text-line-strong">|</span>
            <Link href="/app" className="text-mute transition-colors hover:text-paper">
              Open workspace
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
