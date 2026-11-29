import { useState } from 'react'
import { Check, Copy, Eye, Fingerprint, KeyRound, Scale, ShieldCheck } from 'lucide-react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Reveal } from '../../components/Reveal'
import { auditEvents } from '../../data/demo'
import { Section, SectionHeading } from './shared'

const controls = [
  {
    icon: ShieldCheck,
    title: 'Human authority is structural',
    copy: 'Investigators propose. Compliance officers approve or reject. No hold or restriction is executed by the platform itself.',
  },
  {
    icon: Fingerprint,
    title: 'Chain of custody, not a log file',
    copy: 'Each audit entry carries the hash of the previous entry, so tampering with history breaks the chain visibly.',
  },
  {
    icon: KeyRound,
    title: 'Separation of duties',
    copy: 'Proposer and approver roles are distinct by design, and the interface surfaces the boundary on every action.',
  },
  {
    icon: Eye,
    title: 'Honest about integration state',
    copy: 'Anything awaiting the production API is labelled. Demonstration records are never presented as live bank data.',
  },
]

export function Security() {
  const [verified, setVerified] = useState(false)
  const [copied, setCopied] = useState(false)
  const chain = auditEvents.slice(0, 4)
  const top = chain[0]

  return (
    <Section id="security" className="relative overflow-hidden border-y border-line bg-panel/40">
      <div aria-hidden className="pointer-events-none absolute inset-0 dot-field opacity-40" />
      <div className="relative grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <SectionHeading
            index="06"
            eyebrow="Security & transparency"
            title={
              <>
                Trust is earned
                <br />
                in the audit trail
              </>
            }
            description="Financial crime work is reviewed after the fact. MONETRIX is designed so that review can reconstruct the decision without relying on memory."
          />

          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {controls.map((control, index) => {
              const Icon = control.icon
              return (
                <Reveal key={control.title} delay={0.05 * index}>
                  <div>
                    <Icon className="size-4 text-emerald" aria-hidden />
                    <h3 className="mt-2.5 text-[13px] font-medium text-paper">{control.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-5 text-mute">{control.copy}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>

          <Reveal delay={0.2}>
            <div className="mt-8 flex items-start gap-2.5 rounded-[12px] border border-line bg-ink/60 p-3.5">
              <Scale className="mt-0.5 size-4 shrink-0 text-gold/80" aria-hidden />
              <p className="text-[11px] leading-5 text-mute">
                MONETRIX is decision support. It does not independently freeze bank accounts, determine guilt, or
                guarantee that funds are recovered. Outcomes remain subject to authorised human review, the receiving
                institution and applicable law.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="depth relative overflow-hidden rounded-[18px] border border-line-strong bg-ink/70">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="text-[12.5px] font-medium text-paper">Audit chain</p>
                <p className="mt-0.5 font-mono text-[9.5px] text-faint">CASE-2291 · last 4 events</p>
              </div>
              <Badge tone={verified ? 'emerald' : 'neutral'} dot>
                {verified ? 'Chain verified' : 'Unverified'}
              </Badge>
            </div>

            <ol className="p-4">
              {chain.map((event, index) => (
                <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {index < chain.length - 1 ? (
                    <span aria-hidden className="absolute left-[9px] top-5 bottom-0 w-px bg-line-strong" />
                  ) : null}
                  <span className="relative z-10 mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border border-emerald/35 bg-forest/60">
                    <Check className="size-2.5 text-emerald-bright" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-mono text-[10.5px] text-paper/90">{event.action}</p>
                      <span className="font-mono text-[9px] text-faint">{event.at.slice(11, 16)} UTC</span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] leading-4 text-mute">
                      {event.actor} · {event.entity}
                    </p>
                    <p className="mt-1 truncate font-mono text-[9px] text-faint/80">{event.hash}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="border-t border-line bg-surface/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Head digest</p>
                  <p className="mt-1 truncate font-mono text-[10.5px] text-gold">{top.hash}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCopied(false)
                    setVerified(true)
                  }}
                  iconLeft={verified ? <Check className="size-3" aria-hidden /> : undefined}
                >
                  {verified ? 'Verified' : 'Verify chain'}
                </Button>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                <p className="text-[10px] text-faint">
                  {verified
                    ? `${chain.length} entries linked · local demonstration check`
                    : 'Verification runs against the audit service in production.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(top.hash).then(() => setCopied(true)).catch(() => setCopied(false))
                  }}
                  className="inline-flex items-center gap-1 text-[10px] text-faint transition-colors hover:text-paper"
                >
                  {copied ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[10px] text-faint">
            Illustrative audit records. Server-side hash verification is a pending backend integration.
          </p>
        </Reveal>
      </div>
    </Section>
  )
}
