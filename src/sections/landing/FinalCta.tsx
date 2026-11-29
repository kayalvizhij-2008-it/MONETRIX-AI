import { ArrowRight, Radar } from 'lucide-react'

import { Button } from '../../components/ui/Button'
import { Reveal } from '../../components/Reveal'
import { Section } from './shared'

export function FinalCta() {
  return (
    <Section className="pb-24">
      <Reveal>
        <div className="depth relative overflow-hidden rounded-[24px] border border-line-strong bg-[radial-gradient(ellipse_at_18%_0%,#241B5C_0%,#0D0C18_46%,#07070D_100%)] px-6 py-12 sm:px-12 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-0 dot-field opacity-30" />
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full border border-emerald/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 right-10 size-80 rounded-full border border-gold/[0.07]" />

          <div className="relative max-w-xl">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold/80">
              <Radar className="size-3.5" aria-hidden /> Start an investigation
            </p>
            <h2 className="mt-4 font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.04em] text-paper sm:text-[46px]">
              Turn fraud signals
              <br />
              into defensible action.
            </h2>
            <p className="mt-5 max-w-md text-[13.5px] leading-6 text-mute">
              Explore the command centre with a complete demonstration dataset, or review how MONETRIX connects to the
              existing detection backend.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/app" variant="primary" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                Explore Command Centre
              </Button>
              <Button href="/app/settings" variant="outline" size="lg">
                Review configuration
              </Button>
            </div>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              Prototype frontend · demonstration data · API integration pending
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
