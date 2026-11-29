import { ArrowLeft, Compass } from 'lucide-react'

import { Brand } from '../components/Brand'
import { Button } from '../components/ui/Button'

export function NotFound({ inApp = false }: { inApp?: boolean }) {
  const content = (
    <div className="relative mx-auto flex max-w-lg flex-col items-center text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold/80">Error 404</p>
      <p className="mt-4 font-display text-[84px] font-semibold leading-none tracking-[-0.06em] text-paper/10">404</p>
      <div className="-mt-10">
        <span className="grid size-11 place-items-center rounded-[12px] border border-line bg-surface text-mute">
          <Compass className="size-5" aria-hidden />
        </span>
      </div>
      <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.03em] text-paper">This route isn’t in the record.</h1>
      <p className="mt-2 text-[13px] leading-6 text-mute">
        The page you requested does not exist, or the link has moved. Return to the command centre or the public overview.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button href="/app" variant="primary" iconLeft={<ArrowLeft className="size-3.5" aria-hidden />}>
          Command Centre
        </Button>
        <Button href="/" variant="outline">
          Back to overview
        </Button>
      </div>
    </div>
  )

  if (inApp) return <div className="py-16">{content}</div>

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-[1240px] items-center px-5 py-5 sm:px-6">
        <Brand />
      </div>
      <main id="main" className="flex flex-1 items-center px-5 py-16 sm:px-6">
        {content}
      </main>
      <div className="border-t border-line px-5 py-4 text-center font-mono text-[10px] text-faint sm:px-6">
        MONETRIX · demonstration frontend
      </div>
    </div>
  )
}
