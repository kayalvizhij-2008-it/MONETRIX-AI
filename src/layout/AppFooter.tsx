import { API_BASE_URL, isDemo } from '../lib/api'

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-line px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-2 text-[10.5px] text-faint">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-emerald animate-blink" />
            Decision support only · MONETRIX does not freeze accounts or guarantee recovery
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono">
          <span>{isDemo ? 'DATASET: DEMO' : 'DATASET: CONNECTED'}</span>
          <span aria-hidden className="text-line-strong">|</span>
          <span>{API_BASE_URL ? API_BASE_URL.replace(/^https?:\/\//, '') : 'API: NOT CONNECTED'}</span>
        </div>
      </div>
    </footer>
  )
}
